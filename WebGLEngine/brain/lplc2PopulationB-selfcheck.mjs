// WebGLEngine/brain/lplc2PopulationB-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Run: node brain/lplc2PopulationB-selfcheck.mjs
//
// LINE B. This line of the LPLC2 / PVLP011 series ran on branch claude/epic-cori-2hm1my (tip 3b2f8fa20, 2026-12-10 to 12-13) in parallel with main's,
// from the same Part 121. Its write-up is brain/FLY_PVLP011_LINE_B_WIP.md. ITS PART NUMBERS ARE ITS OWN: a `registered` string "brain/FLY_RETINOTOPY_RF_WIP.md Part N"
// in line B's code and data names line B's Part N as it stood on that branch, NOT main's Part N (main's Parts 131 to 139 are other experiments). The strings are kept
// as written because the data files were committed unread with them. Two files collided with main's and were renamed with the code that reads them:
// ache2019FigS3B.json -> ache2019FigS3BLineB.json, lplc2PopulationGfPopOn.json -> lplc2PopulationGfPopOnLineB.json.
// THE GATE OF brain/lplc2PopulationB.mjs AND tools/ship/takeLplc2PopulationB.mjs: line B's sections 47 to 56, verbatim from the branch's brain/lplc2Population-selfcheck.mjs,
// with the shared helpers that gate defines. Main's sections 1 to 46 stay in brain/lplc2Population-selfcheck.mjs. The section notes and sabotage logs below are the branch's.
//
//  47  PART 122      discs that pop on: the lines as registered; the timeline and stimulus; gfOnTimeline IS gfWithPvlp011 on a loom, form by form; the share; both readings at their edges;
//                   the command's --pop-on (refusals, run once) and the committed run's own arithmetic
//  48  PART 132      discs growing at a constant angular velocity: the lines as registered and read off S4A; the timeline is the GF stimulus frame by frame; readings 0 and 1 at
//                   their edges; the command's --edge-velocity (refusals, the figure file's check, run once) and the committed run's own arithmetic
//  49  PART 134      can any stimulus reach x 1.42: the lines as registered; reachFrame IS discFrame at background 0.5 and one centred disc (and two at offset 0), a brighter background,
//                   the union of two discs; readings I and II at their edges; the command's --reach (refusals, run once) and the committed run's own arithmetic
// 2026-12-08 -- PART 129 (section 46): 42 mutants, 42 red by name, each on a gate that printed its pass/fail line: Q1 mostly at 0.6 2 | Q2 not at 0.2 2 | Q3 groups of 19 5 | Q4 groups of 21 5 | Q5
// 2026-12-11 -- PART 122 (section 47): 16 mutants of brain/lplc2Population.mjs and tools/ship/takeLplc2Population.mjs, each alone on a backup copy and restored, 16 red by name: S1 PART at 0.31 2 | S2 NEARER by 0.25 1 |
//   S3 half at 0.4 2 | S4 held 0.19 s 2 | S5 the disc one frame late 1 | S6 thetaDot 1e-9 1 | S7 the population read one frame late 1 | S8 silenced at W_LPLC2 x 0.001 1 | S9 PART at > not >= 1 | S10 the half-size clause dropped 1 |
//   S11 NEARER with no margin 1 | S12 a half size for an all-zero series 1 | S13 the mean error signed 1 | S14 the write's trace check disabled 1 | S15 --pvlp011 let through with --pop-on 1 | S16 the run-once refusal's words 1.
//   FINDINGS ON THE WAY, FIXED, THEN RE-SABOTAGED: S9 first went 0 red (the edge fixture's 1.3 - 1 is 0.30000000000000004, so > passed too; the fixture is now 0.3 - 0 exactly),
//   and S14 first went 0 red (the source check matched the .some(...) text even behind `false &&`; it now matches the whole condition). S3 and S16 first named patterns found more than once and were rerun on unique ones.
// 2026-12-11 -- PART 132 (section 48): 15 mutants of brain/lplc2Population.mjs and tools/ship/takeLplc2Population.mjs, each alone on a backup copy and restored, 15 red by name on the first pass:
//   T1 a velocity 1500 for 2000 4 | T2 floor 0.09 2 | T3 ranges 1.9 2 | T4 one growth frame too many 2 | T5 theta one step late 1 | T6 floor at > 1 | T7 ranges at > 1 | T8 the half-velocity clause dropped 1 |
//   T9 PART at > 1 | T10 the figure file's factor unchecked 1 | T11 reading 1 made when L does not range 1 | T12 L_pk from r/v 80 ms 1 | T13 --pop-on let through 1 | T14 readRange132's length check dropped 1 |
//   T15 the dry run's run-once words 1. Every pattern was checked to occur exactly once before the run.
// 2026-12-11 -- PART 134 (section 49): 14 mutants of brain/lplc2Population.mjs and tools/ship/takeLplc2Population.mjs, each alone on a backup copy and restored; 13 red by name, 1 equivalent:
//   R1 threshold 1.5 3 | R2 final 160 for 170 2 | R3 background 0.9 1 | R4 edge pixels on 0.5 not bg 1 (FIRST 0 red: the bright row checked only the range [0, 1]; it now checks the frame on
//   1.0 is exactly twice the frame on 0.5, pixel for pixel, and R4 was re-run red) | R5 the fully-inside shortcut `some` -> `every` 0 -- EQUIVALENT, not a gap: a pixel fully inside a
//   disc that skips the shortcut has all 16 subsamples inside and is set to 0 all the same | R6 offsets halved 1 | R7 reaching at > 1 | R8 parting at > 1 | R9 background refusal widened 1 |
//   R10 B drawn on 0.5 1 | R11 A's GF stimulus to 90 1 | R12 reading II made when none reaches 1 | R13 --edge-velocity let through 1 | R14 the dry run's stimulus count 1.
// 2026-12-11 -- PART 136 (section 50): 15 mutants of brain/lplc2Population.mjs and tools/ship/takeLplc2Population.mjs, each alone on a backup copy and restored; 15 red by name:
//   A1 level 0.6 3 | A2 the factor taken per frame, not held from frame 0 1 | A3 frames scaled only when the factor is under 1 1 | A4 pvlpGainAt136's b as D / L_pk^2 2 | A5 SUB NEARER strict 1 |
//   A6 TOO FEW under one live match 1 | A7 null matches counted in reading 2 1 | A8 the r/v 10 run drawn on 1.0 1 | A9 (a)'s frames not adapted 1 | A10 (b)'s gain identity dropped 1 |
//   A11 every error caught, not only the budget refusal 1 | A12 --adapted let through with --gain-at 1 | A13 reading 1's arguments swapped 1 | A14 (a)'s check always equal 1 |
//   A15 a no-budget match read as SUB NEARER (FIRST 0 red: every committed match spends the budget, so the read's null branch never ran and no check held its source; the routes'
//   source check now pins `word: null` there, and A15 was re-run red). A4 first named a pattern found twice (pvlpGain110 has the same line) and was re-run on pvlpGainAt136's own copy.
// 2026-12-11 -- PART 138 (section 51): 14 mutants of brain/lplc2Population.mjs and tools/ship/takeLplc2Population.mjs, each alone on a backup copy and restored; 14 red by name on the first pass:
//   B1 two SEM as three 3 | B2 the held disc read before its delay 4 | B3 W_i1 dropped from the model 3 | B4 reading 1 at <= 1 | B5 reading 2 strict 1 | B6 W*'s denominator |V| 2 |
//   B7 the budget not scaled 2 | B8 s of 0 let through 1 | B9 s from V_i1 alone 1 | B10 the s = 1 identity dropped 1 | B11 reading 3 made without reading 1 1 | B12 --adapted let through 1 |
//   B13 a match read as SUB NEARER whatever its errors 1 | B14 reading 2 printed on V_i1 alone 1. B13 and B14 are caught only by the read row that recomputes every word from the committed
//   run; that row was written BEFORE the pass because the plain 'the words are printed' row could not see them (Part 136's A15 was the same gap).
// 2026-12-11 -- PART 140 (section 52): 9 mutants of brain/lplc2Population.mjs and tools/ship/takeLplc2Population.mjs, each alone on a backup copy and restored; 9 red by name:
//   C1 nearer 0.5 ms 2 | C2 PVLP011 NEARER strict 1 | C3 the fly-scaled word on the wrong comparison 1 | C4 W* typed, not taken from Part 138's run 1 | C5 the BASE identity dropped 1 |
//   C6 W*'s rows computed with s x 2.27 1 | C7 reading 2 against the farther form 1 | C8 reading 1 on the s rows with a 50 ms read error (FIRST 0 red: on the committed run the
//   W* and s peaks are identical and AS THE FLY is the widest word, so the read row could not see it; the route's source check now pins reading 1's line, and C8 was re-run red) |
//   C9 --s3c let through 1.
// 2026-12-11 -- PART 142 (section 53): 7 mutants, 6 of brain/ache2019FigS4aTraces.json (on a backup copy) and 1 of tools/ship/takeLplc2Population.mjs, each restored; 7 red by name:
//   D1 column 2's trace end moved to 400 ms 2 | D2 column 2 marked usable 1 | D3 the window moved to [50, 100) 1 | D4 column 3's held mean +0.1 mV 1 | D5 column 4's sigma doubled 1 |
//   D6 two columns' traces extended past the window CONSISTENTLY (end, window count, mean and flag all recomputed) 1 -- reading 0's 'fewer than two' row is what catches it |
//   D7 a --held route mentioned in the command 1.
// 2026-12-11 -- PART 144 (section 54): 14 mutants, 7 of brain/lplc2Population.mjs, 5 of tools/ship/takeLplc2Population.mjs and 2 of brain/lplc2PopulationGfHeld50.json, each alone on a
//   backup copy and restored; 13 red by name on the first pass: E1 the window [100, 150) 4 | E2 the fly's right edge kept 1 | E3 usable without reaching the window 1 | E4 the model's
//   baseline not taken off 1 | E5 reading 1 strict 1 | E6 reading 2 strict 1 | E7 D's sign swapped 1 | E8 W* typed 1 | E9 the identity dropped 1 | E10 --s3c let through 1 |
//   E11 reading 2 printed as a fixed word (FIRST 0 red: the committed word is THE FLY-SCALED V_i1 IS NEARER, so a line printing that word whatever the reading passed the read row;
//   the route's source check now pins the three reading lines, and E11 was re-run red, 1) | E12 the fly read 50 ms late 2 | E13 the run's W at 2000 deg/s moved by 1e-6 mV 1 |
//   E14 the run's sigma at 100 deg/s doubled 1. Section 53's no-run row was narrowed from /--held/ to /"--held"/ because Part 144's own flag contains the old pattern; D7 (a "--held"
//   flag added to the command) was re-run against the narrowed row and is red, 1.
// 2026-12-12 -- PART 146 (section 55): 15 mutants, 8 of brain/lplc2Population.mjs, 5 of tools/ship/takeLplc2Population.mjs and 2 of brain/lplc2PopulationGfTail.json, each alone on a
//   backup copy and restored; 15 red by name on the first pass: F1 the halves swapped 4 | F2 the fly's difference early less late 1 | F3 usable without reaching the window's end 1 |
//   F4 the model's edges not taken early 2 | F5 reading 1 strict 1 | F6 reading 2 strict 1 | F7 T without the model's change 1 | F8 reading 2 made only when reading 1 falls 1 |
//   F9 W* typed 1 | F10 the identity dropped 1 | F11 --held50 let through 1 | F12 reading 2 printed as a fixed word 1 (the reading lines were pinned from the start, after Part 144's
//   E11) | F13 the fly read 10 ms late 2 | F14 the run's dW at 1000 deg/s moved by 1e-6 mV 1 | F15 the run's sigma at 2000 deg/s halved 1.
// 2026-12-13 -- PART 148 (section 56): 15 mutants, 7 of brain/lplc2Population.mjs, 6 of tools/ship/takeLplc2Population.mjs and 2 of brain/lplc2PopulationGfEarly.json, each alone on a
//   backup copy and restored; 15 red by name on the first pass: G1 the half moved to [75, 100) 4 | G2 the fly's right edge kept 1 | G3 the model's baseline not taken off 1 |
//   G4 reading 1 strict 1 | G5 reading 2 strict 1 | G6 X without N 1 | G7 X's sign swapped 1 | G8 N from the fly-scaled form, not NONE 1 | G9 W* typed 1 | G10 the identity dropped 1 |
//   G11 --tail let through 1 | G12 reading 2 printed as a fixed word 1 | G13 the fly read 10 ms late 2 | G14 the run's N at 1000 deg/s moved by 1e-6 mV 1 | G15 the run's sigma at
//   500 deg/s halved 1.
// AT THE LIFT (2026-12-15), two sabotages on line B's own files, each restored: B1 brain/lplc2PopulationB.mjs's POPON122.part 0.3 -> 0.31: 2 red ("the lines as
//   registered", "reading 1 at its edges"); B2 tools/ship/takeLplc2PopulationB.mjs pointed back at main's lplc2PopulationGfPopOn.json: 2 red ("the command: the dry run
//   names the file", "--read prints both readings"). So this gate reads line B's module, command and data, not main's.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as P from "./lplc2PopulationB.mjs";
import * as L from "./lplc2Subunits.mjs";
import * as FE from "./flyEmdLplc2Gf.mjs";
import * as GF from "./flyGfLoomModel.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..");
let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };   // 2026-11-30 (assertionShape): a row's condition is EVALUATED where it is written, never a function handed to ok()
const J = JSON.stringify, near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
const CMD93 = path.join(ENG, "tools", "ship", "takeLplc2PopulationB.mjs"), SRC93 = fs.readFileSync(CMD93, "utf8"), RUN93 = (...a) => spawnSync(process.execPath, [CMD93, ...a], { encoding: "utf8" }), MSG93 = (f) => { try { f(); return ""; } catch (e) { return e.message; } };

console.log("\n47. PART 122: DISCS THAT POP ON (ACHE 2019 FIGURE S3B), DIV AGAINST SUB ON LPLC2'S SHARE");
{
    const G = P.POPON122, bump = (rv) => { const tl = P.loomTimeline(rv); return Array.from({ length: tl.n }, (_, k) => Math.exp(-(((k - 0.7 * tl.n) / (0.1 * tl.n)) ** 2))); };
    ok("!! the lines as registered: sizes 5, 10, 20, 30, 60, 90 deg; the disc held 0.2 s; PART at 0.3 mV; NEARER by 0.2 mV; half at 0.5; the forms div, sub, base, none; frozen",
        G.sizes.join() === "5,10,20,30,60,90" && G.holdS === 0.2 && G.part === 0.3 && G.nearer === 0.2 && G.half === 0.5 && G.forms.join() === "div,sub,base,none" && Object.isFrozen(G) && Object.isFrozen(G.sizes) && Object.isFrozen(G.forms));
    const tl = P.popOnTimeline(30), st = P.popOnStimulus(30);
    ok("!! the pop-on timeline: 20 blank frames then 200 of the disc; the first disc frame at t = 0, one step a frame; the stimulus 0 before t = 0, the size from it, thetaDot 0 throughout",
        tl.n === 220 && tl.pre === 20 && tl.theta(19) === 0 && tl.theta(20) === 30 && tl.theta(219) === 30 && tl.t(20) === 0 && Math.abs(tl.t(21) - P.POP.step) < 1e-15 && tl.t(0) < 0
        && st.theta(-0.001) === 0 && st.theta(0) === 30 && [-0.01, 0, 0.05, 0.19].every((t) => st.thetaDot(t) === 0));
    ok("refusals: a size of 0 or 180 to the timeline and the stimulus", [() => P.popOnTimeline(0), () => P.popOnTimeline(180), () => P.popOnStimulus(0), () => P.popOnStimulus(180)].every((f) => /a disc size in \(0, 180\)/.test(MSG93(f))));
    const same = (x, y) => x.v.length === y.v.length && x.v.every((q, i) => q === y.v[i]) && x.t.every((q, i) => q === y.t[i]);
    const lc4 = (t) => 0.3 * Math.max(0, t + 0.05), idOk = [0.01, 0.04].every((rv) => { const tr = bump(rv), tlr = P.loomTimeline(rv), times = Array.from({ length: tlr.n }, (_, k) => P.frameTime(tlr, k)), stim = GF.loomStimulus(rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 });
        return P.PVLP110.forms.every((form) => [null, lc4].every((l) => same(P.gfOnTimeline(times, stim, tr, 1.7, { form, b: 0.45, a: 0.43, ...(l ? { lc4Of: l } : {}) }), P.gfWithPvlp011(rv, tr, 1.7, { form, b: 0.45, a: 0.43, ...(l ? { lc4Of: l } : {}) })))); });
    ok("!! gfOnTimeline on a loom's own times IS gfWithPvlp011, every form, with and without an LC4 term, to the last digit (r/v 10 and 40 ms)", idOk);
    const tr2 = bump(0.02), tl2 = P.loomTimeline(0.02), times2 = Array.from({ length: tl2.n }, (_, k) => P.frameTime(tl2, k)), stim2 = GF.loomStimulus(0.02, { theta0: P.POP.theta0, theta1: P.POP.theta1 });
    const sh = P.shareOf122(times2, stim2, tr2, 1.7, { form: "div", b: 0.45 }), on = P.gfOnTimeline(times2, stim2, tr2, 1.7, { form: "div", b: 0.45 }).peak, off = P.gfOnTimeline(times2, stim2, tr2, 1.7, { form: "div", b: 0.45, wLplc2: 0 }).peak;
    const z = P.shareOf122(times2, stim2, tr2.map(() => 0), 1.7, { form: "sub", a: 0.43 });
    ok("!! the share is the form's peak less the same form's peak with W_LPLC2 = 0; it is positive on a bump and exactly 0 on a silent population",
        sh.peak === on.v && sh.silenced === off.v && sh.share === on.v - off.v && sh.share > 0 && z.share === 0);
    ok("refusals: an unknown form; times and trace of different lengths; a negative delay",
        /the form is one of/.test(MSG93(() => P.gfOnTimeline(times2, stim2, tr2, 1, { form: "shunt" }))) && /trace frames against/.test(MSG93(() => P.gfOnTimeline(times2.slice(1), stim2, tr2, 1))) && /the delay is seconds >= 0/.test(MSG93(() => P.gfOnTimeline(times2, stim2, tr2, 1, { delay: -0.001 }))));
    const one = [1, 1, 1, 1, 1, 1], R1 = (d, s) => P.readPart122(d, s), NOT = "THEY DO NOT PART ON POP-ON DISCS";
    ok("!! reading 1 at its edges: a 0.3 mV difference at one size is PART, 0.29 is not; equal shares with different half sizes are PART; two silent series are not; one share a size",
        R1([0.3, 1, 1, 1, 1, 1], [0, 1, 1, 1, 1, 1]) === "PART" && R1([0.29, 1, 1, 1, 1, 1], [0, 1, 1, 1, 1, 1]) === NOT && P.halfIndex122([0.3, 1, 1, 1, 1, 1]) === 1 && P.halfIndex122([0, 1, 1, 1, 1, 1]) === 1
        && R1([0, 0.2, 0.4, 0.6, 0.8, 1], [0, 0.2, 0.5, 0.6, 0.8, 1]) === "PART" && P.halfIndex122([0, 0.2, 0.4, 0.6, 0.8, 1]) === 3 && P.halfIndex122([0, 0.2, 0.5, 0.6, 0.8, 1]) === 2
        && R1([0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]) === NOT && P.halfIndex122([0, 0, 0, 0, 0, 0]) === null && /one share a size/.test(MSG93(() => R1([1, 1], one))));
    const zero = [0, 0, 0, 0, 0, 0], k6 = (x) => zero.map(() => x);
    ok("!! reading 2 at its edges: lower mean |error| by 0.25 mV is NEARER either way round; by 0.15 is NEITHER; the mean |error| is the mean of absolute differences",
        P.readNearer122(zero, k6(0.25), zero) === "DIV NEARER" && P.readNearer122(k6(0.25), zero, zero) === "SUB NEARER" && P.readNearer122(zero, k6(0.15), zero) === "NEITHER IS NEARER"
        && Math.abs(P.meanAbs122([1, -1, 0, 0, 0, 2], zero) - 4 / 6) < 1e-15);
    const out122 = path.join(ENG, "brain", "lplc2PopulationGfPopOnLineB.json"), has22 = fs.existsSync(out122), dry = RUN93("--gf", "--per-cell", "--pop-on");
    const rfs = [RUN93("--pop-on"), RUN93("--gf", "--pop-on"), RUN93("--gf", "--per-cell", "--pop-on", "--pvlp011"), RUN93("--gf", "--per-cell", "--pop-on", "--side", "L"), RUN93("--gf", "--per-cell", "--pop-on", "--lc4-sigmoid")];
    const both = RUN93("--gf", "--per-cell", "--pop-on", "--read", "--write"), again = has22 ? RUN93("--gf", "--per-cell", "--pop-on", "--write") : null;
    ok("!! the command: the dry run names the file and that the round runs once; --pop-on without --gf --per-cell, or with --pvlp011, --side or --lc4-sigmoid refused; --read with --write refused; --write refused once the file exists",
        dry.status === 0 && /brain\/lplc2PopulationGfPopOnLineB\.json/.test(dry.stdout) && /once: Part 122 is registered/.test(dry.stdout) && rfs.every((x) => x.status === 2 && /--pop-on goes with --gf --per-cell alone/.test(x.stderr))
        && both.status === 2 && /--read and --write together/.test(both.stderr) && (!has22 || (again.status === 2 && /exists -- the round is run once/.test(again.stderr))));
    const bs = SRC93.slice(SRC93.indexOf('if (cli.flags.has("--pop-on")) {'), SRC93.indexOf('console.error("[takeLplc2PopulationB] REFUSED: no line B run named'));
    ok("!! the write (its block's own source): Part 121's gain and scale checked; the coupling checked against gfWithPvlp011 on every loom and form; Part 102's r/v 10 ms trace reproduced frame for frame before any disc; nothing written on a failed check",
        bs.length > 0 && /JSON\.stringify\(gain\) !== JSON\.stringify\(gainRun\.gain\) \|\| pos\.scale !== gainRun\.scale/.test(bs) && /for \(const form of P\.PVLP110\.forms\)/.test(bs) && /gfOnTimeline differs from gfWithPvlp011/.test(bs)
        && /if \(again\.trace\.length !== ref\.trace\.length \|\| again\.trace\.some\(\(x, i\) => x !== ref\.trace\[i\]\)\) \{ console\.error\(/.test(bs) && /P\.gridPositions95\("R"\)\.find/.test(bs) && bs.indexOf("again.trace.some") < bs.indexOf("for (const size of G.sizes)") && bs.indexOf("for (const size of G.sizes)") < bs.indexOf("fs.writeFileSync(out"));
    if (has22) {
        const r = JSON.parse(fs.readFileSync(out122, "utf8")), g121 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfPvlp011.json"), "utf8")), rd = RUN93("--gf", "--per-cell", "--pop-on", "--read");
        ok("!! the committed run: Part 121's gain and scale, the delay of Part 59, 83 cells, the six sizes in order, every form at every size, each share its peak less its silenced peak, a trace of 220 frames",
            JSON.stringify(r.gain) === JSON.stringify(g121.gain) && r.scale === g121.scale && r.delay === P.DELAY59 && r.counted === 83 && r.sizes.map((x) => x.size).join() === G.sizes.join()
            && r.sizes.every((x) => G.forms.every((f) => x.forms[f] && x.forms[f].share === x.forms[f].peak - x.forms[f].silenced) && x.trace.length === 220));
        ok("!! --read prints both readings and the fly's share from Figure S3B", rd.status === 0 && /READING 1 \(do the forms part\?\): /.test(rd.stdout) && /READING 2 \(which is nearer the fly\?\): /.test(rd.stdout) && /THE FLY  share -0\.01 \/ -0\.09 \/ 1\.09/.test(rd.stdout));
    } else ok("!! --read before the run is refused, naming the write", (() => { const rd = RUN93("--gf", "--per-cell", "--pop-on", "--read"); return rd.status === 2 && /does not exist -- run --gf --per-cell --pop-on --write/.test(rd.stderr); })());
}

console.log("\n48. PART 132: DISCS GROWING AT A CONSTANT ANGULAR VELOCITY (ACHE 2019 FIGURE S4A'S STIMULUS), DIV AGAINST SUB");
{
    const G = P.EDGEVEL132, figF = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "ache2019FigS3dS4a.json"), "utf8"));
    ok("!! the lines as registered and read: 100, 500, 1000, 2000 deg/s (S4A's labels), 0 to 90 deg, factor 1 (column 1 measured near 100); floor 0.1, ranges x2, PART at 0.3 mV, half at 0.5; frozen; no fly number kept (S3D labels none)",
        G.velocities.join() === "100,500,1000,2000" && G.theta1 === 90 && G.floor === 0.1 && G.ranges === 2 && G.part === 0.3 && G.half === 0.5 && G.forms.join() === "div,sub,base,none" && Object.isFrozen(G) && Object.isFrozen(G.velocities)
        && JSON.stringify(figF.velocities.S4A) === JSON.stringify(G.velocities) && figF.velocities.shared.length === 0 && figF.flyNumbersKept === false && figF.stimulus.factor === 1 && Math.abs(figF.stimulus.column1.measuredDegPerS - 100) <= 15);
    const t1 = P.edgeVelocityTimeline(100), t4 = P.edgeVelocityTimeline(2000), st = GF.constantVelocityStimulus(500), t2 = P.edgeVelocityTimeline(500);
    ok("!! the timeline: 20 blank frames, the growth (900 frames at 100 deg/s, 45 at 2000), 150 held; theta at each frame IS the GF stimulus' at its time; 0 before the growth, 90 after",
        t1.n === 1070 && t1.pre === 20 && t1.move === 900 && t1.post === 150 && t4.move === 45 && t4.n === 215 && t1.theta(19) === 0 && t1.theta(20) === 0 && t1.theta(t1.n - 1) === 90
        && Array.from({ length: t2.n }, (_, k) => k).every((k) => t2.theta(k) === st.theta(t2.t(k))) && t2.stim.thetaDot(0.01) === 500 && t2.stim.thetaDot(0.2) === 0);
    ok("refusals: a velocity of 0 or below to the timeline", [() => P.edgeVelocityTimeline(0), () => P.edgeVelocityTimeline(-5)].every((f) => /a positive angular velocity/.test(MSG93(f))));
    const NR = "L DOES NOT RANGE: THIS TEST CANNOT PART THE FORMS";
    ok("!! reading 0 at its edges: the smallest at 0.1 of L_pk ranges, below it not; the largest at twice the smallest ranges, below it not; one peak a velocity; L_pk positive",
        P.readRange132([0.1, 0.2, 0.2, 0.2], 1) === "L RANGES" && P.readRange132([0.099, 0.2, 0.2, 0.2], 1) === NR && P.readRange132([0.5, 1, 0.6, 0.7], 1) === "L RANGES" && P.readRange132([0.5, 0.99, 0.6, 0.7], 1) === NR
        && /one peak L a velocity/.test(MSG93(() => P.readRange132([1, 2], 1))) && /L_pk is positive/.test(MSG93(() => P.readRange132([1, 2, 3, 4], 0))));
    const NOT2 = "THEY DO NOT PART ON CONSTANT-VELOCITY DISCS";
    ok("!! reading 1 at its edges: 0.3 mV at one velocity is PART, 0.29 not; different half velocities are PART; one share a velocity",
        P.readPart132([0.3, 1, 1, 1], [0, 1, 1, 1]) === "PART" && P.readPart132([0.29, 1, 1, 1], [0, 1, 1, 1]) === NOT2 && P.readPart132([0.4, 0.6, 0.8, 1], [0.5, 0.6, 0.8, 1]) === "PART"
        && /one share a velocity/.test(MSG93(() => P.readPart132([1], [1]))));
    const out132 = path.join(ENG, "brain", "lplc2PopulationGfEdgeVelocity.json"), has32 = fs.existsSync(out132), dry = RUN93("--gf", "--per-cell", "--edge-velocity");
    const rfs = [RUN93("--edge-velocity"), RUN93("--gf", "--edge-velocity"), RUN93("--gf", "--per-cell", "--edge-velocity", "--pop-on"), RUN93("--gf", "--per-cell", "--edge-velocity", "--pvlp011"), RUN93("--gf", "--per-cell", "--edge-velocity", "--side", "L")];
    const both = RUN93("--gf", "--per-cell", "--edge-velocity", "--read", "--write"), again = has32 ? RUN93("--gf", "--per-cell", "--edge-velocity", "--write") : null;
    ok("!! the command: the dry run names the file and that the round runs once; --edge-velocity without --gf --per-cell, or with --pop-on, --pvlp011 or --side refused; --read with --write refused; --write refused once the file exists",
        dry.status === 0 && /brain\/lplc2PopulationGfEdgeVelocity\.json/.test(dry.stdout) && /once: Part 132 is registered/.test(dry.stdout) && rfs.every((x) => x.status === 2 && /--edge-velocity goes with --gf --per-cell alone/.test(x.stderr))
        && both.status === 2 && /--read and --write together/.test(both.stderr) && (!has32 || (again.status === 2 && /exists -- the round is run once/.test(again.stderr))));
    const bs = SRC93.slice(SRC93.indexOf('if (cli.flags.has("--edge-velocity")) {'), SRC93.indexOf('if (cli.flags.has("--pop-on")) {'));
    ok("!! the route (its block's own source): the figure file's velocities, factor and sizes checked; Part 121's gain and scale; the coupling against gfWithPvlp011 on every loom and form; Part 102's trace reproduced before any velocity; L_pk the r/v 40 ms run's; reading 1 only if L ranges; reading 2 not made",
        bs.length > 0 && /JSON\.stringify\(fly\.velocities\.S4A\) !== JSON\.stringify\(G\.velocities\) \|\| fly\.stimulus\.factor !== 1/.test(bs) && /JSON\.stringify\(gain\) !== JSON\.stringify\(gainRun\.gain\)/.test(bs)
        && /gfOnTimeline differs from gfWithPvlp011/.test(bs) && /if \(again\.trace\.length !== ref\.trace\.length \|\| again\.trace\.some\(\(x, i\) => x !== ref\.trace\[i\]\)\) \{ console\.error\(/.test(bs)
        && bs.indexOf("again.trace.some") < bs.indexOf("for (const va of G.velocities)") && bs.indexOf("for (const va of G.velocities)") < bs.indexOf("fs.writeFileSync(out")
        && /Lpk = pos\.scale \* Math\.max\(\.\.\.pos\.population\.find\(\(p\) => p\.rv === 0\.04\)\.trace\)/.test(bs) && /r0 === "L RANGES" \? P\.readPart132/.test(bs) && /READING 2 \(which is nearer the fly\?\): NOT MADE/.test(bs));
    if (has32) {
        const r = JSON.parse(fs.readFileSync(out132, "utf8")), g121 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfPvlp011.json"), "utf8")), rd = RUN93("--gf", "--per-cell", "--edge-velocity", "--read");
        ok("!! the committed run: Part 121's gain and scale, Part 59's delay, 83 cells, the four velocities in order, each with its own timeline's frames, every form's share its peak less its silenced peak, L's peak the scaled trace's",
            JSON.stringify(r.gain) === JSON.stringify(g121.gain) && r.scale === g121.scale && r.delay === P.DELAY59 && r.counted === 83 && r.velocities.map((x) => x.va).join() === G.velocities.join()
            && r.velocities.every((x) => x.trace.length === P.edgeVelocityTimeline(x.va).n && x.Lpeak === r.scale * Math.max(...x.trace) && G.forms.every((f) => x.forms[f].share === x.forms[f].peak - x.forms[f].silenced)));
        ok("!! --read prints readings 0, 1 and 2 (2 not made, naming the figure file)", rd.status === 0 && /READING 0 \(does L range\?\): /.test(rd.stdout) && /READING 1 \(do the forms part\?\): /.test(rd.stdout) && /READING 2 \(which is nearer the fly\?\): NOT MADE -- no fly number kept/.test(rd.stdout));
    } else ok("!! --read before the run is refused, naming the write", (() => { const rd = RUN93("--gf", "--per-cell", "--edge-velocity", "--read"); return rd.status === 2 && /does not exist -- run --gf --per-cell --edge-velocity --write/.test(rd.stderr); })());
}
console.log("\n49. PART 134: CAN ANY STIMULUS PUT x AT 1.42 OR MORE? (A MODEL-ONLY INSTRUMENT CHECK)");
{
    const G = P.REACH134;
    ok("!! the lines as registered: threshold x 1.42, PART at 0.3 mV, the four r/v, final sizes 120, 150, 170, background 1 for B, two discs at -30 and 30 deg at r/v 40 ms; frozen",
        G.threshold === 1.42 && G.part === 0.3 && G.rvs.join() === "0.01,0.02,0.04,0.08" && G.finals.join() === "120,150,170" && G.brightBg === 1 && G.offsets.join() === "-30,30" && G.twoRv === 0.04 && Object.isFrozen(G) && Object.isFrozen(G.finals) && Object.isFrozen(G.offsets));
    const eq = (a, b) => a.data.length === b.data.length && a.data.every((v, i) => v === b.data[i]);
    ok("!! reachFrame IS discFrame, pixel for pixel, at background 0.5 and one centred disc (10, 37.3, 90, 170 deg), and with two discs both at offset 0",
        [10, 37.3, 90, 170].every((th) => eq(P.reachFrame(th), P.discFrame(th))) && eq(P.reachFrame(90, { offsets: [0, 0] }), P.discFrame(90)));
    const W = P.POP.frame, c = (W - 1) / 2, br = P.reachFrame(40, { bg: 1 }), two = P.reachFrame(20, { offsets: [-30, 30] }), at = (f, x, y) => f.data[Math.round(c + y) * W + Math.round(c + x)];
    ok("!! a brighter background: 1 outside the disc, 0 inside, and the frame on 1.0 exactly twice the frame on 0.5, pixel for pixel (10, 40, 90 deg); two discs: dark at -30 and +30, background at the centre between them, and the union is two discs' area",
        at(br, 0, 0) === 0 && at(br, 0.5, 100.5) === 1 && br.data.some((v) => v > 0 && v < 1) && [10, 40, 90].every((th) => { const b1 = P.reachFrame(th, { bg: 1 }), d = P.discFrame(th); return b1.data.every((v, i) => v === 2 * d.data[i]); })
        && at(two, -30.5, 0.5) === 0 && at(two, 29.5, 0.5) === 0 && at(two, 0.5, 0.5) === 0.5
        && Math.abs(two.data.reduce((sum, v) => sum + (0.5 - v) / 0.5, 0) - 2 * P.discFrame(20).data.reduce((sum, v) => sum + (0.5 - v) / 0.5, 0)) < 1e-9);
    ok("refusals: a background of 0 or above 1; no offset; a non-number offset",
        [() => P.reachFrame(40, { bg: 0 }), () => P.reachFrame(40, { bg: 1.5 })].every((f) => /a background in \(0, 1\]/.test(MSG93(f))) && [() => P.reachFrame(40, { offsets: [] }), () => P.reachFrame(40, { offsets: [NaN] })].every((f) => /one offset or more/.test(MSG93(f))));
    const NONE = "NONE REACHES: NO STIMULUS TRIED CAN PART THE FORMS";
    ok("!! reading I at its edge: x 1.42 reaches, 1.4199 does not; every reaching run named, in order; runs of { id, x } only",
        JSON.stringify(P.readReach134([{ id: "a", x: 1.42 }, { id: "b", x: 1.4199 }, { id: "c", x: 3 }])) === JSON.stringify({ word: "IT REACHES", reaching: ["a", "c"] }) && P.readReach134([{ id: "a", x: 1.4199 }]).word === NONE
        && /runs of \{ id, x \}/.test(MSG93(() => P.readReach134([]))) && /runs of \{ id, x \}/.test(MSG93(() => P.readReach134([{ id: "a", x: NaN }]))));
    ok("!! reading II at its edge: a gap of 0.3 mV parts, 0.29 does not; every parting run named; runs of { id, gap } only",
        JSON.stringify(P.readPartAt134([{ id: "a", gap: 0.3 }, { id: "b", gap: 0.29 }])) === JSON.stringify({ word: "PART AT", at: ["a"] }) && P.readPartAt134([{ id: "b", gap: 0.29 }]).word === "THE SMOOTHING CLOSES THE GAP"
        && /runs of \{ id, gap \}/.test(MSG93(() => P.readPartAt134([]))));
    const out134 = path.join(ENG, "brain", "lplc2PopulationReach.json"), has34 = fs.existsSync(out134), dry = RUN93("--gf", "--per-cell", "--reach");
    const rfs = [RUN93("--reach"), RUN93("--gf", "--reach"), RUN93("--gf", "--per-cell", "--reach", "--pop-on"), RUN93("--gf", "--per-cell", "--reach", "--edge-velocity"), RUN93("--gf", "--per-cell", "--reach", "--side", "L")];
    const both = RUN93("--gf", "--per-cell", "--reach", "--read", "--write"), again = has34 ? RUN93("--gf", "--per-cell", "--reach", "--write") : null;
    ok("!! the command: the dry run names the file, the 17 stimuli and that the round runs once; --reach without --gf --per-cell, or with --pop-on, --edge-velocity or --side refused; --read with --write refused; --write refused once the file exists",
        dry.status === 0 && /brain\/lplc2PopulationReach\.json/.test(dry.stdout) && /run 17 stimuli/.test(dry.stdout) && /once: Part 134 is registered/.test(dry.stdout) && rfs.every((x) => x.status === 2 && /--reach goes with --gf --per-cell alone/.test(x.stderr))
        && both.status === 2 && /--read and --write together/.test(both.stderr) && (!has34 || (again.status === 2 && /exists -- the round is run once/.test(again.stderr))));
    const bs = SRC93.slice(SRC93.indexOf('if (cli.flags.has("--reach")) {'), SRC93.indexOf('if (cli.flags.has("--edge-velocity")) {'));
    ok("!! the route (its block's own source): Part 121's gain and scale; Part 102's trace reproduced before any stimulus; L_pk the r/v 40 ms trace's; A through loomTimeline's own theta1 and GF.loomStimulus to the same theta1; B and C through reachFrame; C carries no shares; reading II only if reading I reaches",
        bs.length > 0 && /JSON\.stringify\(gain\) !== JSON\.stringify\(gainRun\.gain\)/.test(bs) && /if \(again\.trace\.length !== ref\.trace\.length \|\| again\.trace\.some\(\(x, i\) => x !== ref\.trace\[i\]\)\) \{ console\.error\(/.test(bs)
        && bs.indexOf("again.trace.some") < bs.indexOf("for (const theta1 of G.finals)") && bs.indexOf("for (const theta1 of G.finals)") < bs.indexOf("fs.writeFileSync(out")
        && /Lpk = pos\.scale \* Math\.max\(\.\.\.pos\.population\.find\(\(p\) => p\.rv === 0\.04\)\.trace\)/.test(bs) && /P\.loomTimeline\(rv, \{ theta1 \}\), stim = GF\.loomStimulus\(rv, \{ theta0: P\.POP\.theta0, theta1 \}\)/.test(bs)
        && /frameOf: \(k\) => P\.reachFrame\(tl\.theta\(k\), \{ bg: G\.brightBg \}\)/.test(bs) && /frameOf: \(k\) => P\.reachFrame\(tl\.theta\(k\), \{ offsets: \[\.\.\.G\.offsets\] \}\)/.test(bs) && /shares: null/.test(bs)
        && /r1\.word !== "IT REACHES" \? "NOT MADE \(reading I: none reaches\)"/.test(bs));
    if (has34) {
        const r = JSON.parse(fs.readFileSync(out134, "utf8")), g121 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfPvlp011.json"), "utf8")), rd = RUN93("--gf", "--per-cell", "--reach", "--read");
        ok("!! the committed run: Part 121's gain and scale, 83 cells, 17 runs (12 A in final-size then r/v order, 4 B, 1 C), each x its scaled trace's peak over L_pk, each A and B share its peak less its silenced peak, C without shares",
            JSON.stringify(r.gain) === JSON.stringify(g121.gain) && r.scale === g121.scale && r.counted === 83 && r.runs.length === 17 && r.runs.map((x) => x.kind).join("") === "AAAAAAAAAAAABBBBC"
            && r.runs.filter((x) => x.kind === "A").map((x) => `${x.theta1}:${x.rv}`).join() === G.finals.flatMap((t) => G.rvs.map((v) => `${t}:${v}`)).join()
            && r.runs.every((x) => x.x === r.scale * Math.max(...x.trace) / r.Lpk && (x.kind === "C" ? x.shares === null : ["div", "sub"].every((f) => x.shares[f].share === x.shares[f].peak - x.shares[f].silenced))));
        ok("!! --read prints readings I and II", rd.status === 0 && /READING I \(does any stimulus reach x 1\.42\?\): /.test(rd.stdout) && /READING II \(where it reaches, do the forms part\?\): /.test(rd.stdout));
    } else ok("!! --read before the run is refused, naming the write", (() => { const rd = RUN93("--gf", "--per-cell", "--reach", "--read"); return rd.status === 2 && /does not exist -- run --gf --per-cell --reach --write/.test(rd.stderr); })());
}
console.log("\n50. PART 136: (a) LIGHT ADAPTATION AS AN OPTION (A CHECK); (b) PART 121'S GAIN MATCHED ON EACH LOOM (A TEST AGAINST THE FLY)");
{
    const G = P.ADAPT136;
    ok("!! the lines as registered: adaptation level 0.5; matches on r/v 10, 20, 40, 80 ms; nearer by 1 ms; frozen",
        G.level === 0.5 && G.matches.join() === "0.01,0.02,0.04,0.08" && G.nearer === 0.001 && Object.isFrozen(G) && Object.isFrozen(G.matches));
    const eq = (a, b) => a.data.length === b.data.length && a.data.every((v, i) => v === b.data[i]);
    const on05 = P.adaptedFrameOf((k) => P.discFrame([10, 40, 90][k] ?? 90)), on1 = P.adaptedFrameOf((k) => P.reachFrame([10, 40, 90][k] ?? 90, { bg: 1 })), on025 = P.adaptedFrameOf((k) => P.reachFrame([10, 40, 90][k] ?? 90, { bg: 0.25 }));
    ok("!! adaptedFrameOf: on 0.5 the frame is untouched; on 1.0 and on 0.25 every frame becomes Part 102's frame on 0.5, pixel for pixel (frames 0, 1, 2: 10, 40, 90 deg)",
        [0, 1, 2].every((k) => eq(on05(k), P.discFrame([10, 40, 90][k])) && eq(on1(k), P.discFrame([10, 40, 90][k])) && eq(on025(k), P.discFrame([10, 40, 90][k]))));
    ok("!! adaptedFrameOf: the factor is held from frame 0 (a frame whose corner changes later is scaled by frame 0's factor, not its own)",
        (() => { const f = P.adaptedFrameOf((k) => P.reachFrame(40, { bg: k === 0 ? 1 : 0.5 })); return eq(f(1), P.reachFrame(40, { bg: 0.25 })); })());
    ok("refusals: no frame function; a background (frame 0's corner) that is not positive",
        /a frame function/.test(MSG93(() => P.adaptedFrameOf(null))) && /the background \(frame 0's corner\) is positive/.test(MSG93(() => P.adaptedFrameOf(() => ({ data: new Float64Array([0, 1]) })))));
    const gridIn = path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json"), grid = JSON.parse(fs.readFileSync(gridIn, "utf8")), pos = grid.positions.find((q) => q.loom.az === P.ACHE55.az && q.loom.el === P.ACHE55.el);
    const tr = (rv) => pos.population.find((p) => p.rv === rv).trace, g40 = P.pvlpGainAt136(0.04, tr(0.04), pos.scale);
    ok("!! pvlpGainAt136 on r/v 40 ms IS pvlpGain110, field for field; and its gain spends the budget (a = D / L_pk, b = D / (L_pk (L_pk - D)))",
        JSON.stringify(g40) === JSON.stringify(P.pvlpGain110(tr(0.04), pos.scale)) && Math.abs(g40.a - g40.D / g40.Lpk) < 1e-15 && Math.abs(g40.b * g40.Lpk * (g40.Lpk - g40.D) - g40.D) < 1e-12 * g40.D);
    ok("refusal: a trace whose peak does not reach D throws 'no divisive gain spends the budget'",
        /no divisive gain spends the budget on r\/v 0\.04/.test(MSG93(() => P.pvlpGainAt136(0.04, tr(0.04).map(() => 0), pos.scale))));
    ok("!! reading 1 at its edge: SUB lower by exactly 1 ms is SUB NEARER, by 0.9 ms NEITHER; DIV likewise; non-numbers refused",
        P.readMatch136(0.004, 0.003) === "SUB NEARER" && P.readMatch136(0.004, 0.0031) === "NEITHER IS NEARER" && P.readMatch136(0.003, 0.004) === "DIV NEARER" && P.readMatch136(0.0031, 0.004) === "NEITHER IS NEARER"
        && /two mean errors in seconds/.test(MSG93(() => P.readMatch136(NaN, 0.003))));
    const m = (...w) => w.map((word, i) => ({ rv: G.matches[i], word }));
    ok("!! reading 2: every live match SUB -> SUB NEARER AT EVERY MATCH; every DIV -> DIV NEARER AT EVERY MATCH; a mix or a NEITHER -> IT DEPENDS; null matches skipped; under two live -> TOO FEW MATCHES",
        P.readMatches136(m("SUB NEARER", "SUB NEARER", null, "SUB NEARER")) === "SUB NEARER AT EVERY MATCH" && P.readMatches136(m("DIV NEARER", "DIV NEARER")) === "DIV NEARER AT EVERY MATCH"
        && P.readMatches136(m("SUB NEARER", "DIV NEARER")) === "IT DEPENDS ON WHERE THE GAIN IS MATCHED" && P.readMatches136(m("SUB NEARER", "NEITHER IS NEARER")) === "IT DEPENDS ON WHERE THE GAIN IS MATCHED"
        && P.readMatches136(m("SUB NEARER", null, null, null)) === "TOO FEW MATCHES");
    const outA = path.join(ENG, "brain", "lplc2PopulationAdapted.json"), outB = path.join(ENG, "brain", "lplc2PopulationGfGainAt.json"), hasA = fs.existsSync(outA), hasB = fs.existsSync(outB);
    const dryA = RUN93("--gf", "--per-cell", "--adapted"), dryB = RUN93("--gf", "--per-cell", "--gain-at");
    const rfA = [RUN93("--adapted"), RUN93("--gf", "--adapted"), RUN93("--gf", "--per-cell", "--adapted", "--gain-at"), RUN93("--gf", "--per-cell", "--adapted", "--reach"), RUN93("--gf", "--per-cell", "--adapted", "--side", "L")];
    const rfB = [RUN93("--gain-at"), RUN93("--gf", "--gain-at"), RUN93("--gf", "--per-cell", "--gain-at", "--pvlp011"), RUN93("--gf", "--per-cell", "--gain-at", "--edge-velocity"), RUN93("--gf", "--per-cell", "--gain-at", "--side", "L")];
    const rfX = [RUN93("--gf", "--per-cell", "--reach", "--adapted"), RUN93("--gf", "--per-cell", "--pop-on", "--gain-at"), RUN93("--gf", "--per-cell", "--edge-velocity", "--adapted")];
    const againA = hasA ? RUN93("--gf", "--per-cell", "--adapted", "--write") : null, againB = hasB ? RUN93("--gf", "--per-cell", "--gain-at", "--write") : null;
    ok("!! the command: both dry runs name their file and that the round runs once; each flag without --gf --per-cell, with the other, with an older route or with --side refused; --write refused once the file exists",
        dryA.status === 0 && /brain\/lplc2PopulationAdapted\.json/.test(dryA.stdout) && /once: Part 136 is registered/.test(dryA.stdout) && dryB.status === 0 && /brain\/lplc2PopulationGfGainAt\.json/.test(dryB.stdout) && /r\/v 10, 20, 40, 80 ms/.test(dryB.stdout) && /once: Part 136 is registered/.test(dryB.stdout)
        && rfA.every((x) => x.status === 2 && /--adapted goes with --gf --per-cell alone/.test(x.stderr)) && rfB.every((x) => x.status === 2 && /--gain-at goes with --gf --per-cell alone/.test(x.stderr)) && rfX.every((x) => x.status === 2 && /goes with --gf --per-cell alone/.test(x.stderr))
        && (!hasA || (againA.status === 2 && /exists -- the round is run once/.test(againA.stderr))) && (!hasB || (againB.status === 2 && /exists -- the round is run once/.test(againB.stderr))));
    const bA = SRC93.slice(SRC93.indexOf('if (cli.flags.has("--adapted")) {'), SRC93.indexOf('if (cli.flags.has("--gain-at")) {')), bB = SRC93.slice(SRC93.indexOf('if (cli.flags.has("--gain-at")) {'), SRC93.indexOf('if (cli.flags.has("--reach")) {'));
    ok("!! the routes (their blocks' own source): (a) runs the r/v 10 loom on 0.5 and the four B looms on REACH134's background, every one through adaptedFrameOf, and the check is equality to Part 102's trace; (b) matches on ADAPT136's four looms, catches only the budget refusal (and reads such a match as null, outside reading 2), and stops unless the r/v 40 match is Part 121's gain and four peaks exactly, before writing",
        bA.length > 0 && bB.length > 0 && /frameOf: P\.adaptedFrameOf\(\(k\) => P\.reachFrame\(tl\.theta\(k\), \{ bg \}\)\)/.test(bA) && /one\("r\/v 10 on 0\.5, adapted", 0\.01, 0\.5\)/.test(bA) && /for \(const rv of P\.REACH134\.rvs\) one\(`B r\/v \$\{rv \* 1000\} bright, adapted`, rv, P\.REACH134\.brightBg\)/.test(bA)
        && /r\.trace\.every\(\(x, i\) => x === ref\[i\]\)/.test(bA) && /same\.every\(\(r\) => r\.same\) \? "ADAPTED AS PREDICTED" : "THE ADAPTATION IS NOT AS DEFINED"/.test(bA)
        && /for \(const R of P\.ADAPT136\.matches\)/.test(bB) && /NO GAIN SPENDS THE BUDGET \(\$\{m\.why\}\)`\); words\.push\(\{ rv: m\.rv, word: null \}\); continue; \}/.test(bB) && /if \(!\/no divisive gain spends the budget\/\.test\(e\.message\)\) throw e;/.test(bB)
        && /JSON\.stringify\(m40\.gain\) !== JSON\.stringify\(p121\.gain\) \|\| m40\.rows\.some\(\(r, i\) => \["base", "div", "sub", "none"\]\.some\(\(f\) => r\[f\] !== p121\.rows\[i\]\[f\]\)\)/.test(bB)
        && bB.indexOf("m40.rows.some") < bB.indexOf("fs.writeFileSync(out") && /P\.readMatch136\(mD, mS\)/.test(bB) && /P\.readMatches136\(words\)/.test(bB));
    if (hasA) {
        const r = JSON.parse(fs.readFileSync(outA, "utf8")), rd = RUN93("--gf", "--per-cell", "--adapted", "--read");
        ok("!! the committed (a) run: 83 cells, level 0.5, five runs (r/v 10 on 0.5, then the four r/v on 1.0), L_pk the r/v 40 grid trace's",
            r.counted === 83 && r.level === 0.5 && r.runs.map((x) => `${x.rv}@${x.bg}`).join() === "0.01@0.5,0.01@1,0.02@1,0.04@1,0.08@1" && r.Lpk === pos.scale * Math.max(...tr(0.04)));
        ok("!! --read prints THE CHECK", rd.status === 0 && /THE CHECK: (ADAPTED AS PREDICTED|THE ADAPTATION IS NOT AS DEFINED)/.test(rd.stdout));
    } else ok("!! (a) --read before the run is refused, naming the write", (() => { const rd = RUN93("--gf", "--per-cell", "--adapted", "--read"); return rd.status === 2 && /does not exist -- run --gf --per-cell --adapted --write/.test(rd.stderr); })());
    if (hasB) {
        const r = JSON.parse(fs.readFileSync(outB, "utf8")), g121 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfPvlp011.json"), "utf8")), rd = RUN93("--gf", "--per-cell", "--gain-at", "--read");
        const m40 = r.matches.find((x) => x.rv === 0.04);
        ok("!! the committed (b) run: four matches in ADAPT136's order; each gain pvlpGainAt136 on its own grid trace (or null with the budget refusal); r/v 40's gain and rows Part 121's exactly; BASE and NONE the same at every match",
            r.matches.map((x) => x.rv).join() === G.matches.join() && r.scale === pos.scale
            && r.matches.every((x) => x.gain ? JSON.stringify(x.gain) === JSON.stringify(P.pvlpGainAt136(x.rv, tr(x.rv), pos.scale)) && x.rows.length === 4 : /no divisive gain spends the budget/.test(x.why) && x.rows === null)
            && JSON.stringify(m40.gain) === JSON.stringify(g121.gain) && m40.rows.every((x, i) => ["base", "div", "sub", "none"].every((f) => x[f] === g121.rows[i][f]))
            && r.matches.filter((x) => x.rows).every((x) => x.rows.every((y, i) => y.base === m40.rows[i].base && y.none === m40.rows[i].none)));
        ok("!! --read prints reading 1 per match and reading 2", rd.status === 0 && /READING 1: (SUB NEARER|DIV NEARER|NEITHER IS NEARER)/.test(rd.stdout) && /READING 2 \(over the matches\): /.test(rd.stdout));
    } else ok("!! (b) --read before the run is refused, naming the write", (() => { const rd = RUN93("--gf", "--per-cell", "--gain-at", "--read"); return rd.status === 2 && /does not exist -- run --gf --per-cell --gain-at --write/.test(rd.stderr); })());
}
console.log("\n51. PART 138: THE FLY'S INHIBITION MEASURED DIRECTLY (ACHE 2019 FIGURE S3C); THE PRINTED W_i1 AGAINST IT; PART 136's MATCHES ON THE FLY'S BUDGET");
{
    const G = P.S3C138, K = GF.CONSTANTS;
    ok("!! the lines as registered: the six sizes 5, 10, 20, 30, 60, 90; two SEM; Part 136's four matches; frozen",
        G.sizes.join() === "5,10,20,30,60,90" && G.sigmas === 2 && G.matches === P.ADAPT136.matches && Object.isFrozen(G) && Object.isFrozen(G.sizes));
    const figIn = path.join(ENG, "brain", "ache2019FigS3C.json"), fig = JSON.parse(fs.readFileSync(figIn, "utf8"));
    ok("!! the figure file: Part 138's, from the S3B PDF (sha256 4cad34a4...), page 4, the six sizes in order, every SEM non-negative and the mean the bar's midpoint, the y fit's residual under 0.001 mV",
        fig.registered === "brain/FLY_RETINOTOPY_RF_WIP.md Part 138" && fig.pdfSha256 === JSON.parse(fs.readFileSync(path.join(ENG, "brain", "ache2019FigS3BLineB.json"), "utf8")).pdfSha256 && fig.page === 4
        && fig.points.map((p) => p.sizeDeg).join() === G.sizes.join() && fig.points.every((p) => p.semMv >= 0 && Math.abs((p.barEndsMv[0] + p.barEndsMv[1]) / 2 - p.meanMv) < 1e-3 && Math.abs((p.barEndsMv[0] - p.barEndsMv[1]) / 2 - p.semMv) < 1e-3)
        && fig.frame.yFitMaxResidualMv < 0.001);
    const vOf = (th) => K.C5 + K.C6 / (1 + Math.exp(-(th - K.C7) / K.C8));
    ok("!! heldInhibition138: V_i1 the printed sigmoid of the held size (5, 37.3, 90, 170 deg), w = W_i1 V_i1, and 0 before the delay is the components' own business (0.5 s is past it)",
        [5, 37.3, 90, 170].every((th) => { const h = P.heldInhibition138(th); return h.v === vOf(th) && h.w === K.W_i1 * vOf(th); }) && 0.5 > K.d3);
    const gridIn = path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json"), grid = JSON.parse(fs.readFileSync(gridIn, "utf8")), pos = grid.positions.find((q) => q.loom.az === P.ACHE55.az && q.loom.el === P.ACHE55.el);
    const tr = (rv) => pos.population.find((p) => p.rv === rv).trace, g136 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfGainAt.json"), "utf8"));
    ok("!! the budget is the held 90 deg disc's inhibition: -W_i1 V_i1(90) equals Part 136's committed r/v 40 ms budget exactly",
        -P.heldInhibition138(90).w === g136.matches.find((m) => m.rv === 0.04).gain.budget);
    const INH = "THE FLY HAS AN INHIBITION LPLC2 DOES NOT DRIVE", NOINH = "NO INHIBITION MEASURED WITHOUT LPLC2";
    ok("!! reading 1 at its edge: mean + 2 SEM of -0.0001 reads the inhibition, of exactly 0 does not; a missing or negative SEM refused",
        P.readInhibition138({ meanMv: -0.2501, semMv: 0.125 }) === INH && P.readInhibition138({ meanMv: -0.25, semMv: 0.125 }) === NOINH
        && /\{ meanMv, semMv >= 0 \}/.test(MSG93(() => P.readInhibition138({ meanMv: -0.5 }))) && /\{ meanMv, semMv >= 0 \}/.test(MSG93(() => P.readInhibition138({ meanMv: -0.5, semMv: -0.1 }))));
    ok("!! reading 2 at its edge: a model exactly 2 SEM from the mean FITS, 0.0001 further does not, either side; non-numbers refused",
        P.readPrinted138(-0.75, { meanMv: -0.5, semMv: 0.125 }) === "THE PRINTED WEIGHT FITS" && P.readPrinted138(-0.25, { meanMv: -0.5, semMv: 0.125 }) === "THE PRINTED WEIGHT FITS"
        && P.readPrinted138(-0.7501, { meanMv: -0.5, semMv: 0.125 }) === "THE PRINTED WEIGHT DOES NOT FIT" && P.readPrinted138(-0.2499, { meanMv: -0.5, semMv: 0.125 }) === "THE PRINTED WEIGHT DOES NOT FIT"
        && /the model's mV at 90/.test(MSG93(() => P.readPrinted138(NaN, { meanMv: -0.5, semMv: 0.1 }))));
    ok("!! weightFit138: points that are exactly 1.5 V_i1 give W* 1.5; points that are V_i1 give 1; no points refused",
        Math.abs(P.weightFit138(G.sizes.map((sz) => ({ sizeDeg: sz, meanMv: 1.5 * vOf(sz) }))) - 1.5) < 1e-12 && Math.abs(P.weightFit138(G.sizes.map((sz) => ({ sizeDeg: sz, meanMv: vOf(sz) }))) - 1) < 1e-12
        && /the fly's points/.test(MSG93(() => P.weightFit138([]))));
    ok("!! pvlpGainScaled138: at s = 1 it IS Part 136's committed gain at all four looms, field for field; at s = 0.5 the budget is exactly half; s of 0 refused; a budget past L_pk refused",
        g136.matches.every((m) => JSON.stringify(P.pvlpGainScaled138(m.rv, tr(m.rv), pos.scale, 1)) === JSON.stringify(m.gain))
        && P.pvlpGainScaled138(0.04, tr(0.04), pos.scale, 0.5).budget === 0.5 * g136.matches.find((m) => m.rv === 0.04).gain.budget
        && /a positive scale/.test(MSG93(() => P.pvlpGainScaled138(0.04, tr(0.04), pos.scale, 0))) && /no divisive gain spends the budget/.test(MSG93(() => P.pvlpGainScaled138(0.04, tr(0.04), pos.scale, 1e6))));
    const out = path.join(ENG, "brain", "lplc2PopulationGfS3c.json"), has = fs.existsSync(out), dry = RUN93("--gf", "--per-cell", "--s3c");
    const rfs = [RUN93("--s3c"), RUN93("--gf", "--s3c"), RUN93("--gf", "--per-cell", "--s3c", "--gain-at"), RUN93("--gf", "--per-cell", "--s3c", "--adapted"), RUN93("--gf", "--per-cell", "--s3c", "--pvlp011"), RUN93("--gf", "--per-cell", "--s3c", "--side", "L")];
    const both = RUN93("--gf", "--per-cell", "--s3c", "--read", "--write"), again = has ? RUN93("--gf", "--per-cell", "--s3c", "--write") : null;
    ok("!! the command: the dry run names the figure, the file and that the round runs once; --s3c without --gf --per-cell, or with another route or --side refused; --read with --write refused; --write refused once the file exists",
        dry.status === 0 && /brain\/ache2019FigS3C\.json/.test(dry.stdout) && /brain\/lplc2PopulationGfS3c\.json/.test(dry.stdout) && /once: Part 138 is registered/.test(dry.stdout)
        && rfs.every((x) => x.status === 2 && /--s3c goes with --gf --per-cell alone/.test(x.stderr)) && both.status === 2 && /--read and --write together/.test(both.stderr) && (!has || (again.status === 2 && /exists -- the round is run once/.test(again.stderr))));
    const bs = SRC93.slice(SRC93.indexOf('if (cli.flags.has("--s3c")) {'), SRC93.indexOf('if (cli.flags.has("--adapted")) {'));
    ok("!! the route (its block's own source): the figure checked as Part 138's; the s = 1 identity against Part 136's committed gains before anything else; s the fly's 90 deg mean over W_i1 V_i1(90); matches only when reading 1 finds the inhibition; only the budget refusal caught and read as null; reading 3 per match and over the matches",
        bs.length > 0 && /fig\.registered !== "brain\/FLY_RETINOTOPY_RF_WIP\.md Part 138"/.test(bs)
        && /p136\.matches\.some\(\(m\) => !m\.gain \|\| JSON\.stringify\(P\.pvlpGainScaled138\(m\.rv, tr\(m\.rv\), pos\.scale, 1\)\) !== JSON\.stringify\(m\.gain\)\)\) \{ console\.error\(/.test(bs) && bs.indexOf("pvlpGainScaled138(m.rv, tr(m.rv), pos.scale, 1)") < bs.indexOf("const model = ")
        && /const s = p90\.meanMv \/ m90\.w/.test(bs) && /if \(P\.readInhibition138\(p90\) === "THE FLY HAS AN INHIBITION LPLC2 DOES NOT DRIVE"\) \{/.test(bs) && /gain = P\.pvlpGainScaled138\(R, tr\(R\), pos\.scale, s\)/.test(bs)
        && /if \(!\/no divisive gain spends the budget\/\.test\(e\.message\)\) throw e;/.test(bs) && /NO GAIN SPENDS THE BUDGET \(\$\{m\.why\}\)`\); words\.push\(\{ rv: m\.rv, word: null \}\); continue; \}/.test(bs)
        && /w = P\.readMatch136\(mD, mS\)/.test(bs) && /P\.readMatches136\(words\)/.test(bs) && /READING 3: NOT MADE \(reading 1 found no inhibition\)/.test(bs));
    if (has) {
        const r = JSON.parse(fs.readFileSync(out, "utf8")), rd = RUN93("--gf", "--per-cell", "--s3c", "--read"), p90 = r.fly.find((p) => p.sizeDeg === 90), m90 = r.model.find((m) => m.sizeDeg === 90);
        ok("!! the committed run: the figure's points as read; the model heldInhibition138 at each size; s the 90 deg ratio; W* weightFit138 of the fly; four matches, each gain pvlpGainScaled138 at that s; BASE and NONE Part 136's (gain-free)",
            r.registered === "brain/FLY_RETINOTOPY_RF_WIP.md Part 138" && r.W_i1 === K.W_i1 && JSON.stringify(r.fly) === JSON.stringify(fig.points.map((p) => ({ sizeDeg: p.sizeDeg, meanMv: p.meanMv, semMv: p.semMv })))
            && r.model.every((m, i) => m.sizeDeg === G.sizes[i] && JSON.stringify({ v: m.v, w: m.w }) === JSON.stringify(P.heldInhibition138(G.sizes[i]))) && r.s === p90.meanMv / m90.w && r.wStar === P.weightFit138(r.fly)
            && Array.isArray(r.matches) && r.matches.map((m) => m.rv).join() === G.matches.join()
            && r.matches.every((m) => m.gain ? JSON.stringify(m.gain) === JSON.stringify(P.pvlpGainScaled138(m.rv, tr(m.rv), pos.scale, r.s)) && m.rows.every((y, i) => y.base === g136.matches[2].rows[i].base && y.none === g136.matches[2].rows[i].none) : m.rows === null));
        const fly4b = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "ache2019Fig4b.json"), "utf8")), tF = (rv) => fly4b.points.find((q) => Math.abs(q.rv - rv) < 1e-12).tPeakMs / 1000;
        const err = (m, f) => m.rows.reduce((acc, y) => acc + Math.abs(y[f] - tF(y.rv)), 0) / m.rows.length, words = r.matches.map((m) => ({ rv: m.rv, word: m.gain ? P.readMatch136(err(m, "div"), err(m, "sub")) : null }));
        const esc = (x) => x.replace(/[()?]/g, "\\$&");
        ok("!! --read prints readings 1, 2 and 3, each the word the gate computes from the committed run (reading 3 per match from its own mean errors, and over the matches)",
            rd.status === 0 && new RegExp("READING 1 \\(an inhibition LPLC2 does not drive\\?\\): " + esc(P.readInhibition138(p90))).test(rd.stdout) && new RegExp("READING 2 \\(the printed weight\\): " + esc(P.readPrinted138(m90.w, p90))).test(rd.stdout)
            && JSON.stringify([...rd.stdout.matchAll(/-> READING 3: ([A-Z ]+);/g)].map((x) => x[1])) === JSON.stringify(words.filter((w) => w.word).map((w) => w.word))
            && rd.stdout.includes("READING 3 (over the matches): " + P.readMatches136(words)));
    } else ok("!! --read before the run is refused, naming the write", (() => { const rd = RUN93("--gf", "--per-cell", "--s3c", "--read"); return rd.status === 2 && /does not exist -- run --gf --per-cell --s3c --write/.test(rd.stderr); })());
}
console.log("\n52. PART 140: V_i1 AT THE FLY'S SCALE (W* FROM S3C), NO PVLP011, AGAINST FIGURE 4B");
{
    const G = P.FLYI1_140, K = GF.CONSTANTS;
    ok("!! the line as registered: nearer by 1 ms; frozen", G.nearer === 0.001 && Object.isFrozen(G));
    const L = "PVLP011 IN V_i1's PLACE IS NEARER", B = "THE FLY-SCALED V_i1 IS NEARER", N = "NEITHER IS NEARER";
    ok("!! reading 2 at its edge: the PVLP011 form lower by exactly 1 ms is NEARER, by 0.9 ms NEITHER; BASE-W* likewise; non-numbers refused",
        P.readLeft140(0.004, 0.003) === L && P.readLeft140(0.004, 0.0031) === N && P.readLeft140(0.003, 0.004) === B && P.readLeft140(0.0031, 0.004) === N && /two mean errors in seconds/.test(MSG93(() => P.readLeft140(NaN, 0.003))));
    const out = path.join(ENG, "brain", "lplc2PopulationGfFlyI1.json"), has = fs.existsSync(out), dry = RUN93("--gf", "--per-cell", "--fly-i1");
    const rfs = [RUN93("--fly-i1"), RUN93("--gf", "--fly-i1"), RUN93("--gf", "--per-cell", "--fly-i1", "--s3c"), RUN93("--gf", "--per-cell", "--fly-i1", "--pvlp011"), RUN93("--gf", "--per-cell", "--fly-i1", "--side", "L")];
    const both = RUN93("--gf", "--per-cell", "--fly-i1", "--read", "--write"), again = has ? RUN93("--gf", "--per-cell", "--fly-i1", "--write") : null;
    ok("!! the command: the dry run names the S3C run, the file and that the round runs once; --fly-i1 without --gf --per-cell, or with another route or --side refused; --read with --write refused; --write refused once the file exists",
        dry.status === 0 && /brain\/lplc2PopulationGfS3c\.json/.test(dry.stdout) && /brain\/lplc2PopulationGfFlyI1\.json/.test(dry.stdout) && /once: Part 140 is registered/.test(dry.stdout)
        && rfs.every((x) => x.status === 2 && /--fly-i1 goes with --gf --per-cell alone/.test(x.stderr)) && both.status === 2 && /--read and --write together/.test(both.stderr) && (!has || (again.status === 2 && /exists -- the round is run once/.test(again.stderr))));
    const bs = SRC93.slice(SRC93.indexOf('if (cli.flags.has("--fly-i1")) {'), SRC93.indexOf('if (cli.flags.has("--s3c")) {'));
    ok("!! the route (its block's own source): W* taken from Part 138's run, not typed; the printed BASE reproduced before anything else; form base with only W_i1 changed; reading 2 against the nearer of DIV and SUB at Part 139's r/v 40 ms match; reading 1 on W*'s peaks with Figure 4B's own read error",
        bs.length > 0 && /wStar = s3c\.wStar, wS = s3c\.s \* K0\.W_i1/.test(bs) && /if \(pos\.population\.some\(\(p, i\) => peak\(p, K0\) !== p121\.rows\[i\]\.base\)\) \{ console\.error\(/.test(bs) && bs.indexOf("peak(p, K0) !== p121.rows[i].base") < bs.indexOf("const rows = ")
        && /form: "base", K \}/.test(bs) && /flyW: peak\(p, \{ \.\.\.K0, W_i1: wStar \}\)/.test(bs) && /m40 = s3c\.matches\.find\(\(m\) => m\.rv === 0\.04\)/.test(bs) && /best = Math\.min\(mD, mS\)/.test(bs) && /P\.readLeft140\(mW, best\)/.test(bs)
        && /eRead = fly\.eRead \/ 1000/.test(bs) && /READING 1 \(Part 57's rule\): \$\{P\.readFly57\(rowsOf\(run\.rows, "flyW"\), eRead\)\}/.test(bs));
    if (has) {
        const r = JSON.parse(fs.readFileSync(out, "utf8")), s3c = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfS3c.json"), "utf8")), rd = RUN93("--gf", "--per-cell", "--fly-i1", "--read");
        const grid = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json"), "utf8")), pos = grid.positions.find((q) => q.loom.az === P.ACHE55.az && q.loom.el === P.ACHE55.el);
        const pk = (p, Kx) => { const stim = GF.loomStimulus(p.rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 }); return P.gfWithPvlp011(p.rv, p.trace, pos.scale, { lc4Of: P.sigmoidLc4Of96(stim, grid.fit, grid.sv), form: "base", K: Kx }).peak.t; };
        ok("!! the committed run: W* and s Part 138's, the printed W_i1; four rows, each peak recomputed here with W_i1 = W* and = s x 2.27",
            r.registered === "brain/FLY_RETINOTOPY_RF_WIP.md Part 140" && r.wStar === s3c.wStar && r.s === s3c.s && r.W_i1 === K.W_i1 && r.wS === s3c.s * K.W_i1 && r.rows.length === 4
            && r.rows.every((y, i) => y.rv === pos.population[i].rv && y.flyW === pk(pos.population[i], { ...K, W_i1: r.wStar }) && y.sW === pk(pos.population[i], { ...K, W_i1: r.wS })));
        const fly4b = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "ache2019Fig4b.json"), "utf8")), tF = (rv) => fly4b.points.find((q) => Math.abs(q.rv - rv) < 1e-12).tPeakMs / 1000;
        const err = (rows, f) => rows.reduce((acc, y) => acc + Math.abs(y[f] - tF(y.rv)), 0) / rows.length, m40 = s3c.matches.find((m) => m.rv === 0.04);
        const w1 = P.readFly57(r.rows.map((y) => ({ rv: y.rv, tGF: y.flyW, tFly: tF(y.rv) })), fly4b.eRead / 1000), w2 = P.readLeft140(err(r.rows, "flyW"), Math.min(err(m40.rows, "div"), err(m40.rows, "sub")));
        ok("!! --read prints readings 1 and 2, each the word the gate computes from the committed run", rd.status === 0 && rd.stdout.includes("READING 1 (Part 57's rule): " + w1) && rd.stdout.includes("READING 2 (is anything left for PVLP011?): " + w2));
    } else ok("!! --read before the run is refused, naming the write", (() => { const rd = RUN93("--gf", "--per-cell", "--fly-i1", "--read"); return rd.status === 2 && /does not exist -- run --gf --per-cell --fly-i1 --write/.test(rd.stderr); })());
}
console.log("\n53. PART 142: THE HELD LEVEL ON FIGURE S4A -- THE FIGURE FILE PINNED (PART 143: TOO FEW COLUMNS, NO MODEL RUN)");
{
    const f = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "ache2019FigS4aTraces.json"), "utf8")), S3B = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "ache2019FigS3BLineB.json"), "utf8"));
    ok("!! the figure file: Part 142's, the supplement's PDF (the S3B sha256), page 5, the window [ramp end + 100, + 150 ms) as registered, 4 mV over the bar's pixels, the four velocities in order",
        f.registered === "brain/FLY_RETINOTOPY_RF_WIP.md Part 142" && f.pdfSha256 === S3B.pdfSha256 && f.page === 5 && f.windowAfterRampMs.join() === "100,150" && f.scaleBar.mvPerPx === Math.round(4 / f.scaleBar.px * 1e6) / 1e6
        && f.columns.map((c) => c.velocityDegPerS).join() === "100,500,1000,2000");
    const cols = f.columns;
    ok("!! each column's arithmetic from its own trace: the ramp 90 / v, the window from it, the trace's end its last sample, the held mean the window's samples' mean, sigma the pre-stimulus samples' spread about 0",
        cols.every((c) => { const pre = c.trace.filter((s) => s[0] < 0), win = c.trace.filter((s) => s[0] >= c.windowMs[0] && s[0] < c.windowMs[1]), last = c.trace[c.trace.length - 1][0];
            return c.rampMs === 90 / c.velocityDegPerS * 1000 && c.windowMs[0] === c.rampMs + 100 && c.windowMs[1] === c.rampMs + 150 && last === c.traceEndMs && pre.length === c.preSamples
                && win.length === c.windowSamples && (win.length === 0 || Math.abs(win.reduce((a, s) => a + s[1], 0) / win.length - c.heldMv) < 1e-3)
                && Math.abs(Math.sqrt(pre.reduce((a, s) => a + s[1] * s[1], 0) / pre.length) - c.sigmaMv) < 1e-3 && Math.abs(pre.reduce((a, s) => a + s[1], 0) / pre.length) < 1e-3; }));
    const usable = cols.filter((c) => c.traceEndMs >= c.windowMs[1] && c.windowSamples > 0);
    ok("!! usable as registered: a column is usable only if its trace reaches the window's end; the file's flags agree; none reaches it, so reading 0 reads TOO FEW COLUMNS (fewer than two)",
        cols.every((c) => c.usable === (c.traceEndMs >= c.windowMs[1] && c.windowSamples > 0)) && cols.every((c) => !c.stoppedOnGap) && usable.length < 2);
    ok("!! no Part 142 model run exists (reading 0 stops the readings; a run would be numbers no reading uses)", !fs.existsSync(path.join(ENG, "brain", "lplc2PopulationGfHeld.json")) && !/"--held"/.test(SRC93));   // Part 144: was /--held/, which Part 144's own route ("--held50") matches; narrowed to Part 142's exact flag
}
console.log("\n54. PART 144: THE HELD LEVEL ON FIGURE S4A IN [RAMP END + 50, + 100 ms) -- NOT BLIND (SAID IN PART 144), READ ONCE");
{
    const G = P.HELD144;
    ok("!! the lines as registered: the window [50, 100) ms after the ramp, at least two columns; frozen", G.windowS.join() === "0.05,0.1" && G.minColumns === 2 && Object.isFrozen(G) && Object.isFrozen(G.windowS));
    const tr = [[-10, 0], [149.9, 9], [150, 1], [199.9, 3], [200, 9]];
    ok("!! the fly's level: samples with t in [ramp + 50, ramp + 100) ms, the right edge excluded; usable only if the trace reaches ramp + 100; a bad trace refused",
        P.flyLevel144(tr, 100).F === 2 && P.flyLevel144(tr, 100).n === 2 && P.flyLevel144(tr, 100).usable === true && P.flyLevel144(tr.slice(0, 4), 100).usable === false
        && P.flyLevel144([[0, 0], [10, 0]], 100).F === null && /a trace of \[t ms, mV\] samples/.test(MSG93(() => P.flyLevel144([], 100))) && /a trace of/.test(MSG93(() => P.flyLevel144(tr, 0))));
    const t = [-0.002, -0.001, 0, 0.05, 0.06, 0.099, 0.1], v = [1, 3, 99, 4, 6, 8, 99];
    ok("!! the model's level: the window's mean (a frame on the left edge in, on the right edge out) less the mean before t = 0 (t = 0 itself out); a short timeline and unequal arrays refused",
        Math.abs(P.modelLevel144(t, v, 1e-12) - (6 - 2)) < 1e-9
        && /the timeline does not cover/.test(MSG93(() => P.modelLevel144([0, 0.001], [0, 0], 1e-12))) && /times and values of one length/.test(MSG93(() => P.modelLevel144(t, v.slice(1), 0.01))));
    const c = (F, P_, W, sigma = 0.1) => ({ F, sigma, P: P_, W });
    ok("!! readings 0-2 at their edges: under two columns TOO FEW; sigma equal to half |P - W| TOO NOISY; D equal to +sigma FLY-SCALED, to -sigma PRINTED, between CANNOT TELL; non-numbers refused",
        P.readHeld144([c(0, -1, -0.5)]).r0 === "TOO FEW COLUMNS" && P.readHeld144([c(0, -0.2, 0, 0.1), c(0, -0.2, 0, 0.1)]).r1 === "THE TRACES ARE TOO NOISY TO TELL"
        && P.readHeld144([c(0, -0.2, 0, 0.1), c(0, -0.2, 0, 0.1)]).r2 === null
        && P.readHeld144([c(-0.6875, -1, -0.5, 0.125), c(-0.6875, -1, -0.5, 0.125)]).r2 === "THE FLY-SCALED V_i1 IS NEARER" && P.readHeld144([c(-0.6875, -1, -0.5, 0.125)].concat([c(-0.6875, -1, -0.5, 0.125)])).D === 0.125
        && P.readHeld144([c(-0.703125, -1, -0.5, 0.125), c(-0.703125, -1, -0.5, 0.125)]).r2 === "THE HELD LEVEL CANNOT TELL THEM APART"
        && P.readHeld144([c(-0.8125, -1, -0.5, 0.125), c(-0.8125, -1, -0.5, 0.125)]).r2 === "THE PRINTED V_i1 IS NEARER"
        && P.readHeld144([c(-0.796875, -1, -0.5, 0.125), c(-0.796875, -1, -0.5, 0.125)]).r2 === "THE HELD LEVEL CANNOT TELL THEM APART"
        && P.readHeld144([c(-0.75, -1, -0.5, 0.24), c(-0.75, -1, -0.5, 0.26)]).r1 === "THE TRACES ARE TOO NOISY TO TELL"
        && /usable columns as \{ F, sigma, P, W \}/.test(MSG93(() => P.readHeld144([{ F: 0 }]))));
    const out = path.join(ENG, "brain", "lplc2PopulationGfHeld50.json"), has = fs.existsSync(out), dry = RUN93("--gf", "--per-cell", "--held50");
    const rfs = [RUN93("--held50"), RUN93("--gf", "--held50"), RUN93("--gf", "--per-cell", "--held50", "--s3c"), RUN93("--gf", "--per-cell", "--held50", "--fly-i1"), RUN93("--gf", "--per-cell", "--held50", "--side", "L")];
    const both = RUN93("--gf", "--per-cell", "--held50", "--read", "--write"), again = has ? RUN93("--gf", "--per-cell", "--held50", "--write") : null;
    ok("!! the command: the dry run names the S3C run, the file and that the round runs once; --held50 without --gf --per-cell, or with another route or --side refused; --read with --write refused; --write refused once the run exists",
        dry.status === 0 && /brain\/lplc2PopulationGfS3c\.json/.test(dry.stdout) && /brain\/lplc2PopulationGfHeld50\.json/.test(dry.stdout) && /once: Part 144 is registered/.test(dry.stdout)
        && rfs.every((x) => x.status === 2 && /--held50 goes with --gf --per-cell alone/.test(x.stderr)) && both.status === 2 && /--read and --write together/.test(both.stderr) && (!has || (again.status === 2 && /exists -- the round is run once/.test(again.stderr))));
    const bs = SRC93.slice(SRC93.indexOf('if (cli.flags.has("--held50")) {'), SRC93.indexOf('if (cli.flags.has("--fly-i1")) {'));
    ok("!! the route (its block's own source): Part 132's base peaks reproduced before the write; W* from Part 138's run, not typed; P, W and NONE each the model level of one form; the read takes the fly's level from the trace and the words from readHeld144",
        bs.length > 0 && /wStar = s3c\.wStar/.test(bs) && /\.peak !== x\.forms\.base\.peak; \}\)\) \{ console\.error\("\[takeLplc2Population\] STOPPED \(Part 144's check\)/.test(bs)
        && bs.indexOf("x.forms.base.peak") < bs.indexOf("const columns =") && bs.indexOf("const columns =") < bs.indexOf("fs.writeFileSync(out")
        && /P\.modelLevel144\(g\.t, g\.v, stim\.stop\)/.test(bs) && /P: lev\("base", K0\), W: lev\("base", \{ \.\.\.K0, W_i1: wStar \}\), none: lev\("none", K0\)/.test(bs)
        && /P\.flyLevel144\(fig\.columns\.find\(\(x\) => x\.velocityDegPerS === c\.va\)\.trace, 90 \/ c\.va \* 1000\)/.test(bs) && /if \(fl\.usable\) cols\.push\(\{ F: fl\.F, sigma: c\.sigma, P: c\.P, W: c\.W \}\)/.test(bs)
        && /const r = P\.readHeld144\(cols\)/.test(bs) && bs.includes('READING 0: ${r.r0}') && bs.includes('READING 1 (is the reading precise enough?): ${r.r1}') && bs.includes('READING 2 (which V_i1 does the level take?): ${r.r2}'));   // the reading lines pinned after E11 went 0 red (the committed word equals any fixed word that happens to match it)
    if (has) {
        const r = JSON.parse(fs.readFileSync(out, "utf8")), s3c = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfS3c.json"), "utf8")), K = GF.CONSTANTS;
        const edge = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfEdgeVelocity.json"), "utf8")), grid = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json"), "utf8"));
        const fig = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "ache2019FigS4aTraces.json"), "utf8"));
        const lev = (x, form, Kx) => { const tl = P.edgeVelocityTimeline(x.va), times = Array.from({ length: tl.n }, (_, k) => tl.t(k)), g = P.gfOnTimeline(times, tl.stim, x.trace, edge.scale, { form, lc4Of: P.sigmoidLc4Of96(tl.stim, grid.fit, grid.sv), K: Kx }); return P.modelLevel144(g.t, g.v, tl.stim.stop); };
        ok("!! the committed run: Part 144's, W* Part 138's, the printed W_i1, the window as registered; four columns at Part 132's velocities, each sigma the figure's and each level recomputed here",
            r.registered === "brain/FLY_RETINOTOPY_RF_WIP.md Part 144" && r.wStar === s3c.wStar && r.W_i1 === K.W_i1 && r.windowS.join() === "0.05,0.1" && r.columns.length === 4
            && r.columns.every((y, i) => { const x = edge.velocities[i]; return y.va === x.va && y.sigma === fig.columns[i].sigmaMv && y.P === lev(x, "base", K) && y.W === lev(x, "base", { ...K, W_i1: r.wStar }) && y.none === lev(x, "none", K); }));
        const cols = r.columns.map((y) => ({ y, fl: P.flyLevel144(fig.columns.find((q) => q.velocityDegPerS === y.va).trace, 90 / y.va * 1000) })).filter((q) => q.fl.usable).map((q) => ({ F: q.fl.F, sigma: q.y.sigma, P: q.y.P, W: q.y.W }));
        const w = P.readHeld144(cols), rd = RUN93("--gf", "--per-cell", "--held50", "--read");
        ok("!! --read prints readings 0-2, each the word the gate computes from the committed run and the figure's traces",
            rd.status === 0 && (w.r0 ? rd.stdout.includes("READING 0: " + w.r0) : rd.stdout.includes(`READING 0: ${cols.length} usable columns`) && rd.stdout.includes("READING 1 (is the reading precise enough?): " + w.r1)
                && (w.r2 ? rd.stdout.includes("READING 2 (which V_i1 does the level take?): " + w.r2) : rd.stdout.includes("READING 2: NOT MADE"))));
    } else ok("!! --read before the run is refused, naming the write", (() => { const rd = RUN93("--gf", "--per-cell", "--held50", "--read"); return rd.status === 2 && /does not exist -- run --gf --per-cell --held50 --write/.test(rd.stderr); })());
}
console.log("\n55. PART 146: AN EXCITATORY TAIL NEAR THE RAMP ON FIGURE S4A -- THE HALVES OF [RAMP END + 50, + 100 ms), FLY AGAINST MODEL -- NOT BLIND (SAID IN PART 146), READ ONCE");
{
    const G = P.TAIL146;
    ok("!! the lines as registered: early [50, 75) and late [75, 100) ms after the ramp, at least two columns; frozen", G.earlyS.join() === "0.05,0.075" && G.lateS.join() === "0.075,0.1" && G.minColumns === 2 && Object.isFrozen(G) && Object.isFrozen(G.earlyS) && Object.isFrozen(G.lateS));
    const tr = [[-10, 0], [150, 1], [174.9, 3], [175, 5], [199.9, 7], [200, 9]], h = P.flyHalfFall146(tr, 100);
    ok("!! the fly's half-difference: late mean less early mean, the sample on the halves' shared edge counted late and on the window's end not at all; usable only if the trace reaches ramp + 100 and both halves hold samples; a bad trace refused",
        h.d === 4 && h.nE === 2 && h.nL === 2 && h.usable === true && P.flyHalfFall146(tr.slice(0, 5), 100).usable === false && P.flyHalfFall146(tr.slice(0, 5), 100).d === null
        && P.flyHalfFall146([[0, 0], [175, 1], [200, 1]], 100).usable === false && /a trace of \[t ms, mV\] samples/.test(MSG93(() => P.flyHalfFall146([], 100))) && /a trace of/.test(MSG93(() => P.flyHalfFall146(tr, 0))));
    const t = [0.05, 0.06, 0.075, 0.09, 0.1], v = [1, 3, 5, 7, 99];
    ok("!! the model's half-difference: frames on a left edge in, on the window's end out; a timeline missing a half and unequal arrays refused",
        Math.abs(P.modelHalfFall146(t, v, 1e-12) - 4) < 1e-9 && /does not cover both halves/.test(MSG93(() => P.modelHalfFall146([0.05, 0.06], [0, 0], 1e-12))) && /times and values of one length/.test(MSG93(() => P.modelHalfFall146(t, v.slice(1), 0.01))));
    const c = (dF, dW, sigma = 0.125) => ({ dF, dW, sigma }), two = (x) => P.readTail146([x, x]);
    ok("!! readings 0-2 at their edges (exact binary fractions): under two columns TOO FEW; the fly's change at -sigma FALLS, at +sigma RISES, between FLAT; T at -sigma FADING, at +sigma RISES AGAINST, between NO TAIL; reading 2 made whatever reading 1 says; non-numbers refused",
        P.readTail146([c(-1, 0)]).r0 === "TOO FEW COLUMNS" && two(c(-0.125, 0)).r1 === "THE FLY'S LEVEL FALLS" && two(c(0.125, 0)).r1 === "THE FLY'S LEVEL RISES" && two(c(-0.0625, 0)).r1 === "THE FLY'S LEVEL IS FLAT WITHIN THE NOISE LINE"
        && two(c(-0.25, -0.125)).r2 === "THE FLY FALLS AGAINST THE MODEL: A FADING COMPONENT THE MODEL LACKS" && two(c(-0.25, -0.1875)).r2 === "NO TAIL THE MODEL LACKS IS SEEN IN THIS WINDOW"
        && two(c(0, -0.125)).r2 === "THE FLY RISES AGAINST THE MODEL" && two(c(-0.0625, 0.0625)).r1 === "THE FLY'S LEVEL IS FLAT WITHIN THE NOISE LINE" && two(c(-0.0625, 0.0625)).r2 === "THE FLY FALLS AGAINST THE MODEL: A FADING COMPONENT THE MODEL LACKS"
        && /usable columns as \{ dF, dW, sigma \}/.test(MSG93(() => P.readTail146([{ dF: 0 }]))));
    const out = path.join(ENG, "brain", "lplc2PopulationGfTail.json"), has = fs.existsSync(out), dry = RUN93("--gf", "--per-cell", "--tail");
    const rfs = [RUN93("--tail"), RUN93("--gf", "--tail"), RUN93("--gf", "--per-cell", "--tail", "--held50"), RUN93("--gf", "--per-cell", "--tail", "--s3c"), RUN93("--gf", "--per-cell", "--tail", "--side", "L")];
    const both = RUN93("--gf", "--per-cell", "--tail", "--read", "--write"), again = has ? RUN93("--gf", "--per-cell", "--tail", "--write") : null;
    ok("!! the command: the dry run names the S3C run, the file and that the round runs once; --tail without --gf --per-cell, or with another route or --side refused; --read with --write refused; --write refused once the run exists",
        dry.status === 0 && /brain\/lplc2PopulationGfS3c\.json/.test(dry.stdout) && /brain\/lplc2PopulationGfTail\.json/.test(dry.stdout) && /once: Part 146 is registered/.test(dry.stdout)
        && rfs.every((x) => x.status === 2 && /--tail goes with --gf --per-cell alone/.test(x.stderr)) && both.status === 2 && /--read and --write together/.test(both.stderr) && (!has || (again.status === 2 && /exists -- the round is run once/.test(again.stderr))));
    const bs = SRC93.slice(SRC93.indexOf('if (cli.flags.has("--tail")) {'), SRC93.indexOf('if (cli.flags.has("--held50")) {'));
    ok("!! the route (its block's own source): Part 132's base peaks reproduced before the write; W* from Part 138's run, not typed; W, P and NONE each the half-difference of one form; the read takes the fly's from the trace and the words from readTail146, its three reading lines pinned",
        bs.length > 0 && /wStar = s3c\.wStar/.test(bs) && /\.peak !== x\.forms\.base\.peak; \}\)\) \{ console\.error\("\[takeLplc2Population\] STOPPED \(Part 146's check\)/.test(bs)
        && bs.indexOf("x.forms.base.peak") < bs.indexOf("const columns =") && bs.indexOf("const columns =") < bs.indexOf("fs.writeFileSync(out")
        && /P\.modelHalfFall146\(g\.t, g\.v, stim\.stop\)/.test(bs) && /dW: fall\("base", \{ \.\.\.K0, W_i1: wStar \}\), dP: fall\("base", K0\), dNone: fall\("none", K0\)/.test(bs)
        && /P\.flyHalfFall146\(fig\.columns\.find\(\(x\) => x\.velocityDegPerS === c\.va\)\.trace, 90 \/ c\.va \* 1000\)/.test(bs) && /if \(fl\.usable\) cols\.push\(\{ dF: fl\.d, dW: c\.dW, sigma: c\.sigma \}\)/.test(bs)
        && /const r = P\.readTail146\(cols\)/.test(bs) && bs.includes('READING 0: ${r.r0}') && bs.includes("READING 1 (does the fly's level move across the window?): ${r.r1}") && bs.includes('READING 2 (a tail the model lacks?): ${r.r2}')
        && /Math\.abs\(c\.dP - c\.dW\) > 0\.001/.test(bs));
    if (has) {
        const r = JSON.parse(fs.readFileSync(out, "utf8")), s3c = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfS3c.json"), "utf8")), K = GF.CONSTANTS;
        const edge = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfEdgeVelocity.json"), "utf8")), grid = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json"), "utf8"));
        const fig = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "ache2019FigS4aTraces.json"), "utf8"));
        const fall = (x, form, Kx) => { const tl = P.edgeVelocityTimeline(x.va), times = Array.from({ length: tl.n }, (_, k) => tl.t(k)), g = P.gfOnTimeline(times, tl.stim, x.trace, edge.scale, { form, lc4Of: P.sigmoidLc4Of96(tl.stim, grid.fit, grid.sv), K: Kx }); return P.modelHalfFall146(g.t, g.v, tl.stim.stop); };
        ok("!! the committed run: Part 146's, W* Part 138's, the printed W_i1, the halves as registered; four columns at Part 132's velocities, each sigma the figure's and each half-difference recomputed here",
            r.registered === "brain/FLY_RETINOTOPY_RF_WIP.md Part 146" && r.wStar === s3c.wStar && r.W_i1 === K.W_i1 && r.earlyS.join() === "0.05,0.075" && r.lateS.join() === "0.075,0.1" && r.columns.length === 4
            && r.columns.every((y, i) => { const x = edge.velocities[i]; return y.va === x.va && y.sigma === fig.columns[i].sigmaMv && y.dW === fall(x, "base", { ...K, W_i1: r.wStar }) && y.dP === fall(x, "base", K) && y.dNone === fall(x, "none", K); }));
        const cols = r.columns.map((y) => ({ y, fl: P.flyHalfFall146(fig.columns.find((q) => q.velocityDegPerS === y.va).trace, 90 / y.va * 1000) })).filter((q) => q.fl.usable).map((q) => ({ dF: q.fl.d, dW: q.y.dW, sigma: q.y.sigma }));
        const w = P.readTail146(cols), rd = RUN93("--gf", "--per-cell", "--tail", "--read");
        ok("!! --read prints readings 0-2, each the word the gate computes from the committed run and the figure's traces",
            rd.status === 0 && (w.r0 ? rd.stdout.includes("READING 0: " + w.r0) : rd.stdout.includes(`READING 0: ${cols.length} usable columns`) && rd.stdout.includes("READING 1 (does the fly's level move across the window?): " + w.r1) && rd.stdout.includes("READING 2 (a tail the model lacks?): " + w.r2)));
    } else ok("!! --read before the run is refused, naming the write", (() => { const rd = RUN93("--gf", "--per-cell", "--tail", "--read"); return rd.status === 2 && /does not exist -- run --gf --per-cell --tail --write/.test(rd.stderr); })());
}
console.log("\n56. PART 148: THE EARLY HALF'S LEVEL ON FIGURE S4A AGAINST BASELINE (A RECORD) AND AGAINST THE MODEL'S UNINHIBITED LEVEL (THE TEST) -- NOT BLIND (SAID IN PART 148), READ ONCE");
{
    const G = P.EARLY148;
    ok("!! the lines as registered: the early half [50, 75) ms after the ramp, Part 146's own, at least two columns; frozen", G.windowS.join() === "0.05,0.075" && G.windowS.join() === P.TAIL146.earlyS.join() && G.minColumns === 2 && Object.isFrozen(G) && Object.isFrozen(G.windowS));
    const tr = [[-10, 0], [149.9, 9], [150, 1], [174.9, 3], [175, 9]], h = P.flyEarly148(tr, 100);
    ok("!! the fly's early level: samples with t in [ramp + 50, ramp + 75) ms, the right edge excluded; usable if the half holds samples; a bad trace refused",
        h.F === 2 && h.n === 2 && h.usable === true && P.flyEarly148([[0, 0], [10, 0]], 100).usable === false && P.flyEarly148([[0, 0], [10, 0]], 100).F === null
        && /a trace of \[t ms, mV\] samples/.test(MSG93(() => P.flyEarly148([], 100))) && /a trace of/.test(MSG93(() => P.flyEarly148(tr, 0))));
    const t = [-0.002, -0.001, 0, 0.05, 0.06, 0.074, 0.075], v = [1, 3, 99, 4, 6, 8, 99];
    ok("!! the model's early level: the half's mean (a frame on the left edge in, on the right edge out) less the mean before t = 0 (t = 0 itself out); a short timeline and unequal arrays refused",
        Math.abs(P.modelEarly148(t, v, 1e-12) - 4) < 1e-9 && /does not cover the half/.test(MSG93(() => P.modelEarly148([0, 0.001], [0, 0], 1e-12))) && /times and values of one length/.test(MSG93(() => P.modelEarly148(t, v.slice(1), 0.01))));
    const c = (F, N, sigma = 0.125) => ({ F, N, sigma }), two = (x) => P.readEarly148([x, x]);
    ok("!! readings 0-2 at their edges (exact binary fractions): under two columns TOO FEW; F at +sigma ABOVE, at -sigma BELOW, between AT; X = F - N at +sigma DRIVE, at -sigma BELOW NONE, between CANNOT TELL; non-numbers refused",
        P.readEarly148([c(1, 0)]).r0 === "TOO FEW COLUMNS" && two(c(0.125, 0)).r1 === "THE FLY'S EARLY HALF IS ABOVE BASELINE" && two(c(-0.125, -0.25)).r1 === "BELOW BASELINE" && two(c(0.0625, 0)).r1 === "AT BASELINE WITHIN THE NOISE LINE"
        && two(c(0.25, 0.125)).r2 === "A DEPOLARISING DRIVE THE MODEL LACKS: THE FADING COMPONENT HAS AN EXCITATORY PART" && two(c(0.25, 0.375)).r2 === "THE FLY IS BELOW THE MODEL'S UNINHIBITED LEVEL"
        && two(c(0.25, 0.1875)).r2 === "THE EARLY HALF CANNOT TELL AN EXCITATION FROM A SLOW INHIBITION" && two(c(0.125, 0.0625)).r1 === "THE FLY'S EARLY HALF IS ABOVE BASELINE" && two(c(0.125, 0.0625)).r2 === "THE EARLY HALF CANNOT TELL AN EXCITATION FROM A SLOW INHIBITION"
        && /usable columns as \{ F, N, sigma \}/.test(MSG93(() => P.readEarly148([{ F: 0 }]))));
    const out = path.join(ENG, "brain", "lplc2PopulationGfEarly.json"), has = fs.existsSync(out), dry = RUN93("--gf", "--per-cell", "--early");
    const rfs = [RUN93("--early"), RUN93("--gf", "--early"), RUN93("--gf", "--per-cell", "--early", "--tail"), RUN93("--gf", "--per-cell", "--early", "--held50"), RUN93("--gf", "--per-cell", "--early", "--side", "L")];
    const both = RUN93("--gf", "--per-cell", "--early", "--read", "--write"), again = has ? RUN93("--gf", "--per-cell", "--early", "--write") : null;
    ok("!! the command: the dry run names the S3C run, the file and that the round runs once; --early without --gf --per-cell, or with another route or --side refused; --read with --write refused; --write refused once the run exists",
        dry.status === 0 && /brain\/lplc2PopulationGfS3c\.json/.test(dry.stdout) && /brain\/lplc2PopulationGfEarly\.json/.test(dry.stdout) && /once: Part 148 is registered/.test(dry.stdout)
        && rfs.every((x) => x.status === 2 && /--early goes with --gf --per-cell alone/.test(x.stderr)) && both.status === 2 && /--read and --write together/.test(both.stderr) && (!has || (again.status === 2 && /exists -- the round is run once/.test(again.stderr))));
    const bs = SRC93.slice(SRC93.indexOf('if (cli.flags.has("--early")) {'), SRC93.indexOf('if (cli.flags.has("--tail")) {'));
    ok("!! the route (its block's own source): Part 132's base peaks reproduced before the write; W* from Part 138's run, not typed; N, W and P each the early level of one form; the read takes the fly's from the trace and the words from readEarly148, its three reading lines pinned",
        bs.length > 0 && /wStar = s3c\.wStar/.test(bs) && /\.peak !== x\.forms\.base\.peak; \}\)\) \{ console\.error\("\[takeLplc2Population\] STOPPED \(Part 148's check\)/.test(bs)
        && bs.indexOf("x.forms.base.peak") < bs.indexOf("const columns =") && bs.indexOf("const columns =") < bs.indexOf("fs.writeFileSync(out")
        && /P\.modelEarly148\(g\.t, g\.v, stim\.stop\)/.test(bs) && /N: lev\("none", K0\), W: lev\("base", \{ \.\.\.K0, W_i1: wStar \}\), P: lev\("base", K0\)/.test(bs)
        && /P\.flyEarly148\(fig\.columns\.find\(\(x\) => x\.velocityDegPerS === c\.va\)\.trace, 90 \/ c\.va \* 1000\)/.test(bs) && /if \(fl\.usable\) cols\.push\(\{ F: fl\.F, N: c\.N, sigma: c\.sigma \}\)/.test(bs)
        && /const r = P\.readEarly148\(cols\)/.test(bs) && bs.includes('READING 0: ${r.r0}') && bs.includes("READING 1 (A RECORD -- the fly against its baseline): ${r.r1}") && bs.includes("READING 2 (the test -- the fly against the model's uninhibited level): ${r.r2}"));
    if (has) {
        const r = JSON.parse(fs.readFileSync(out, "utf8")), s3c = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfS3c.json"), "utf8")), K = GF.CONSTANTS;
        const edge = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfEdgeVelocity.json"), "utf8")), grid = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json"), "utf8"));
        const fig = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "ache2019FigS4aTraces.json"), "utf8"));
        const lev = (x, form, Kx) => { const tl = P.edgeVelocityTimeline(x.va), times = Array.from({ length: tl.n }, (_, k) => tl.t(k)), g = P.gfOnTimeline(times, tl.stim, x.trace, edge.scale, { form, lc4Of: P.sigmoidLc4Of96(tl.stim, grid.fit, grid.sv), K: Kx }); return P.modelEarly148(g.t, g.v, tl.stim.stop); };
        ok("!! the committed run: Part 148's, W* Part 138's, the printed W_i1, the half as registered; four columns at Part 132's velocities, each sigma the figure's and each level recomputed here",
            r.registered === "brain/FLY_RETINOTOPY_RF_WIP.md Part 148" && r.wStar === s3c.wStar && r.W_i1 === K.W_i1 && r.windowS.join() === "0.05,0.075" && r.columns.length === 4
            && r.columns.every((y, i) => { const x = edge.velocities[i]; return y.va === x.va && y.sigma === fig.columns[i].sigmaMv && y.N === lev(x, "none", K) && y.W === lev(x, "base", { ...K, W_i1: r.wStar }) && y.P === lev(x, "base", K); }));
        const cols = r.columns.map((y) => ({ y, fl: P.flyEarly148(fig.columns.find((q) => q.velocityDegPerS === y.va).trace, 90 / y.va * 1000) })).filter((q) => q.fl.usable).map((q) => ({ F: q.fl.F, N: q.y.N, sigma: q.y.sigma }));
        const w = P.readEarly148(cols), rd = RUN93("--gf", "--per-cell", "--early", "--read");
        ok("!! --read prints readings 0-2, each the word the gate computes from the committed run and the figure's traces",
            rd.status === 0 && (w.r0 ? rd.stdout.includes("READING 0: " + w.r0) : rd.stdout.includes(`READING 0: ${cols.length} usable columns`) && rd.stdout.includes("READING 1 (A RECORD -- the fly against its baseline): " + w.r1) && rd.stdout.includes("READING 2 (the test -- the fly against the model's uninhibited level): " + w.r2)));
    } else ok("!! --read before the run is refused, naming the write", (() => { const rd = RUN93("--gf", "--per-cell", "--early", "--read"); return rd.status === 2 && /does not exist -- run --gf --per-cell --early --write/.test(rd.stderr); })());
}
console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
