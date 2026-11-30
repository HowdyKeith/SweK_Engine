// WebGLEngine/brain/lplc2Subunits-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Run: node brain/lplc2Subunits-selfcheck.mjs
// SABOTAGED 2026-11-30 (the definitionGates naming rows), each alone on a backup copy of the module and restored (red rows by name): N1 isoScore's dh and dv swapped 1 | N2 the diamond's distance without root 2 2 | N3 a third pairing kind 2.
//
// THE GATE OF brain/lplc2Subunits.mjs (brain/FLY_RETINOTOPY_RF_WIP.md Part 5, registered before the module): the constants as registered, the stimuli's geometry as Part 4 reads the text (and Part 5 assumes
// where only the figure gives it), the subunit rule on HAND-MADE motion maps, the peak window and the predictions on fixtures. It runs NO registered stimulus through the model: the round is run once, by
// tools/ship/takeLplc2Subunits.mjs, after this gate is green and committed.
// SABOTAGED -- 16 mutants of brain/lplc2Subunits.mjs, each alone in place and restored, EVERY ONE RED BY NAME: U01 the offset 12 | U02 the -x drive's sign | U03 R not squared | U04 one rectification per arm |
//   U05 40 degrees/s | U06 the reach 40 | U07 S2 outward | U08 S3l on +x | U09 S5's y arms outward | U10 S9 on the x axis | U11 a 100 ms window | U12 P3 against one arm | U13 P5 at 20 % | U14 S8 looming |
//   U15 edges without coverage | U16 no hold before the motion. FIRST PASS: four rows of mine were wrong, not the module -- the grating's dark fraction (90 px is 4.5 periods), the overlapping disks (the
//   registered geometry shares |x| < 5 between +x and -x), a spike placed within a window of the plateau, and a P3 fixture that also crossed P4; each row was corrected to what the registration says.
// 2026-11-26 -- PART 7 (section 6): 8 mutants of lplc2Subunits.mjs, every one red by name (final pass): O1 cos alone (no |m|) | O2 the sign lost | O3 a y arm against the wrong second component | O4 cos2 never used |
//   O5 S11 10 degrees wide | O6 P8 always true | O7 respond dropping the tuning | O8 no S11. O1, O3 and O7 WENT 0 RED FIRST: unit-sized motion makes cos and |m| cos^2 coincide, equal x and y components hide a
//   wrong second component, and nothing ran respond with cos2 -- rows for each now (twice the motion, motion (2, 1), a diagonally moving square under both tunings).
// 2026-11-26 -- PART 9 (section 7): 6 mutants, every one red by name: S1 weight 0.5 | S2 a 40 degree field | S3 the disks in the surround | S4 only x motion counted | S5 the surround ADDED | S6 respond dropping it.
//   (A seventh I wrote multiplied its change by zero -- no mutant at all; discarded.) The respond row's first fixture drove no disk, so it read 0 either way; it has a square in the +x disk now.
// 2026-11-29 -- PART 15 (sections 9-10): 11 mutants of lplc2Subunits.mjs and takeLplc2Subunits.mjs, EVERY ONE RED BY NAME on the first pass: B1 the whole field leaves the disks out 3 | B2 the field 40 2 |
//   B3 the energy read at the excitation's peak, not its own 1 | B4 the ratio inverted 1 | B5 the top of the range 1/2 2 | B6 DEPENDS read as HOLDS 1 | B7 SUPPORTED only if at every r 1 | B8 dTrace carries R 1 |
//   B9 the calibration on S1 1 | B10 --read before the file exists not refused 1 | B11 D includes the inhibition 2. Two rows of mine were wrong before the pass, not the module: the +x and -x disks share
//   |x| < 5, so a +x disk's drive is not its size; and a "nowhere" fixture that held the clover. Section 10's refusal of a second --write is live only once the run file exists (before, it tests --read).
// 2026-11-29 -- PART 17 (section 11 and section 10's round 17 rows): 11 mutants, EVERY ONE RED BY NAME on the first pass: I1 the edge at 40 degrees/s 2 | I2 the phase never applied 1 | I3 the edge lit, not
//   darkened behind 2 | I4 the square on the x axis only 1 | I5 the chord not normalized 1 | I6 the energy as |dh| + |dv| 1 | I7 scored to 25 degrees 2 | I8 k inverted 1 | I9 the hold scored 1 |
//   I10 --read before the file exists not refused 1 | I11 no hold before the motion 2. The check's own stimuli are never run through layer 1 here: the scoring is held on hand-made maps (isoFrame).
// 2026-11-29 -- PART 19 (section 12 and section 10's round 19 rows): 11 mutants, EVERY ONE RED BY NAME on the first pass: Q1 the weight 2/3 1 | Q2 the territory keeps the arm's own disk 3 | Q3 the
//   territory on the wrong side 3 | Q4 outward motion inhibits 3 | Q5 the inhibition by the component, not cos^2 1 | Q6 the inhibition added 2 | Q7 respond dropping lpi 1 | Q8 the credit factor 1.12 2 |
//   Q9 P8 credited when it merely holds 1 | Q10 the y arms read against dh 3 | Q11 --read before the file exists not refused 1. One row of mine was wrong before the pass: a P7 fixture (S11 300 against
//   S10 255) sat inside the credit margin.
// 2026-11-29 -- PART 22 (section 13 and section 10's round 22 rows): 9 mutants, EVERY ONE RED BY NAME on the first pass: X1 the weight 2/3 1 | X2 the off-axis read as the along component 2 | X3 one sign
//   only 1 | X4 the component, not sin^2 1 | X5 the off-axis term added 2 | X6 respond dropping offAxis 1 | X7 the y arms read across with dv 2 | X8 --read before the file exists not refused 1 |
//   X9 iTrace without the off-axis term 1.
// 2026-11-29 -- PART 32 (section 18 and section 10's round 32 rows): 7 mutants, red by name: V1 the speed option ignored 1 | V2 the check at 15 degrees/s 1 | V3 edgeDirectionShare dropping the speed |
//   V4 THE SPEED without its 45 degree clause 1 | V5 NOT THE SPEED against the disc 1 | V6 the speed guard removed | V7 --read before the file exists 1. FIRST PASS: V3 went 0 red (no row ran
//   edgeDirectionShare) and V6 gave NO VERDICT (the row asked for speed 0, which without the guard means endless frames: the gate hung past the harness's limit); edgeDirectionShare takes an injected
//   model and a row counts its frames (700 at 10, 450 at 20), and the guard's row asks for -1; then V3 and V6 1 red each.
// 2026-11-30 -- PART 34 (section 19 and section 10's round 34 row): 16 mutants of lplc2Subunits.mjs, red by name (final pass): Z1 a 2 degree band 3 | Z2 the band's edge excluded 1 | Z3 behind and ahead swapped 4 |
//   Z4 the disc's distance signed the wrong way 2 | Z5 every frame counted 3 | Z6 every zone into the angle bins 1 | Z7 the radial part read as tangential 4 | Z8 the edge's phase left out 1 | Z9 the edge scored
//   everywhere 1 | Z10 the edge at 20 degrees/s 2 | Z11 BEHIND at 1.5 times 1 | Z12 AT without its share test 1 | Z13 AT at 0.4 2 | Z14 the directions shifted 1 | Z15 T along theta 1 | Z16 the 25-65 mean's bins 1.
//   Z15 AND Z16 WENT 0 RED FIRST (the edge fixture moved equally along x and y; the AT bins had only 0 and 9 filled); both fixtures were changed. NOT GATED, said plainly: round 34's --read check that the zones
//   add to Part 31's committed totals (it runs on the committed files only, at the read), and its refusal of a second --write while no file exists yet.
// 2026-11-30 -- PART 36 (section 20 and section 10's round 36 row): 14 mutants of lplc2Subunits.mjs, red by name (final pass): D1 the diamond drawn at h 1 | D2 a square of the same area 1 | D3 growing at 20 degrees/s 1 |
//   D4 every frame counted 1 | D5 the zone by the radius 2 | D6 T along the normal 2 | D7 one normal for every quadrant 2 | D8 every zone into the bins 1 | D9 the radial report across the normal 1 | D10 the shape
//   line at 0.6 1 | D11 the 40-50 test dropped 1 | D12 closed at 0.6 2 | D13 the 40-50 bins wrong 2 | D14 the 25-65 bins wrong 2. D2 WENT 0 RED FIRST (a square of half-width h has the diamond's area and
//   symmetries); a row on two corner pixels was added. FIRST RUN (the gate's own error): a row expected the off-diagonal pixel's radial reading above 1.2 over a normal and an edge-wise frame, which add to
//   exactly 1 (two perpendicular unit maps); it has its own two-frame fixture now.
// 2026-11-30 -- PART 38 (section 21 and section 10's round 38 row): 15 mutants of lplc2Subunits.mjs, red by name (final pass): X1 centre dh from the right 3 | X2 column 0 wrapping 1 | X3 centre dv from below 1 |
//   X4 not halved 2 | X5 quadrants 1 and 3 swapped 1 | X6 the disc across the diamond's normal 1 | X7 the centre branch on the index maps 1 | X8 every frame 1 | X9 AT everywhere 2 | X10 the diamond at 0.03 2 |
//   X11 the spread at 2 2 | X12 the reading on the index pairing 1 | X13 the diamond test on three quadrants 1 | X14 half at 0.6 2 | X15 not-the-pairing at 0.6 1. X6 AND X13 WENT 0 RED FIRST (the only
//   fixture pixel sat on the diagonal, where the radius and the diamond's normal agree; no fixture put the diamond over the line in its fourth quadrant); a row each was added. NOT GATED: round 38's --read
//   check that the index pairing reproduces Part 37's diagnostic (it runs on the committed file only).
// 2026-11-30 -- PART 40 (section 22 and section 10's round 40 row): 7 mutants of lplc2Subunits.mjs, every one red by name on the first pass: W1 the default pairing centre 3 | W2 the centre option ignored 3 |
//   W3 |m| from the index maps 2 | W4 c_t from the index maps 2 | W5 the centre maps feeding the arms too 4 | W6 an unknown pairing taken as index 1 | W7 respond dropping the option 1. FIRST RUN (the gate's
//   own error): the respond row's 70 frames ended at frame 260, before the disc's edge reaches the periphery's territories (frame 296), and read three zeros; it runs 210 frames now. NOT GATED: round 40's
//   --read checks against the committed Part 19 and Part 25 runs (they run on the committed files only).
// 2026-11-29 -- PART 30 (section 17 and section 10's round 30 rows): 8 mutants, EVERY ONE RED BY NAME on the first pass: U1 the radius tags a frame late 1 | U2 the last bin without 30 1 | U3 the radial part
//   summed as T 1 | U4 T as the plain component 1 | U5 every frame into the first bin 1 | U6 the halving not required 1 | U7 the rise allowance 20 % 1 | U8 --read before the file exists 1. Before the pass two
//   rows were found to test less than they said (the sums recomputed in the gate; the bin assignment untested); radiusProfile takes an injected model for the gate and the row feeds it known maps.
// 2026-11-29 -- PART 28 (section 16 and section 10's round 28 rows): 7 mutants, EVERY ONE RED BY NAME on the first pass: R1 the along component summed as T 1 | R2 T as the plain component 1 | R3 the curvature
//   test without its 45 degree clause 1 | R4 every oblique edge at 0.5 1 | R5 the disc's middle bins shifted 1 | R6 the directions by 10 2 | R7 --read before the file exists 1.
// 2026-11-29 -- PART 26 (section 15 and section 10's round 26 rows): 8 mutants: Q1 the angle not folded 1 | Q2 the radial part summed as T 1 | Q3 T as the plain component | Q4 the ratio at 1.5 1 | Q5 the S1
//   control dropped 1 | Q6 the between bins shifted 1 | Q7 --read before the file exists 1 | Q8 E counted only where T is 1. FIRST PASS: Q3 went 0 red -- the fixtures were purely radial or purely tangential,
//   where |c_t| and c_t^2/|m| agree; a 45 degree fixture was added (T = E / 2), then Q3 1 red.
// 2026-11-29 -- PART 24 (section 14 and section 10's round 24 rows): 10 mutants, EVERY ONE RED BY NAME on the first pass: T1 the weight 2/3 1 | T2 the radial part read instead 1 | T3 one sign only 1 |
//   T4 the component, not sin^2 1 | T5 the term added 2 | T6 respond dropping it 1 | T7 the centre off by a pixel 2 | T8 the looming share 0.8 2 | T9 P9 never counted 1 | T10 --read before the file exists 1.
//   One row of mine was wrong before the pass: a fixture (S11 70 against S10 40) was credited, not inside the margin.
"use strict";
import * as L from "./lplc2Subunits.mjs";

let fails = 0, finished = false;
const J = JSON.stringify;
const ok = (n, c, d = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "   " + d : ""}`); };
const sec = (t) => console.log("\n" + t);
const guarded = (name, f) => { try { f(); } catch (e) { ok(`${name} ran to the end`, false, "THREW " + String((e && e.stack) || e).split("\n").slice(0, 2).join(" | ").slice(0, 300)); } };
process.on("exit", () => { if (!finished) { console.log("\nlplc2Subunits-selfcheck: DID NOT FINISH"); process.exitCode = 1; } });

sec("1. the constants as registered (Part 5) and read (Part 4)");
guarded("section 1", () => {
    ok("a 90 x 90 frame at 1 degree a pixel, 10 ms steps (the paper's 90 degree coverage)", L.FRAME.w === 90 && L.FRAME.h === 90 && L.FRAME.degPerPx === 1 && L.FRAME.step === 0.01 && Object.isFrozen(L.FRAME));
    ok("four subunits: disks of radius 15 at 10 degrees from the centre", L.SUBUNITS.offset === 10 && L.SUBUNITS.radius === 15 && Object.isFrozen(L.SUBUNITS));
    ok("the text's stimulus values: 10 degree bars at 20 degrees/s, dark 0 on 0.5, 2 s holds, the 10 degree centre square, the disc 5 to 60 degrees at 10 degrees/s, the wide bar 60; the assumed reach 30",
        J(L.STIM) === J({ background: 0.5, dark: 0, holdS: 2, barWidth: 10, edgeSpeed: 20, centreSquare: 10, reach: 30, discFrom: 5, discTo: 60, discSpeed: 10, gratingPeriod: 20, wideBar: 60 }) && Object.isFrozen(L.STIM));
    ok("the 300 ms peak window; the eleven stimuli of Part 5", L.PEAK_WINDOW_S === 0.3 && J(L.STIMULI) === J(["S1", "S2", "S3r", "S3l", "S4", "S5", "S6", "S7", "S8", "S9", "S10"]));
});

sec("2. the stimuli's geometry (drawn, never run through the model here)");
guarded("section 2", () => {
    const darkPx = (f) => f.data.reduce((a, v) => a + (0.5 - v) / 0.5, 0), ends = (n) => { const s = L.stimulus(n); return { s, a: darkPx(s.frames[0]), b: darkPx(s.frames[s.frames.length - 1]) }; };
    const near = (x, y, tol = 1) => Math.abs(x - y) <= tol;
    const s1 = ends("S1"), s2 = ends("S2");
    ok("S1: 2 s still (200 frames), 1.25 s of motion, 2 s still; it starts as the 10 x 10 square (100 px) and ends with four 10 x 25 arms (1,100 px)",
        s1.s.frames.length === 200 + 124 + 200 && near(s1.a, 100) && near(s1.b, 1100) && s1.s.motionS === 1.25, J({ n: s1.s.frames.length, a: s1.a, b: s1.b }));
    ok("S2 is S1 in reverse (1,100 px to 100)", near(s2.a, 1100) && near(s2.b, 100));
    const s3 = ends("S3r"), s3l = ends("S3l"), s4 = ends("S4"), s5 = ends("S5");
    ok("S3r and S3l end with one arm (350 px), S4 with two (600); S5 starts with the y arms full (600) and ends with the x arms full (600)", near(s3.b, 350) && near(s3l.b, 350) && near(s4.b, 600) && near(s5.a, 600) && near(s5.b, 600), J([s3.b, s3l.b, s4.b, s5.a, s5.b]));
    const r3 = L.stimulus("S3r").frames.at(-1), r3l = L.stimulus("S3l").frames.at(-1), at = (f, x, y) => f.data[(44.5 + y - 0.5) * 90 + (44.5 + x - 0.5)];
    ok("...S3r's arm is on +x and S3l's on -x (a pixel 20 degrees right is dark in S3r and grey in S3l)", at(r3, 20, 0) === 0 && at(r3l, 20, 0) === 0.5 && at(r3l, -20, 0) === 0, J([at(r3, 20, 0), at(r3l, 20, 0), at(r3l, -20, 0)]));
    const s6 = ends("S6");
    // 90 px is 4.5 periods of 20, so the dark fraction moves between 0.44 and 0.56 with the bars' phase (first fixture claimed 0.5 +- 0.02 at the end: wrong, the grating had moved 25 degrees)
    ok("S6: 10 degree bars every 20 over the whole frame, about half of it dark at the start and at the end (0.44 to 0.56: 90 is 4.5 periods)", s6.a / 8100 >= 0.44 && s6.a / 8100 <= 0.56 && s6.b / 8100 >= 0.44 && s6.b / 8100 <= 0.56, J([s6.a, s6.b]));
    const s7 = ends("S7"), s8 = ends("S8");
    ok("S7: a disc from 5 to 60 degrees across (pi 2.5^2 to pi 30^2 px) in 2.75 s; S8 the reverse",
        near(s7.a, Math.PI * 6.25, 2) && near(s7.b, Math.PI * 900, 8) && L.stimulus("S7").motionS === 2.75 && near(s8.a, s7.b, 1) && near(s8.b, s7.a, 1), J([s7.a, s7.b, s8.a, s8.b]));
    const s9 = ends("S9"), s10 = ends("S10");
    ok("S9 ends as a 10 x 60 bar on the diagonal (600 px), S10 as 60 x 60 (3,600)", near(s9.b, 600, 6) && near(s10.b, 3600, 20), J([s9.b, s10.b]));
    const f9 = L.stimulus("S9").frames.at(-1);
    ok("...on the DIAGONAL: 20 degrees along +x+y is dark, 20 degrees along +x is grey", at(f9, 14, 14) === 0 && at(f9, 20, 0) === 0.5, J([at(f9, 14, 14), at(f9, 20, 0)]));
    let threw = null; try { L.stimulus("S12"); } catch (e) { threw = e.message; }
    ok("an unknown stimulus is refused by name", /no stimulus named "S12"/.test(threw || ""), threw);
});

sec("3. the subunit rule on hand-made motion maps");
guarded("section 3", () => {
    const M = L.masks(), n = 8100, X0 = 44.5, field = (f) => { const a = new Float64Array(n); for (let py = 0; py < 90; py++) for (let px = 0; px < 90; px++) a[py * 90 + px] = f(px - X0, py - X0); return a; };
    const zero = new Float64Array(n), ones = field(() => 1);
    ok("four disks of equal size, each centred 10 degrees out on its own axis", Object.values(M).every((a) => a.length === M["+x"].length && a.length > 600),
        J(Object.fromEntries(Object.entries(M).map(([k, a]) => [k, a.length]))));
    const t = L.cellFromMaps(ones, zero, M);
    ok("!! UNIFORM MOTION CANCELS: motion toward +x everywhere drives +x as much as it drives -x against, and the cell is 0", t.drives["+x"] === -t.drives["-x"] && t.drives["+x"] > 0 && t.R === 0, J(t.drives));
    const onlyX = new Float64Array(n); for (const i of M["+x"]) onlyX[i] = 1;
    const one = L.cellFromMaps(onlyX, zero, M), len = M["+x"].length, shared = M["+x"].filter((i) => M["-x"].includes(i)).length;
    // the registered disks OVERLAP (radius 15 at +-10: the band |x| < 5 is in both), so motion there feeds the opposite subunit too, with the opposite sign
    ok("one arm's outward motion alone: R is the summed drives squared, not zero; the opposite disk shares the |x| < 5 band and takes it with the opposite sign",
        one.drives["+x"] === len && one.drives["-x"] === -shared && shared > 0 && one.R === (len - shared) ** 2 && one.R > 0, J({ drives: one.drives, shared }));
    const radial = (s) => [field((x) => s * Math.sign(x)), field((x, y) => s * Math.sign(y))];
    const [ho, vo] = radial(1), [hi, vi] = radial(-1), out = L.cellFromMaps(ho, vo, M), inw = L.cellFromMaps(hi, vi, M);
    ok("radial OUTWARD motion drives all four positive; radial INWARD drives all four negative and the cell is 0", Object.values(out.drives).every((d) => d > 0) && out.R > 0 && Object.values(inw.drives).every((d) => d < 0) && inw.R === 0,
        J({ out: out.drives, inw: inw.drives }));
    const xOut = L.cellFromMaps(field((x) => Math.sign(x)), zero, M), xOutYIn = L.cellFromMaps(field((x) => Math.sign(x)), field((x, y) => -Math.sign(y)), M);
    ok("!! THE SUM COMES BEFORE THE RECTIFICATION: inward motion on the y axis cuts what outward motion on the x axis gives (one rectification per arm could not)", xOutYIn.R < xOut.R && xOut.R > 0, J({ xOut: xOut.R, xOutYIn: xOutYIn.R }));
    const twoArms = new Float64Array(n); for (const i of M["+x"]) twoArms[i] = 1; for (const i of M["-x"]) twoArms[i] = -1;
    ok("two arms' outward motion is MORE than the sum of each alone (the square): (2a)^2 > a^2 + a^2", L.cellFromMaps(twoArms, zero, M).R > 2 * one.R, J({ two: L.cellFromMaps(twoArms, zero, M).R, oneEach: one.R }));
});

sec("4. the peak window and the predictions, on fixtures");
guarded("section 4", () => {
    const tr = new Array(100).fill(0); for (let i = 40; i < 70; i++) tr[i] = 3; tr[99] = 100;   // the spike 30 samples past the plateau's end, so no window holds both
    ok("the peak is the largest 300 ms (30-sample) mean, so one spike of 100 counts as 100/30 against a 30-sample plateau of 3", L.peakWindow(tr) === 100 / 30 && L.peakWindow([1, 2]) === 1.5, String(L.peakWindow(tr)));
    const good = { S1: 100, S2: 1, S3r: 10, S3l: 10, S4: 40, S5: 20, S6: 2, S7: 80, S8: 3, S9: 30, S10: 10 };
    const v = L.predictions(good);
    ok("a fixture meeting every prediction is SUPPORTED, with seven predictions named P1 to P7", v.verdict === "SUPPORTED" && v.predictions.map((p) => p.id).join() === "P1,P2,P3,P4,P5,P6,P7");
    const cases = [["P1", { S2: 11 }], ["P2", { S3l: 0 }], ["P3", { S4: 19, S5: 10 }], ["P4", { S5: 40 }], ["P5", { S6: 10 }], ["P6", { S8: 8 }], ["P7", { S10: 30 }]];
    const named = cases.map(([id, ch]) => { const r = L.predictions({ ...good, ...ch }); return r.verdict === `NOT SUPPORTED (${id})` ? null : `${id}: ${r.verdict}`; }).filter(Boolean);
    ok("!! each prediction fails ALONE when its own line is crossed, and the verdict names it (S2 at 11 % of S1; a silent arm; S4 at the arms' sum minus 1 (S5 below it); S5 = S4; S6 at 10 %; S8 at 10 %; S10 = S9)", named.length === 0, named.join(" | "));
    let threw = null; try { L.predictions({ ...good, S7: NaN }); } catch (e) { threw = e.message; }
    ok("a missing or non-finite response is refused by name", /no finite response for S7/.test(threw || ""), threw);
});

sec("5. draw, respond and respondZhao on a STILL grey frame sequence (no registered stimulus)");
guarded("section 5", () => {
    const f = L.draw((x, y) => Math.abs(x) <= 0.5 && Math.abs(y) <= 0.5), grey = Array.from({ length: 60 }, () => L.draw(() => false));
    ok("draw: a 1 degree square at the centre darkens exactly the pixels it covers (1 px in all), with the frame's size", f.w === 90 && f.h === 90 && Math.abs(f.data.reduce((a, v) => a + (0.5 - v) / 0.5, 0) - 1) < 1e-9);
    const r = L.respond(grey), z = L.respondZhao(grey);
    ok("respond and respondZhao: a still grey screen gives the subunit cell 0 at every frame and Zhao's unit no active frame", r.trace.length === 60 && r.trace.every((v) => v === 0) && r.peak === 0 && z.activeFrames === 0, J({ peak: r.peak, zhao: z }));
});

sec("6. PART 7 (the oriented-arms round): the signed squared cosine, S11 and the clover, on hand-made maps and fixtures");
guarded("section 6", () => {
    ok("Part 7's stimuli are Part 5's and S11; the two tunings are component (Part 5) and cos2 (Part 7)", J(L.STIMULI7) === J([...L.STIMULI, "S11"]) && J(L.TUNINGS) === J(["component", "cos2"]) && Object.isFrozen(L.STIMULI7));
    const M = L.masks(), n = 8100, X0 = 44.5, field = (f) => { const a = new Float64Array(n); for (let py = 0; py < 90; py++) for (let px = 0; px < 90; px++) a[py * 90 + px] = f(px - X0, py - X0); return a; };
    const onlyX = (v) => { const a = new Float64Array(n); for (const i of M["+x"]) a[i] = v; return a; };
    const zero = new Float64Array(n), len = M["+x"].length, shared = M["+x"].filter((i) => M["-x"].includes(i)).length;
    const pureC = L.cellFromMaps(onlyX(1), zero, M), pureQ = L.cellFromMaps(onlyX(1), zero, M, { tuning: "cos2" });
    ok("motion ALONG the arm is read the same by both tunings (cos 0 = cos^2 0 = 1)", pureC.drives["+x"] === len && pureQ.drives["+x"] === len, J([pureC.drives, pureQ.drives]));
    const diagC = L.cellFromMaps(onlyX(1), onlyX(1), M).drives["+x"], diagQ = L.cellFromMaps(onlyX(1), onlyX(1), M, { tuning: "cos2" }).drives["+x"], mag = Math.SQRT2 * len;
    ok("!! motion at 45 DEGREES to the arm: the component keeps cos 45 = 0.71 of |m|, the signed squared cosine HALF of it", Math.abs(diagC / mag - Math.SQRT1_2) < 1e-12 && Math.abs(diagQ / mag - 0.5) < 1e-12, J({ component: diagC / mag, cos2: diagQ / mag }));
    const across = L.cellFromMaps(zero, onlyX(1), M, { tuning: "cos2" }).drives["+x"], back = L.cellFromMaps(onlyX(-1), zero, M, { tuning: "cos2" }).drives["+x"];
    ok("...motion ACROSS the arm drives it not at all, and INWARD motion along it inhibits it by the same amount (the sign kept)", across === 0 && back === -len, J({ across, back }));
    const twice = L.cellFromMaps(onlyX(2), zero, M, { tuning: "cos2" }).drives["+x"];
    ok("the drive scales with the motion's size: twice the motion along the arm, twice the drive (|m| cos^2, not cos alone)", twice === 2 * len, String(twice));
    const onlyY = (v) => { const a = new Float64Array(n); for (const i of M["+y"]) a[i] = v; return a; };
    // asymmetric on purpose (x motion 2, y motion 1): with equal components a y arm reading the wrong second component gives the same number
    const yOff = L.cellFromMaps(onlyY(2), onlyY(1), M, { tuning: "cos2" }).drives["+y"], yLen = M["+y"].length;
    ok("...and the y arms read their own component against the FULL vector: motion (2, 1) on the +y disk drives it by 1 x 1 / sqrt 5 a pixel", Math.abs(yOff / yLen - 1 / Math.sqrt(5)) < 1e-12, String(yOff / yLen));
    const t = L.cellFromMaps(field(() => 1), zero, M, { tuning: "cos2" });
    ok("uniform motion still cancels under cos2 (+x and -x arms equal and opposite) and the cell is 0", t.R === 0 && t.drives["+x"] === -t.drives["-x"], J(t.drives));
    let bad = null; try { L.cellFromMaps(zero, zero, M, { tuning: "cos3" }); } catch (e) { bad = e.message; }
    ok("an unknown tuning is refused by name", /a tuning is component or cos2, got "cos3"/.test(bad || ""), bad);
    // respond carries the tuning through: a small dark square moving diagonally across the +x disk (no registered stimulus), read by both tunings, gives two different peaks
    const sq = Array.from({ length: 120 }, (_, k) => L.draw((x, y) => Math.abs(x - 2 - 0.1 * k) <= 3 && Math.abs(y - 0.1 * k) <= 3));
    const pc = L.respond(sq, M).peak, pq = L.respond(sq, M, { tuning: "cos2" }).peak;
    ok("respond passes the tuning to the cell: a diagonally moving square gives different peaks under the two tunings, both above 0", pc > 0 && pq > 0 && pc !== pq, J({ component: pc, cos2: pq }));
    const s11 = L.stimulus("S11"), end = s11.frames.at(-1), at = (f, x, y) => f.data[(44.5 + y - 0.5) * 90 + (44.5 + x - 0.5)], darkPx = (f) => f.data.reduce((a, v) => a + (0.5 - v) / 0.5, 0);
    const s10end = L.stimulus("S10").frames.at(-1);
    ok("S11: the 60 degree bar along +x, from a half-length of 5 to 30 (600 px to 3,600), axis-aligned: a corner pixel at (28, 28) is dark in S11 and grey in S10 (S10 is the same bar on the diagonal)",
        Math.abs(darkPx(s11.frames[0]) - 600) <= 2 && Math.abs(darkPx(end) - 3600) <= 4 && at(end, 28, 28) === 0 && at(s10end, 28, 28) === 0.5 && s11.motionS === 1.25, J([darkPx(s11.frames[0]), darkPx(end)]));
    const good = { S1: 100, S2: 1, S3r: 10, S3l: 10, S4: 40, S5: 20, S6: 2, S7: 80, S8: 3, S9: 30, S10: 10, S11: 20 };
    ok("predictions7: P1-P7 as Part 5's and P8 the clover; SUPPORTED on a fixture meeting all eight", L.predictions7(good).verdict === "SUPPORTED" && L.predictions7(good).predictions.map((p) => p.id).join() === "P1,P2,P3,P4,P5,P6,P7,P8");
    ok("...P8 fails alone when the cardinal bar is not above the diagonal one; P7 still counts", L.predictions7({ ...good, S11: 10 }).verdict === "NOT SUPPORTED (P8)" && L.predictions7({ ...good, S10: 35, S11: 40 }).verdict === "NOT SUPPORTED (P7)");
    let miss = null; try { L.predictions7({ ...good, S11: undefined }); } catch (e) { miss = e.message; }
    ok("...and a missing S11 is refused by name", /no finite response for S11/.test(miss || ""), miss);
});

sec("7. PART 9 (the wide-suppression round): the surround, on hand-made maps");
guarded("section 7", () => {
    ok("the surround as registered: the 30 degree field (the paper's 60 degree diameter), weight 1", L.SURROUND.field === 30 && L.SURROUND.weight === 1 && Object.isFrozen(L.SURROUND));
    const M = L.masks(), sur = L.surroundMask(M), n = 8100, X0 = 44.5, inDisk = new Set([...M["+x"], ...M["-x"], ...M["+y"], ...M["-y"]]);
    const rOf = (i) => Math.hypot((i % 90) - X0, Math.floor(i / 90) - X0);
    ok("the surround is every pixel within 30 degrees of the centre and in no disk: none of it in a disk, all of it inside 30, and with the disks it covers the field", sur.idx.length > 0 && sur.idx.every((i) => !inDisk.has(i) && rOf(i) <= 30)
        && (() => { let field = 0; for (let i = 0; i < n; i++) if (rOf(i) <= 30) field++; return field === sur.idx.length + [...inDisk].filter((i) => rOf(i) <= 30).length; })(), `${sur.idx.length} px`);
    const at = (x, y) => Math.round(y + X0) * 90 + Math.round(x + X0), set = new Set(sur.idx);
    ok("...a pixel 28 degrees out on the diagonal is surround; one 20 degrees out on +x is a disk's, and one 40 degrees out is neither", set.has(at(20, 20)) && !set.has(at(20, 0)) && !set.has(at(40, 0)), J([set.has(at(20, 20)), set.has(at(20, 0)), set.has(at(40, 0))]));
    const onlyX = new Float64Array(n); for (const i of M["+x"]) onlyX[i] = 1;
    const zero = new Float64Array(n), plain = L.cellFromMaps(onlyX, zero, M, { tuning: "cos2", surround: sur });
    ok("motion only inside a disk meets no surround: E = 0 and R as without one", plain.E === 0 && plain.R === L.cellFromMaps(onlyX, zero, M, { tuning: "cos2" }).R);
    const out = new Float64Array(n); for (const i of sur.idx) out[i] = 0.001; for (const i of M["+x"]) out[i] = 1;
    const withS = L.cellFromMaps(out, zero, M, { tuning: "cos2", surround: sur }), sumD = Object.values(withS.drives).reduce((a, b) => a + b, 0);
    ok("!! THE SURROUND SUBTRACTS before the square: E is the surround's |m| summed, and R = (the drives' sum - E)^2", Math.abs(withS.E - 0.001 * sur.idx.length) < 1e-9 && Math.abs(withS.R - (sumD - withS.E) ** 2) < 1e-6, J({ E: withS.E, R: withS.R }));
    const ydir = new Float64Array(n); for (const i of sur.idx) ydir[i] = 3; const e2 = L.cellFromMaps(zero, ydir, M, { tuning: "cos2", surround: sur }).E, e3 = L.cellFromMaps(ydir, ydir, M, { tuning: "cos2", surround: sur }).E;
    ok("...of ANY direction: motion along y counts as along x, and (3, 3) as its length 3 sqrt 2", Math.abs(e2 - 3 * sur.idx.length) < 1e-9 && Math.abs(e3 - 3 * Math.SQRT2 * sur.idx.length) < 1e-9, J([e2, e3]));
    const flood = new Float64Array(n); for (const i of sur.idx) flood[i] = 10; for (const i of M["+x"]) flood[i] = 1;
    ok("...and enough surround motion silences the cell (rectified at 0)", L.cellFromMaps(flood, zero, M, { tuning: "cos2", surround: sur }).R === 0);
    // two small squares (no registered stimulus): one moving out along +x through the +x disk (drive), one moving out along the diagonal through the surround (suppression). The first fixture had only the second,
    //   which drives no disk, so the cell read 0 with or without the surround and the row said nothing.
    const sq = Array.from({ length: 120 }, (_, k) => L.draw((x, y) => (Math.abs(x - 8 - 0.1 * k) <= 3 && Math.abs(y) <= 3) || (Math.abs(x - 18 - 0.1 * k) <= 3 && Math.abs(y - 18 - 0.1 * k) <= 3)));
    const r0 = L.respond(sq, M, { tuning: "cos2" }), r1 = L.respond(sq, M, { tuning: "cos2", surround: sur });
    ok("respond carries the surround through: with a square driving the +x disk and another moving through the surround, the surround's energy is read and the peak is lower with it than without", r1.eTrace.some((e) => e > 0) && r0.peak > 0 && r1.peak < r0.peak && r0.eTrace.every((e) => e === 0), J({ without: r0.peak, with: r1.peak }));
});

sec("8. the reach override (fly-lplc2-geometry-sensitivity, a reported check)");
guarded("section 8", () => {
    const darkPx = (f) => f.data.reduce((a, v) => a + (0.5 - v) / 0.5, 0);
    const d = (r) => darkPx(L.stimulus("S1", { reach: r }).frames.at(-1));
    ok("S1 ends with four 10 degree arms reaching 20, 30 (the default) or 40 degrees: 100 + 4 x 10 x (reach - 5) px; the default is unchanged", Math.abs(d(20) - 700) <= 1 && Math.abs(d(30) - 1100) <= 1 && Math.abs(d(40) - 1500) <= 1
        && Math.abs(darkPx(L.stimulus("S1").frames.at(-1)) - 1100) <= 1 && L.stimulus("S1", { reach: 40 }).motionS === 1.75, J([d(20), d(30), d(40)]));
    let bad = null; try { L.stimulus("S1", { reach: 50 }); } catch (e) { bad = e.message; }
    ok("a reach past the frame is refused by name", /a reach is above 5 and at most 44 degrees/.test(bad || ""), bad);
});

sec("9. PART 15 (the surround-balance range round): the whole-field inhibition, its calibration and the range's reading, on hand-made maps and fixtures");
guarded("section 9", () => {
    ok("the balance as registered: the 30 degree field, r = 0, 1/16 and 2/3 (Zhou's three trained models), set on S7", L.BALANCE.field === 30 && J(L.BALANCE.ratios) === J([0, 1 / 16, 2 / 3]) && L.BALANCE.calibration === "S7"
        && Object.isFrozen(L.BALANCE) && Object.isFrozen(L.BALANCE.ratios));
    const M = L.masks(), whole = L.fieldMask(), ring = L.surroundMask(M), n = 8100, X0 = 44.5, inDisk = new Set([...M["+x"], ...M["-x"], ...M["+y"], ...M["-y"]]);
    const rOf = (i) => Math.hypot((i % 90) - X0, Math.floor(i / 90) - X0), set = new Set(whole.idx);
    let field = 0; for (let i = 0; i < n; i++) if (rOf(i) <= 30) field++;
    ok("!! THE WHOLE FIELD: every pixel within 30 degrees, the disks INCLUDED -- Part 9's surround and the disks' pixels inside 30, and nothing else", whole.idx.length === field && whole.idx.every((i) => rOf(i) <= 30)
        && ring.idx.every((i) => set.has(i)) && [...inDisk].filter((i) => rOf(i) <= 30).every((i) => set.has(i)) && whole.weight === 0, `${whole.idx.length} px (ring ${ring.idx.length})`);
    const onlyX = new Float64Array(n); for (const i of M["+x"]) onlyX[i] = 1;
    const zero = new Float64Array(n), w = 0.25, cw = L.cellFromMaps(onlyX, zero, M, { tuning: "cos2", surround: { idx: whole.idx, weight: w } }), cr = L.cellFromMaps(onlyX, zero, M, { tuning: "cos2", surround: ring });
    const inField = M["+x"].filter((i) => rOf(i) <= 30).length;
    ok("!! MOTION INSIDE A DISK IS INHIBITED by the whole field (it is not by Part 9's ring): E counts the disk's own pixels, D is the drives' sum, R = (D - w E)^2", Math.abs(cw.E - inField) < 1e-9 && cr.E === 0
        && Math.abs(cw.D - Object.values(cw.drives).reduce((x, y) => x + y, 0)) < 1e-9 && cw.D > 0 && cw.D === cr.D && Math.abs(cw.R - (cw.D - w * cw.E) ** 2) < 1e-6, J({ E: cw.E, D: cw.D, R: cw.R }));
    ok("weightFor: w = r x the excitation's peak (rectified) / the energy's peak, each at its own time; r = 0 gives 0", L.weightFor([0, -9, 4, 2], [1, 8, 3, 0], 0.5) === 0.25 && L.weightFor([3], [6], 0) === 0
        && L.weightFor([-1, 2], [4, 1], 2 / 3) === (2 / 3) * 2 / 4, J([L.weightFor([0, -9, 4, 2], [1, 8, 3, 0], 0.5), L.weightFor([-1, 2], [4, 1], 2 / 3)]));
    const thrown = (f) => { try { f(); return false; } catch { return true; } };
    ok("...and refuses a negative or non-finite r, and a calibration with no excitation or no energy", thrown(() => L.weightFor([1], [1], -0.1)) && thrown(() => L.weightFor([1], [1], NaN)) && thrown(() => L.weightFor([0, -1], [1], 0.5)) && thrown(() => L.weightFor([1], [0], 0.5)));
    const still = Array.from({ length: 40 }, () => L.draw(() => false)), rs = L.respond(still, M, { tuning: "cos2", surround: whole });
    const sq = Array.from({ length: 60 }, (_, k) => L.draw((x, y) => Math.abs(x - 8 - 0.1 * k) <= 3 && Math.abs(y) <= 3)), a = L.respond(sq, M, { tuning: "cos2" }), b = L.respond(sq, M, { tuning: "cos2", surround: { idx: whole.idx, weight: 0.5 } });
    ok("respond returns the drives' sum each frame (dTrace): 0 on still frames; the same with or without the inhibition; and the inhibited peak is lower", rs.dTrace.length === 40 && rs.dTrace.every((d) => d === 0)
        && a.dTrace.length === 60 && a.dTrace.every((d, i) => d === b.dTrace[i]) && a.dTrace.some((d) => d > 0) && b.peak < a.peak && b.eTrace.some((e) => e > 0), J({ a: a.peak, b: b.peak }));
    const base = { S1: 100, S2: 0, S3r: 6, S3l: 6, S4: 25, S5: 15, S6: 0, S7: 300, S8: 0, S9: 29, S10: 255, S11: 221 }, fix = (f) => ({ ...base, ...f });
    const v = L.predictions15({ 0: fix({}), [1 / 16]: fix({}), [2 / 3]: fix({ S10: 20, S11: 25 }) }), none = L.predictions15({ 0: fix({}), [1 / 16]: fix({}), [2 / 3]: fix({ S10: 20, S11: 10 }) });   // P7 holds at 2/3 but the clover does not
    const at = (x, id) => x.across.find((a) => a.id === id).reading;
    ok("!! predictions15: each r by Part 7's verdict; a prediction HOLDS ACROSS / FAILS ACROSS / DEPENDS ON THE STRENGTH naming its r; the bottom line names the r it is SUPPORTED at, or NOWHERE",
        v.bottom === "WHOLE-FIELD INHIBITION IN ZHOU'S RANGE: SUPPORTED AT r = 2/3" && at(v, "P1") === "HOLDS ACROSS THE RANGE" && at(v, "P7") === "DEPENDS ON THE STRENGTH (holds at r = 2/3)"
        && none.bottom === "WHOLE-FIELD INHIBITION IN ZHOU'S RANGE: SUPPORTED NOWHERE IN THE RANGE" && at(none, "P8") === "FAILS ACROSS THE RANGE" && at(none, "P7") === "DEPENDS ON THE STRENGTH (holds at r = 2/3)" && v.per.length === 3 && v.per[0].verdict === "NOT SUPPORTED (P7, P8)",
        [v.bottom, none.bottom].join(" / "));
    ok("...and refuses a range with an r missing", thrown(() => L.predictions15({ 0: fix({}), [2 / 3]: fix({}) })));
});

sec("10. the round 15 command: the dry run says what it would write; a second --write is refused; --read before the file exists is refused");
{
    const { spawnSync } = await import("node:child_process"), fs = await import("node:fs"), path = await import("node:path"), { fileURLToPath } = await import("node:url");
    const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), cmd = path.join(ENG, "tools", "ship", "takeLplc2Subunits.mjs"), run = (...a) => spawnSync(process.execPath, [cmd, ...a], { encoding: "utf8" });
    const dry = run("--round", "15"), bad = run("--round", "14"), exists = fs.existsSync(path.join(ENG, "brain", "lplc2BalanceRun.json"));
    const second = exists ? run("--round", "15", "--write") : run("--round", "15", "--read");
    ok("the dry run names brain/lplc2BalanceRun.json and runs nothing; --round 14 is refused", dry.status === 0 && /lplc2BalanceRun\.json/.test(dry.stdout) && bad.status === 2, J([dry.status, bad.status]));
    const ex17 = fs.existsSync(path.join(ENG, "brain", "lplc2IsotropyRun.json")), dry17 = run("--round", "17"), again17 = ex17 ? run("--round", "17", "--write") : run("--round", "17", "--read");
    ok("round 17 (the isotropy check): the dry run names brain/lplc2IsotropyRun.json; " + (ex17 ? "the file exists, so a second --write is REFUSED" : "no file yet, so --read is refused"), dry17.status === 0 && /lplc2IsotropyRun\.json/.test(dry17.stdout)
        && again17.status === 2 && (ex17 ? /REFUSED/.test(again17.stderr) : /does not exist/.test(again17.stderr)), J([dry17.status, again17.status]));
    const ex32 = fs.existsSync(path.join(ENG, "brain", "lplc2StraightEdgeSlow.json")), dry32 = run("--round", "32"), again32 = ex32 ? run("--round", "32", "--write") : run("--round", "32", "--read");
    ok("round 32 (the speed check): the dry run names brain/lplc2StraightEdgeSlow.json; " + (ex32 ? "the file exists, so a second --write is REFUSED" : "no file yet, so --read is refused"), dry32.status === 0 && /lplc2StraightEdgeSlow\.json/.test(dry32.stdout)
        && again32.status === 2 && (ex32 ? /REFUSED/.test(again32.stderr) : /does not exist/.test(again32.stderr)), J([dry32.status, again32.status]));
    const ex40 = fs.existsSync(path.join(ENG, "brain", "lplc2CentreTangentialRun.json")), dry40 = run("--round", "40"), again40 = ex40 ? run("--round", "40", "--write") : run("--round", "40", "--read");
    ok("round 40 (the tangential term on the centre pairing): the dry run names brain/lplc2CentreTangentialRun.json; " + (ex40 ? "the file exists, so a second --write is REFUSED" : "no file yet, so --read is refused"), dry40.status === 0 && /lplc2CentreTangentialRun\.json/.test(dry40.stdout)
        && again40.status === 2 && (ex40 ? /REFUSED/.test(again40.stderr) : /does not exist/.test(again40.stderr)), J([dry40.status, again40.status]));
    const ex38 = fs.existsSync(path.join(ENG, "brain", "lplc2PairingCheck.json")), dry38 = run("--round", "38"), again38 = ex38 ? run("--round", "38", "--write") : run("--round", "38", "--read");
    ok("round 38 (the pairing check): the dry run names brain/lplc2PairingCheck.json; " + (ex38 ? "the file exists, so a second --write is REFUSED" : "no file yet, so --read is refused"), dry38.status === 0 && /lplc2PairingCheck\.json/.test(dry38.stdout)
        && again38.status === 2 && (ex38 ? /REFUSED/.test(again38.stderr) : /does not exist/.test(again38.stderr)), J([dry38.status, again38.status]));
    const ex36 = fs.existsSync(path.join(ENG, "brain", "lplc2DiamondCheck.json")), dry36 = run("--round", "36"), again36 = ex36 ? run("--round", "36", "--write") : run("--round", "36", "--read");
    ok("round 36 (the diamond check): the dry run names brain/lplc2DiamondCheck.json; " + (ex36 ? "the file exists, so a second --write is REFUSED" : "no file yet, so --read is refused"), dry36.status === 0 && /lplc2DiamondCheck\.json/.test(dry36.stdout)
        && again36.status === 2 && (ex36 ? /REFUSED/.test(again36.stderr) : /does not exist/.test(again36.stderr)), J([dry36.status, again36.status]));
    const ex34 = fs.existsSync(path.join(ENG, "brain", "lplc2ZoneCheck.json")), dry34 = run("--round", "34"), again34 = ex34 ? run("--round", "34", "--write") : run("--round", "34", "--read");
    ok("round 34 (the zone check): the dry run names brain/lplc2ZoneCheck.json; " + (ex34 ? "the file exists, so a second --write is REFUSED" : "no file yet, so --read is refused"), dry34.status === 0 && /lplc2ZoneCheck\.json/.test(dry34.stdout)
        && again34.status === 2 && (ex34 ? /REFUSED/.test(again34.stderr) : /does not exist/.test(again34.stderr)), J([dry34.status, again34.status]));
    const ex30 = fs.existsSync(path.join(ENG, "brain", "lplc2RadiusProfile.json")), dry30 = run("--round", "30"), again30 = ex30 ? run("--round", "30", "--write") : run("--round", "30", "--read");
    ok("round 30 (the radius check): the dry run names brain/lplc2RadiusProfile.json; " + (ex30 ? "the file exists, so a second --write is REFUSED" : "no file yet, so --read is refused"), dry30.status === 0 && /lplc2RadiusProfile\.json/.test(dry30.stdout)
        && again30.status === 2 && (ex30 ? /REFUSED/.test(again30.stderr) : /does not exist/.test(again30.stderr)), J([dry30.status, again30.status]));
    const ex28 = fs.existsSync(path.join(ENG, "brain", "lplc2StraightEdge.json")), dry28 = run("--round", "28"), again28 = ex28 ? run("--round", "28", "--write") : run("--round", "28", "--read");
    ok("round 28 (the straight-edge check): the dry run names brain/lplc2StraightEdge.json; " + (ex28 ? "the file exists, so a second --write is REFUSED" : "no file yet, so --read is refused"), dry28.status === 0 && /lplc2StraightEdge\.json/.test(dry28.stdout)
        && again28.status === 2 && (ex28 ? /REFUSED/.test(again28.stderr) : /does not exist/.test(again28.stderr)), J([dry28.status, again28.status]));
    const ex26 = fs.existsSync(path.join(ENG, "brain", "lplc2TangentialProfile.json")), dry26 = run("--round", "26"), again26 = ex26 ? run("--round", "26", "--write") : run("--round", "26", "--read");
    ok("round 26 (the detector check): the dry run names brain/lplc2TangentialProfile.json; " + (ex26 ? "the file exists, so a second --write is REFUSED" : "no file yet, so --read is refused"), dry26.status === 0 && /lplc2TangentialProfile\.json/.test(dry26.stdout)
        && again26.status === 2 && (ex26 ? /REFUSED/.test(again26.stderr) : /does not exist/.test(again26.stderr)), J([dry26.status, again26.status]));
    const ex24 = fs.existsSync(path.join(ENG, "brain", "lplc2TangentialRun.json")), dry24 = run("--round", "24"), again24 = ex24 ? run("--round", "24", "--write") : run("--round", "24", "--read");
    ok("round 24 (the tangential periphery): the dry run names brain/lplc2TangentialRun.json; " + (ex24 ? "the file exists, so a second --write is REFUSED" : "no file yet, so --read is refused"), dry24.status === 0 && /lplc2TangentialRun\.json/.test(dry24.stdout)
        && again24.status === 2 && (ex24 ? /REFUSED/.test(again24.stderr) : /does not exist/.test(again24.stderr)), J([dry24.status, again24.status]));
    const ex22 = fs.existsSync(path.join(ENG, "brain", "lplc2OffAxisRun.json")), dry22 = run("--round", "22"), again22 = ex22 ? run("--round", "22", "--write") : run("--round", "22", "--read");
    ok("round 22 (the off-axis periphery): the dry run names brain/lplc2OffAxisRun.json; " + (ex22 ? "the file exists, so a second --write is REFUSED" : "no file yet, so --read is refused"), dry22.status === 0 && /lplc2OffAxisRun\.json/.test(dry22.stdout)
        && again22.status === 2 && (ex22 ? /REFUSED/.test(again22.stderr) : /does not exist/.test(again22.stderr)), J([dry22.status, again22.status]));
    const ex19 = fs.existsSync(path.join(ENG, "brain", "lplc2OpposingRun.json")), dry19 = run("--round", "19"), again19 = ex19 ? run("--round", "19", "--write") : run("--round", "19", "--read");
    ok("round 19 (the radially opposing inhibition): the dry run names brain/lplc2OpposingRun.json; " + (ex19 ? "the file exists, so a second --write is REFUSED" : "no file yet, so --read is refused"), dry19.status === 0 && /lplc2OpposingRun\.json/.test(dry19.stdout)
        && again19.status === 2 && (ex19 ? /REFUSED/.test(again19.stderr) : /does not exist/.test(again19.stderr)), J([dry19.status, again19.status]));
    ok(exists ? "the run file exists: a second --write is REFUSED (the round is run once)" : "no run file yet: --read is refused", second.status === 2 && (exists ? /REFUSED/.test(second.stderr) : /does not exist/.test(second.stderr)), J([second.status, second.stderr.trim().slice(0, 120)]));
}

sec("11. PART 17 (the layer 1 isotropy check): its stimuli drawn and its scoring on hand-made maps -- the check itself is NOT run here");
guarded("section 11", () => {
    const I = L.ISOTROPY;
    ok("the check as written first: 20 degrees/s, eight directions 45 apart, the edge from -25 to +25 scored within 15, a 6 degree square over +-20, phases 0 to 0.75 by 0.25", I.speed === 20 && J(I.directions) === J([0, 45, 90, 135, 180, 225, 270, 315])
        && I.edgeFrom === -25 && I.edgeTo === 25 && I.scoreWithin === 15 && I.square === 6 && I.squareRun === 20 && J(I.phases) === J([0, 0.25, 0.5, 0.75]) && Object.isFrozen(I) && Object.isFrozen(I.directions) && Object.isFrozen(I.phases));
    const darkPx = (f) => f.data.reduce((a, v) => a + (0.5 - v) / 0.5, 0), atD = (st, s) => st.frames[st.d.findIndex((x) => x !== null && Math.abs(x - s) < 1e-9)];
    const e0 = L.isoStimulus("edge", 0), e90 = L.isoStimulus("edge", 90), e45 = L.isoStimulus("edge", 45), e180 = L.isoStimulus("edge", 180), eP = L.isoStimulus("edge", 0, 0.5);
    ok("the edge: a 2 s hold, then 2.5 s at 20 degrees/s from -25 to +25 (d per frame); at d = 0 it darkens HALF the frame in every direction, and a phase of 0.5 px moves it half a pixel",
        e0.frames.length === 450 && e0.d.slice(0, 200).every((x) => x === null) && Math.abs(e0.d[200] + 24.8) < 1e-9 && e0.d.at(-1) === 25
        && [e0, e90, e45, e180].every((st) => Math.abs(darkPx(atD(st, 0)) - 4050) < 1) && Math.abs(darkPx(atD(eP, 0)) - darkPx(atD(e0, 0)) - 45) < 1,
        J([e0, e90, e45, e180, eP].map((st) => Math.round(darkPx(atD(st, 0))))));
    ok("...and it darkens BEHIND the edge: at d = -10 moving +x the dark part is x <= -10 (left), moving -x it is x >= 10 (right)", (() => { const a = atD(e0, -10), b = atD(e180, -10); return a.data[45 * 90 + 10] < 0.25 && a.data[45 * 90 + 80] === 0.5 && b.data[45 * 90 + 80] < 0.25 && b.data[45 * 90 + 10] === 0.5; })());
    const q45 = L.isoStimulus("square", 45), q0 = L.isoStimulus("square", 0), cOf = (f) => { let sx = 0, sy = 0, m = 0; for (let i = 0; i < f.data.length; i++) { const k = (0.5 - f.data[i]) / 0.5; if (k > 0) { sx += k * (i % 90); sy += k * Math.floor(i / 90); m += k; } } return [sx / m - 44.5, sy / m - 44.5, m]; };
    const c0 = cOf(atD(q45, 0)), c1 = cOf(q45.frames.at(-1)), c2 = cOf(q0.frames.at(-1));
    ok("the square: 6 x 6 (36 px dark), through the centre at s = 0, ending 20 degrees out along its direction (at 45: (14.1, 14.1); at 0: (20, 0))", Math.abs(c0[2] - 36) < 0.5 && Math.hypot(c0[0], c0[1]) < 0.6
        && Math.abs(c1[0] - 14.14) < 0.6 && Math.abs(c1[1] - 14.14) < 0.6 && Math.abs(c2[0] - 20) < 0.6 && Math.abs(c2[1]) < 0.6 && q45.frames.length === 400, J([c0, c1, c2].map((c) => c.map((x) => +x.toFixed(2)))));
    const field = L.fieldMask().idx, n = 8100, ones = new Float64Array(n).fill(1), zero = new Float64Array(n), three = new Float64Array(n).fill(3), four = new Float64Array(n).fill(4);
    const f10 = L.isoFrame("edge", 10, ones, zero), fq = L.isoFrame("square", 18, three, four), chord = 2 * Math.sqrt(800);
    ok("!! isoFrame: the field's hypot(dh, dv) per degree of the edge's chord 2 sqrt(30^2 - d^2) (|dh| and |dv| likewise); the square's unnormalized; an edge past 15 degrees and the hold not scored",
        Math.abs(f10.e - field.length / chord) < 1e-9 && Math.abs(f10.h - field.length / chord) < 1e-9 && f10.v === 0 && Math.abs(fq.e - 5 * field.length) < 1e-9 && Math.abs(fq.h - 3 * field.length) < 1e-9 && Math.abs(fq.v - 4 * field.length) < 1e-9
        && L.isoFrame("edge", 15.5, ones, zero) === null && L.isoFrame("edge", -15.5, ones, zero) === null && L.isoFrame("edge", 15, ones, zero) !== null && L.isoFrame("square", null, ones, zero) === null && L.isoFrame("square", 20, ones, zero) !== null,
        J({ e: f10.e, sq: fq.e }));
    const by = { 0: 1, 90: 1, 180: 1, 270: 1, 45: 1.2, 135: 1.2, 225: 1.2, 315: 1.2 };
    ok("isoRatio: the four diagonals' mean over the four cardinals' (1.2 on a fixture; 1 when equal); a missing direction refused", Math.abs(L.isoRatio(by) - 1.2) < 1e-12 && L.isoRatio({ ...by, 45: 1, 135: 1, 225: 1, 315: 1 }) === 1
        && Math.abs(L.isoRatio({ ...by, 0: 2, 90: 0 }) - 1.2) < 1e-12 && (() => { try { L.isoRatio({ 0: 1 }); return false; } catch { return true; } })());
    let bad = null; try { L.isoStimulus("disc", 0); } catch (e) { bad = e.message; }
    ok("an unknown kind is refused by name", /kind is edge or square/.test(bad || ""), bad);
});

sec("12. PART 19 (the radially opposing inhibition round): the territories, the inhibition on hand-made maps, and the verdict's P8 credit, on fixtures");
guarded("section 12", () => {
    ok("the inhibition as registered: the 30 degree field, weight 1 (Part 5's one weight), 1/16 and 2/3 reported, P8 credited past 1.2544 (Part 18's 1.12 squared)", L.LPI.field === 30 && L.LPI.weight === 1
        && J(L.LPI.reported) === J([1 / 16, 2 / 3]) && L.LPI.creditFactor === 1.2544 && Object.isFrozen(L.LPI) && Object.isFrozen(L.LPI.reported));
    const M = L.masks(), T = L.lpiTerritories(M), X0 = 44.5, xy = (i) => [(i % 90) - X0, Math.floor(i / 90) - X0], at = (x, y) => Math.round(y + X0) * 90 + Math.round(x + X0);
    const side = { "+x": ([x]) => x > 0, "-x": ([x]) => x < 0, "+y": ([, y]) => y > 0, "-y": ([, y]) => y < 0 };
    const exact = Object.keys(side).every((a) => { const own = new Set(M[a]); let want = 0; for (let i = 0; i < 8100; i++) { const p = xy(i); if (Math.hypot(...p) <= 30 && side[a](p) && !own.has(i)) want++; }
        return T[a].length === want && T[a].every((i) => side[a](xy(i)) && Math.hypot(...xy(i)) <= 30 && !own.has(i)); });
    const tp = new Set(T["+x"]), ty = new Set(T["+y"]);
    ok("!! THE TERRITORIES: each arm's half of the 30 degree field (x > 0 for +x, ...), its own disk left out -- (27, 0) is +x's, (20, 0) is not (its disk), but (20, 5) is +y's (outside +y's disk); +x's and -x's never meet",
        exact && tp.has(at(27, 0)) && !tp.has(at(20, 0)) && ty.has(at(20, 5)) && T["+x"].every((i) => !new Set(T["-x"]).has(i)), J(Object.fromEntries(Object.entries(T).map(([a, v]) => [a, v.length]))));
    const n = 8100, zero = new Float64Array(n), drive = new Float64Array(n); for (const i of M["+x"]) drive[i] = 1;
    const base = L.cellFromMaps(drive, zero, M, { tuning: "cos2" }), lpi = { weight: 0.5, territories: T }, P = at(27, 0);
    const inward = Float64Array.from(drive); inward[P] = -4; const cin = L.cellFromMaps(inward, zero, M, { tuning: "cos2", lpi });
    const outward = Float64Array.from(drive); outward[P] = 4; const cout = L.cellFromMaps(outward, zero, M, { tuning: "cos2", lpi });
    ok("!! INWARD MOTION IN AN ARM'S TERRITORY INHIBITS IT: motion toward -x at (27, 0) costs the +x arm w x |m| (R = (D - 2)^2 at w 0.5, |m| 4), and the drives are untouched; the same motion OUTWARD costs nothing",
        cin.inhib["+x"] === 2 && cin.inhib["-x"] === 0 && cin.D === base.D && Math.abs(cin.R - (base.D - 2) ** 2) < 1e-6 && cout.inhib["+x"] === 0 && cout.R === base.R, J({ D: base.D, inhib: cin.inhib, R: cin.R }));
    const dg = Float64Array.from(drive), dgv = new Float64Array(n), Q = at(27, -5); dg[Q] = -1; dgv[Q] = -1; const cd = L.cellFromMaps(dg, dgv, M, { tuning: "cos2", lpi });
    ok("...read through the arm's signed cos^2: motion (-1, -1) at (27, -5) (inward for +x, OUTWARD for -y, whose territory it is also in) costs +x w x sqrt2 x 1/2 and -y nothing",
        Math.abs(cd.inhib["+x"] - 0.5 * Math.SQRT1_2) < 1e-12 && cd.inhib["-y"] === 0 && cd.inhib["+y"] === 0 && cd.inhib["-x"] === 0, J(cd.inhib));
    const up = new Float64Array(n), R = at(0, 27); up[R] = 2; const cu = L.cellFromMaps(zero, up, M, { tuning: "cos2", lpi }), cdn = L.cellFromMaps(zero, Float64Array.from(up, (v) => -v), M, { tuning: "cos2", lpi });
    ok("...and on the y axes the same: motion toward +y at (0, 27) is outward for +y (nothing); toward -y it costs +y w x 2", cu.inhib["+y"] === 0 && cdn.inhib["+y"] === 1 && Object.values(cu.inhib).every((v) => v === 0), J([cu.inhib, cdn.inhib]));
    const sq = Array.from({ length: 80 }, (_, k) => L.draw((x, y) => (Math.abs(x - 8 - 0.1 * k) <= 3 && Math.abs(y) <= 3) || (Math.abs(x - 28 + 0.1 * k) <= 1.5 && Math.abs(y - 12) <= 1.5)));
    const r0 = L.respond(sq, M, { tuning: "cos2" }), r1 = L.respond(sq, M, { tuning: "cos2", lpi: { weight: 1, territories: T } });
    ok("respond carries it: a square driving the +x disk and another moving inward through +x's territory -- the inhibition is read (iTrace) and the peak is lower; without it iTrace is all 0",
        r1.iTrace.some((v) => v > 0) && r0.iTrace.every((v) => v === 0) && r1.peak < r0.peak && r0.peak > 0 && r1.dTrace.every((d, i) => d === r0.dTrace[i]), J({ r0: r0.peak, r1: r1.peak }));
    const good = { S1: 100, S2: 0, S3r: 6, S3l: 6, S4: 25, S5: 15, S6: 0, S7: 300, S8: 0, S9: 29, S10: 20 }, v = (S11, f = {}) => L.predictions19({ ...good, ...f, S11 });
    ok("!! predictions19: P8 counts only past the credit (S11 > 1.2544 S10): 30 against 20 SUPPORTED and CREDITED; 24 against 20 holds, NOT CREDITED; 10 fails; P7's failure named with P8's",
        v(30).verdict === "SUPPORTED" && v(30).p8 === "P8 HOLDS, CREDITED" && v(24).verdict === "NOT SUPPORTED (P8 (not credited))" && v(24).p8 === "P8 HOLDS, NOT CREDITED" && v(25.088).p8 === "P8 HOLDS, NOT CREDITED"
        && v(10).verdict === "NOT SUPPORTED (P8)" && v(10).p8 === "P8 FAILS" && v(400, { S10: 255 }).verdict === "NOT SUPPORTED (P7)" && v(300, { S10: 255 }).verdict === "NOT SUPPORTED (P7, P8 (not credited))" && v(200, { S10: 255 }).verdict === "NOT SUPPORTED (P7, P8)",
        [v(30).verdict, v(24).verdict, v(10).verdict, v(400, { S10: 255 }).verdict].join(" / "));
});

sec("13. PART 22 (the off-axis periphery round): the off-axis term on hand-made maps (no registered stimulus)");
guarded("section 13", () => {
    ok("the off-axis term as registered: weight 1 (Part 5's one weight), 1/16 and 2/3 reported, Part 19's weight 1 kept", L.OFF_AXIS.weight === 1 && J(L.OFF_AXIS.reported) === J([1 / 16, 2 / 3]) && L.OFF_AXIS.lpiWeight === 1 && Object.isFrozen(L.OFF_AXIS) && Object.isFrozen(L.OFF_AXIS.reported));
    const M = L.masks(), T = L.lpiTerritories(M), at = (x, y) => Math.round(y + 44.5) * 90 + Math.round(x + 44.5), n = 8100, zero = new Float64Array(n), P = at(27, -5);
    const tx = new Set(T["+x"]), ty = new Set(T["-y"]), off = { weight: 0.5, territories: T }, lpi = { weight: 1, territories: T };
    const drive = new Float64Array(n); for (const i of M["+x"]) drive[i] = 1;
    const up = new Float64Array(n); up[P] = 2; const down = new Float64Array(n); down[P] = -2;
    const cu = L.cellFromMaps(zero, up, M, { tuning: "cos2", offAxis: off }), cd = L.cellFromMaps(zero, down, M, { tuning: "cos2", offAxis: off });
    ok("!! MOTION ACROSS AN ARM'S AXIS IN ITS TERRITORY INHIBITS IT, EITHER SIGN: (0, +2) and (0, -2) at (27, -5) cost the +x arm w x |m| = 1 each; the -y arm, along whose axis that motion runs, pays no off-axis cost",
        tx.has(P) && ty.has(P) && cu.offInhib["+x"] === 1 && cd.offInhib["+x"] === 1 && cu.offInhib["-y"] === 0 && cd.offInhib["-y"] === 0 && cu.offInhib["-x"] === 0, J([cu.offInhib, cd.offInhib]));
    const dg = new Float64Array(n), dgv = new Float64Array(n); dg[P] = 1; dgv[P] = 1; const cg = L.cellFromMaps(dg, dgv, M, { tuning: "cos2", offAxis: off });
    ok("...read as |m| sin^2: motion (1, 1) there costs the +x arm and the -y arm w x sqrt2 x 1/2 each", Math.abs(cg.offInhib["+x"] - 0.5 * Math.SQRT1_2) < 1e-12 && Math.abs(cg.offInhib["-y"] - 0.5 * Math.SQRT1_2) < 1e-12, J(cg.offInhib));
    const out = new Float64Array(n); out[P] = 2; const co = L.cellFromMaps(out, zero, M, { tuning: "cos2", offAxis: off, lpi });
    ok("...OUTWARD motion ALONG an arm's own axis costs that arm nothing (neither term), but is off-axis for the -y arm whose territory it is also in", co.offInhib["+x"] === 0 && co.inhib["+x"] === 0 && co.offInhib["-y"] === 1, J([co.offInhib, co.inhib]));
    const both = Float64Array.from(drive), bv = new Float64Array(n); bv[P] = 2; const base = L.cellFromMaps(drive, zero, M, { tuning: "cos2", lpi }), cb = L.cellFromMaps(both, bv, M, { tuning: "cos2", lpi, offAxis: off });
    const sumI = (o) => Object.values(o).reduce((x, y) => x + y, 0);
    ok("!! THE CELL SUBTRACTS IT BEFORE THE SQUARE, with Part 19's term: R = (D - inhib - offInhib)^2, the drives untouched; without offAxis the cell is Part 19's", Math.abs(cb.R - (cb.D - sumI(cb.inhib) - sumI(cb.offInhib)) ** 2) < 1e-6 && cb.D === base.D
        && sumI(cb.offInhib) > 0 && L.cellFromMaps(drive, zero, M, { tuning: "cos2", lpi, offAxis: null }).R === base.R, J({ D: cb.D, off: cb.offInhib }));
    const sq = Array.from({ length: 80 }, (_, k) => L.draw((x, y) => (Math.abs(x - 8 - 0.1 * k) <= 3 && Math.abs(y) <= 3) || (Math.abs(x - 26) <= 1.5 && Math.abs(y + 12 - 0.1 * k) <= 1.5)));
    const r0 = L.respond(sq, M, { tuning: "cos2", lpi }), r1 = L.respond(sq, M, { tuning: "cos2", lpi, offAxis: { weight: 1, territories: T } });
    ok("respond carries it: a square driving the +x disk and another moving ACROSS the +x arm's territory -- the off-axis term is read into iTrace and the peak is lower than Part 19's alone",
        r1.peak < r0.peak && r0.peak > 0 && r1.iTrace.some((v, i) => v > r0.iTrace[i]) && r1.dTrace.every((d, i) => d === r0.dTrace[i]), J({ r0: r0.peak, r1: r1.peak }));
});

sec("14. PART 24 (the looming check and the tangential periphery round): the tangential term and P9 on hand-made maps and fixtures (no registered stimulus)");
guarded("section 14", () => {
    ok("the tangential term and P9 as registered: weight 1, 1/16 and 2/3 reported, Part 19's weight 1 kept; the looming share 0.9", L.TANGENTIAL.weight === 1 && J(L.TANGENTIAL.reported) === J([1 / 16, 2 / 3]) && L.TANGENTIAL.lpiWeight === 1 && Object.isFrozen(L.TANGENTIAL) && L.LOOMING_SHARE === 0.9);
    const M = L.masks(), T = L.lpiTerritories(M), n = 8100, zero = new Float64Array(n), P = 40 * 90 + 72, px = (P % 90) - 44.5, py = Math.floor(P / 90) - 44.5, r = Math.hypot(px, py);
    const tan = { weight: 0.5, territories: T }, inT = (a) => new Set(T[a]).has(P);
    const radial = [new Float64Array(n), new Float64Array(n)]; radial[0][P] = 2 * px / r; radial[1][P] = 2 * py / r;
    const cr = L.cellFromMaps(radial[0], radial[1], M, { tuning: "cos2", tangential: tan });
    const tang = [new Float64Array(n), new Float64Array(n)]; tang[0][P] = -2 * py / r; tang[1][P] = 2 * px / r;
    const ct = L.cellFromMaps(tang[0], tang[1], M, { tuning: "cos2", tangential: tan }), cn = L.cellFromMaps(tang[0].map((v) => -v), tang[1].map((v) => -v), M, { tuning: "cos2", tangential: tan });
    ok("!! RADIAL MOTION IS SPARED, TANGENTIAL MOTION INHIBITS, EITHER SIGN: at the pixel centred (" + px + ", " + py + ") -- in the +x and -y territories -- motion of 2 along the line from the cell's centre costs nothing; across it, 2 x w = 1 to each of those arms, both ways round",
        inT("+x") && inT("-y") && Object.values(cr.tanInhib).every((v) => Math.abs(v) < 1e-12) && Math.abs(ct.tanInhib["+x"] - 1) < 1e-12 && Math.abs(ct.tanInhib["-y"] - 1) < 1e-12 && Math.abs(cn.tanInhib["+x"] - 1) < 1e-12 && ct.tanInhib["-x"] === 0 && ct.tanInhib["+y"] === 0,
        J([cr.tanInhib, ct.tanInhib]));
    const half = [new Float64Array(n), new Float64Array(n)]; half[0][P] = (radial[0][P] + tang[0][P]) / 2; half[1][P] = (radial[1][P] + tang[1][P]) / 2;
    const ch = L.cellFromMaps(half[0], half[1], M, { tuning: "cos2", tangential: tan });
    ok("...read as |m| sin^2: motion at 45 degrees to the radial line (|m| = sqrt2) costs each arm w x sqrt2 x 1/2", Math.abs(ch.tanInhib["+x"] - 0.5 * Math.SQRT1_2) < 1e-12, J(ch.tanInhib));
    const drive = new Float64Array(n); for (const i of M["+x"]) drive[i] = 1; const lpi = { weight: 1, territories: T };
    const base = L.cellFromMaps(drive, zero, M, { tuning: "cos2", lpi }), both = Float64Array.from(drive), bv = new Float64Array(n); both[P] += tang[0][P]; bv[P] = tang[1][P];
    const cb = L.cellFromMaps(both, bv, M, { tuning: "cos2", lpi, tangential: tan }), sumI = (o) => Object.values(o).reduce((x, y) => x + y, 0);
    ok("!! THE CELL SUBTRACTS IT BEFORE THE SQUARE with Part 19's term; without it the cell is Part 19's", Math.abs(cb.R - (cb.D - sumI(cb.inhib) - sumI(cb.tanInhib)) ** 2) < 1e-6 && sumI(cb.tanInhib) > 0 && L.cellFromMaps(drive, zero, M, { tuning: "cos2", lpi, tangential: null }).R === base.R, J({ D: cb.D, tan: cb.tanInhib }));
    const sq = Array.from({ length: 80 }, (_, k) => L.draw((x, y) => (Math.abs(x - 8 - 0.1 * k) <= 3 && Math.abs(y) <= 3) || (Math.abs(x - 26) <= 1.5 && Math.abs(y + 12 - 0.1 * k) <= 1.5)));
    const r0 = L.respond(sq, M, { tuning: "cos2", lpi }), r1 = L.respond(sq, M, { tuning: "cos2", lpi, tangential: { weight: 1, territories: T } });
    ok("respond carries it: a square driving the +x disk and another moving across the radial line in the +x territory -- the term is read into iTrace and the peak is lower than Part 19's alone", r1.peak < r0.peak && r0.peak > 0 && r1.iTrace.some((v, i) => v > r0.iTrace[i]) && r1.dTrace.every((d, i) => d === r0.dTrace[i]), J({ r0: r0.peak, r1: r1.peak }));
    const good = { S1: 100, S2: 0, S3r: 6, S3l: 6, S4: 25, S5: 15, S6: 0, S7: 300, S8: 0, S9: 29, S10: 0, S11: 70 };
    const v = (f, u = 320) => L.predictions24({ ...good, ...f }, u);
    let bad = null; try { L.predictions24(good, 0); } catch (e) { bad = e.message; }
    ok("!! predictions24: Part 19's verdict and P9 (S7 at least 0.9 of the uninhibited cell's): 300 of 320 holds, 287 of 320 fails; P9 named with the others; a missing uninhibited S7 refused",
        v({}).verdict === "SUPPORTED" && v({ S7: 287 }).verdict === "NOT SUPPORTED (P9)" && v({ S7: 288 }).verdict === "SUPPORTED" && v({ S7: 200, S10: 60 }).verdict === "NOT SUPPORTED (P7, P8 (not credited), P9)" && Math.abs(v({}).share - 300 / 320) < 1e-12
        && v({}).predictions.length === 9 && /must be a positive/.test(bad || ""), [v({}).verdict, v({ S7: 287 }).verdict, v({ S7: 200, S10: 60 }).verdict].join(" / "));
});

sec("15. PART 26 (the detector check): the angle bins, the tangential sums and the reading, on hand-made maps and fixtures (no registered stimulus)");
guarded("section 15", () => {
    ok("the bins: 5 degrees, 18 of them; a pixel's angle from the centre folded into 0-90 (0 at either side of the x axis, 17 above or below, 45 degrees in bin 9, quadrants alike)", L.PROFILE_BIN_DEG === 5 && L.PROFILE_BINS === 18
        && L.angleBin(1, 0) === 0 && L.angleBin(-1, 0) === 0 && L.angleBin(0, 1) === 17 && L.angleBin(0, -1) === 17 && L.angleBin(1, 1) === 9 && L.angleBin(-1, -1) === 9 && L.angleBin(1, Math.tan(20 * Math.PI / 180)) === 4 && L.angleBin(-1, Math.tan(20 * Math.PI / 180)) === 4);
    const T = L.lpiTerritories(L.masks()), n = 8100, rad = [new Float64Array(n), new Float64Array(n)], tan = [new Float64Array(n), new Float64Array(n)];
    for (const a of ["+x", "-x", "+y", "-y"]) for (const i of T[a]) { const x = (i % 90) - 44.5, y = Math.floor(i / 90) - 44.5, r = Math.hypot(x, y); rad[0][i] = 2 * x / r; rad[1][i] = 2 * y / r; tan[0][i] = -2 * y / r; tan[1][i] = 2 * x / r; }
    const pr = L.tangentialBins(rad[0], rad[1], T), pt = L.tangentialBins(tan[0], tan[1], T), sum = (a) => a.reduce((x, y) => x + y, 0), cells = sum(Object.values(T).map((v) => v.length));
    ok("!! tangentialBins: purely RADIAL motion everywhere gives T = 0 and E = 2 per pixel per territory; purely TANGENTIAL motion gives T = E", sum(pr.T) < 1e-9 && Math.abs(sum(pr.E) - 2 * cells) < 1e-6 && Math.abs(sum(pt.T) - sum(pt.E)) < 1e-6 && sum(pt.E) > 0, J({ T: sum(pr.T), E: sum(pr.E), cells }));
    const obl = [rad[0].map((v, i) => (v + tan[0][i]) / 2), rad[1].map((v, i) => (v + tan[1][i]) / 2)], po = L.tangentialBins(obl[0], obl[1], T);
    ok("...read as |m| sin^2: motion at 45 degrees to the radial line everywhere gives T = E / 2 (the plain component would give E / sqrt2)", Math.abs(sum(po.T) - sum(po.E) / 2) < 1e-6, J({ T: sum(po.T), E: sum(po.E) }));
    const prof = (between, at) => { const T2 = new Array(18).fill(0), E2 = new Array(18).fill(1); for (const b of [3, 4, 5, 12, 13, 14]) T2[b] = between; for (const b of [0, 8, 9, 17]) T2[b] = at; return { T: T2, E: E2 }; };
    const det = L.readProfile(prof(0.25, 0.125), prof(0.0078125, 0.0078125)), flat = L.readProfile(prof(0.2421875, 0.125), prof(0.0078125, 0.0078125)), ctrl = L.readProfile(prof(0.25, 0.125), prof(0.25, 0.25));
    ok("!! readProfile: THE DETECTOR'S needs the between bins at TWICE the at bins AND S1's share at most half S7's; either short reads NOT SHOWN", det.reading === "THE MISS IS THE DETECTOR'S" && Math.abs(det.ratio - 2) < 1e-12 && flat.reading === "NOT SHOWN" && ctrl.reading === "NOT SHOWN" && det.perBin.length === 18,
        [det.reading, flat.reading, ctrl.reading].join(" / "));
    const still = Array.from({ length: 30 }, () => L.draw(() => false)), sp = L.tangentialProfile(still, T);
    ok("tangentialProfile over still frames reads nothing (no motion, no energy)", sum(sp.T) === 0 && sum(sp.E) === 0);
});

sec("16. PART 28 (the straight-edge check): the direction sums and the reading, on hand-made maps and fixtures (no registered stimulus)");
guarded("section 16", () => {
    ok("the directions: 0 to 90 by 5 degrees (19)", L.EDGE_THETAS.length === 19 && L.EDGE_THETAS[0] === 0 && L.EDGE_THETAS[18] === 90 && L.EDGE_THETAS[9] === 45 && Object.isFrozen(L.EDGE_THETAS));
    const n = 8100, idx = [10, 20, 30], mk = (vx, vy) => { const a = new Float64Array(n), b = new Float64Array(n); for (const i of idx) { a[i] = vx; b[i] = vy; } return [a, b]; };
    const c30 = Math.cos(Math.PI / 6), s30 = Math.sin(Math.PI / 6);
    const along = L.directionSums(...mk(2 * c30, 2 * s30), idx, 30), across = L.directionSums(...mk(-2 * s30, 2 * c30), idx, 30), back = L.directionSums(...mk(2 * s30, -2 * c30), idx, 30);
    const c75 = Math.cos(75 * Math.PI / 180), s75 = Math.sin(75 * Math.PI / 180), obl = L.directionSums(...mk(2 * c75, 2 * s75), idx, 30);
    ok("!! directionSums: motion ALONG theta = 30 gives T = 0; ACROSS it, either way, T = E; at 45 degrees to it T = E / 2 (|m| sin^2, not the plain component); E is |m| summed", along.T < 1e-12 && Math.abs(along.E - 6) < 1e-12
        && Math.abs(across.T - 6) < 1e-12 && Math.abs(back.T - 6) < 1e-12 && Math.abs(obl.T - 3) < 1e-9, J({ along: along.T, across: across.T, obl: obl.T }));
    const byTheta = (mid, at45) => Object.fromEntries(L.EDGE_THETAS.map((t) => [t, { T: t === 45 ? at45 : t >= 25 && t <= 65 ? mid : 0.01, E: 1 }]));
    const disc = { T: Array.from({ length: 18 }, (_, b) => (b >= 5 && b <= 12 ? 0.16 : 0.04)), E: new Array(18).fill(1) };
    const curv = L.readStraightEdge(byTheta(0.08, 0.08), disc), every = L.readStraightEdge(byTheta(0.12, 0.12), disc), mid = L.readStraightEdge(byTheta(0.1, 0.1), disc), no45 = L.readStraightEdge(byTheta(0.07, 0.09), disc);
    ok("!! readStraightEdge: THE CURVATURE needs the 25-65 mean AND the 45 degree share at most half the disc's; EVERY OBLIQUE EDGE needs the mean at 0.75 of it or more; else IN BETWEEN",
        curv.reading === "THE CURVATURE" && every.reading === "EVERY OBLIQUE EDGE" && mid.reading === "IN BETWEEN" && no45.reading === "IN BETWEEN" && Math.abs(curv.discMid - 0.16) < 1e-12 && Math.abs(curv.disc45 - 0.16) < 1e-12,
        [curv.reading, every.reading, mid.reading, no45.reading].join(" / "));
});

sec("17. PART 30 (the radius check): the radius tags, the bins, the sums and the reading (no registered stimulus run through layer 1)");
guarded("section 17", () => {
    const f = L.stimulus("S7").frames, dark = (k) => f[k].data.reduce((a, v) => a + (0.5 - v) / 0.5, 0);
    const okR = [200, 300, 400, 473].every((k) => Math.abs(dark(k) - Math.PI * L.S7_RADIUS(k) ** 2) <= 2 * Math.PI * L.S7_RADIUS(k) * 0.6);
    ok("!! THE RADIUS TAGS MATCH THE DRAWN DISC: at moving frames the dark area is pi r^2 within a rim of 0.6 px; 2.5 through the first hold and 30 through the last; 674 frames", f.length === 674 && L.S7_RADIUS(0) === 2.5 && L.S7_RADIUS(199) === 2.5
        && Math.abs(L.S7_RADIUS(200) - 2.6) < 1e-9 && L.S7_RADIUS(673) === 30 && okR, J([200, 300, 400, 473].map((k) => [L.S7_RADIUS(k).toFixed(1), Math.round(dark(k)), Math.round(Math.PI * L.S7_RADIUS(k) ** 2)])));
    ok("the bins: 5-10 ... 25-30; under 5 none, 30 in the last", J(L.RADIUS_BINS) === J([[5, 10], [10, 15], [15, 20], [20, 25], [25, 30]]) && L.radiusBin(4.99) === null && L.radiusBin(5) === 0 && L.radiusBin(9.99) === 0 && L.radiusBin(10) === 1 && L.radiusBin(30) === 4 && L.radiusBin(30.01) === null);
    const n = 8100, idx = [L.FRAME.w * 30 + 70, L.FRAME.w * 60 + 20], rad = [new Float64Array(n), new Float64Array(n)], obl = [new Float64Array(n), new Float64Array(n)];
    for (const i of idx) { const x = (i % 90) - 44.5, y = Math.floor(i / 90) - 44.5, r = Math.hypot(x, y); rad[0][i] = x / r; rad[1][i] = y / r; obl[0][i] = (x - y) / r / Math.SQRT2; obl[1][i] = (y + x) / r / Math.SQRT2; }
    const seq = (list) => { let k = 0; return { step: () => ({ maps: list[Math.min(k++, list.length - 1)] }) }; };
    const pr = L.radiusProfile([0, 1, 2], (k) => [12, 12, 27][k], idx, seq([{ dh: rad[0], dv: rad[1] }, { dh: obl[0], dv: obl[1] }, { dh: obl[0], dv: obl[1] }]));
    ok("!! radiusProfile ADDS EACH FRAME TO ITS RADIUS'S BIN, read as |m| sin^2: a radial frame and a 45 degree frame at radius 12 (bin 10-15: T = E / 4 over the two), a 45 degree frame at 27 (bin 25-30: T = E / 2); other bins empty",
        Math.abs(pr.E[1] - 4) < 1e-12 && Math.abs(pr.T[1] - 1) < 1e-12 && Math.abs(pr.E[4] - 2) < 1e-12 && Math.abs(pr.T[4] - 1) < 1e-12 && [0, 2, 3].every((b) => pr.T[b] === 0 && pr.E[b] === 0), J(pr));
    const v = (sh) => L.readRadius({ T: sh, E: sh.map(() => 1) });
    ok("!! readRadius: THE GRID'S CURVATURE needs the 25-30 bin at most half the 5-10 one AND no rise over 10 % from bin to bin; otherwise NOT", v([0.2, 0.16, 0.13, 0.11, 0.1]).reading === "THE GRID'S CURVATURE" && v([0.2, 0.16, 0.13, 0.11, 0.11]).reading === "NOT THE GRID'S CURVATURE"
        && v([0.2, 0.1, 0.12, 0.09, 0.08]).reading === "NOT THE GRID'S CURVATURE" && v([0.2, 0.1, 0.11, 0.09, 0.08]).reading === "THE GRID'S CURVATURE" && Math.abs(v([0.2, 0.1, 0.1, 0.1, 0.1]).overall - 0.12) < 1e-12);
    const still = Array.from({ length: 20 }, () => L.draw(() => false)), sp = L.radiusProfile(still, () => 12);
    ok("radiusProfile over still frames, through layer 1, reads nothing", sp.T.every((x) => x === 0) && sp.E.every((x) => x === 0));
});

sec("18. PART 32 (the speed check): the edge's speed option and the reading (no registered stimulus run through layer 1)");
guarded("section 18", () => {
    ok("the check as written first: 10 degrees/s; like the disc at 0.75 of its 25-65 mean and half its 45 degree share; not the speed at 1.5 times the 20 degrees/s edge", L.SPEED_CHECK.speed === 10 && L.SPEED_CHECK.likeDisc === 0.75 && L.SPEED_CHECK.at45 === 0.5 && L.SPEED_CHECK.notSpeed === 1.5 && Object.isFrozen(L.SPEED_CHECK));
    const fast = L.isoStimulus("edge", 30, 0), def = L.isoStimulus("edge", 30, 0, {}), slow = L.isoStimulus("edge", 30, 0, { speed: 10 }), moving = (st) => st.d.filter((x) => x !== null);
    const ms = moving(slow), mf = moving(fast);
    ok("!! THE SPEED OPTION: by default 20 degrees/s (Parts 17 and 28 unchanged: 250 moving frames); at 10, 500 moving frames, the edge 0.1 degree further each frame from -25 to +25", mf.length === 250 && moving(def).length === 250 && J(def.d) === J(fast.d)
        && ms.length === 500 && Math.abs(ms[1] - ms[0] - 0.1) < 1e-9 && Math.abs(ms[0] + 24.9) < 1e-9 && ms.at(-1) === 25 && Math.abs(mf[1] - mf[0] - 0.2) < 1e-9, J({ slow: [ms.length, ms[0]], fast: [mf.length, mf[0]] }));
    // -1, not 0: without the guard a zero speed means endless frames (the gate would hang, NO VERDICT -- V6's first pass); -1 gives no frames at once
    let bad = null; try { L.isoStimulus("edge", 0, 0, { speed: -1 }); } catch (e) { bad = e.message; }
    ok("...and a speed that is not positive is refused by name", /a speed is a positive number/.test(bad || ""), bad);
    const counter = () => { let k = 0; return { model: { step: () => { k++; return { maps: null }; } }, steps: () => k }; };
    const c10 = counter(), c20 = counter(); L.edgeDirectionShare(30, 0, { speed: 10, model: c10.model }); L.edgeDirectionShare(30, 0, { model: c20.model });
    ok("!! edgeDirectionShare HANDS ITS SPEED TO THE EDGE: at 10 degrees/s it steps 700 frames (200 held, 500 moving), at the default 20 it steps 450", c10.steps() === 700 && c20.steps() === 450, J([c10.steps(), c20.steps()]));
    const byTheta = (mid, at45) => Object.fromEntries(L.EDGE_THETAS.map((t) => [t, { T: t === 45 ? at45 : t >= 25 && t <= 65 ? mid : 0.01, E: 1 }]));
    const disc = { T: Array.from({ length: 18 }, (_, b) => (b >= 5 && b <= 12 ? 0.16 : 0.04)), E: new Array(18).fill(1) }, fast20 = byTheta(0.04, 0);
    const sp = L.readSpeed(byTheta(0.13, 0.08), disc, fast20), zero45 = L.readSpeed(byTheta(0.13, 0.07), disc, fast20), not = L.readSpeed(byTheta(0.05, 0.05), disc, fast20), part = L.readSpeed(byTheta(0.07, 0.07), disc, fast20);   // the 25-65 mean includes the 45 degree value: (8 x 0.13 + 0.08) / 9 = 0.124, past 0.75 x 0.16; 0.05 under 1.5 x 0.0356; 0.07 between
    ok("!! readSpeed: THE SPEED needs the 25-65 mean at 0.75 of the disc's AND the 45 degree share at half the disc's; NOT THE SPEED needs the mean at 1.5 times the 20 degrees/s edge's or less; else IN PART",
        sp.reading === "THE SPEED" && zero45.reading !== "THE SPEED" && not.reading === "NOT THE SPEED" && part.reading === "IN PART" && Math.abs(sp.fastMid - 0.04 * 8 / 9) < 1e-12, [sp.reading, zero45.reading, not.reading, part.reading].join(" / "));
});

sec("19. PART 34 (the zone check): the zones, the sums, the reading (no registered stimulus run through layer 1)");
guarded("section 19", () => {
    ok("the check as written first: a 1.5 degree band; the straight edge at 25, 30, ..., 65 degrees and 10 degrees/s; BEHIND at half the tangential energy and twice the AT share; AT at half and 0.75 of the overall share",
        L.ZONE.band === 1.5 && J(L.ZONE.thetas) === J([25, 30, 35, 40, 45, 50, 55, 60, 65]) && L.ZONE.speed === 10 && L.ZONE.behindPart === 0.5 && L.ZONE.behindRatio === 2 && L.ZONE.atPart === 0.5 && L.ZONE.atShare === 0.75 && J(L.ZONES) === J(["at", "behind", "ahead"]));
    ok("!! zoneOf: within the band either side (1.5 included) is AT; past it on the dark side BEHIND, on the bright side AHEAD", L.zoneOf(0) === 0 && L.zoneOf(1.5) === 0 && L.zoneOf(-1.5) === 0 && L.zoneOf(-1.51) === 1 && L.zoneOf(1.51) === 2 && L.zoneOf(-20) === 1 && L.zoneOf(3, 4) === 0);
    // two pixels: (21.5, -0.5), rr 21.51, angle bin 0; (15.5, 15.5), rr 21.92, angle bin 9. Unit maps: radial (T 0) or turned 45 degrees (T = |m| / 2)
    const n = 8100, i1 = 90 * 44 + 66, i2 = 90 * 60 + 60, idx = [i1, i2], rad = [new Float64Array(n), new Float64Array(n)], obl = [new Float64Array(n), new Float64Array(n)];
    for (const i of idx) { const x = (i % 90) - 44.5, y = Math.floor(i / 90) - 44.5, r = Math.hypot(x, y); rad[0][i] = x / r; rad[1][i] = y / r; obl[0][i] = (x - y) / r / Math.SQRT2; obl[1][i] = (y + x) / r / Math.SQRT2; }
    const seq = (list) => { let k = 0; return { step: () => ({ maps: list[Math.min(k++, list.length - 1)] }) }; }, R = (o) => ({ dh: o[0], dv: o[1] });
    const radii = [21, 21, 30, 10, 2.5], list = [R(rad), R(obl), R(obl), R(rad), R(obl)];
    const z = L.discZones([0, 1, 2, 3, 4], (k) => radii[k], idx, seq(list)), p = L.radiusProfile([0, 1, 2, 3, 4], (k) => radii[k], idx, seq(list));
    ok("!! discZones PUTS EACH PIXEL IN ITS ZONE BY rr - R: at R 21 both pixels are AT (a radial frame, then a turned one: E 4, T 1), at R 30 BEHIND (E 2, T 1), at R 10 AHEAD (E 2, T 0); a frame at radius 2.5 is not counted",
        [1, 1, 0].every((t, k) => Math.abs(z.T[k] - t) < 1e-12) && J(z.E) === J([4, 2, 2]), J({ T: z.T, E: z.E }));
    const sum = (a) => a.reduce((x, y) => x + y, 0);
    ok("!! THE ZONES ADD TO PART 31'S SUMS: on the same frames and pixels radiusProfile's T and E are the zones' totals (the full run's read checks this on the committed files)", Math.abs(sum(z.T) - sum(p.T)) < 1e-12 && Math.abs(sum(z.E) - sum(p.E)) < 1e-12 && sum(p.E) === 8, J({ zones: [sum(z.T), sum(z.E)], p31: [sum(p.T), sum(p.E)] }));
    ok("!! only the AT zone goes into the angle bins, by the pixel's angle: bin 0 (the near-axis pixel) and bin 9 (the diagonal one) each E 2, T 0.5; every other bin empty", z.atBins.E[0] === 2 && Math.abs(z.atBins.T[0] - 0.5) < 1e-12 && z.atBins.E[9] === 2 && Math.abs(z.atBins.T[9] - 0.5) < 1e-12
        && z.atBins.E.every((e, b) => b === 0 || b === 9 || e === 0), J(z.atBins));
    // the straight edge: one pixel (0.5, -0.5) moving (1, 0.5) (|m| sqrt 1.25; across theta 0 it is 0.5, along it 1 -- unequal, so T across and T along differ: Z15 went 0 red on equal parts); phase 0.25, so its signed distance is 0.25 - s
    const ia = 90 * 44 + 45, mx = [new Float64Array(n), new Float64Array(n)]; mx[0][ia] = 1; mx[1][ia] = 0.5;
    const fixed = { step: () => ({ maps: { dh: mx[0], dv: mx[1] } }) }, ez = L.edgeZones(0, 0.25, { model: fixed }), dd = L.isoStimulus("edge", 0, 0.25, { speed: 10 }).d.filter((s) => s !== null && Math.abs(s) <= L.ISOTROPY.scoreWithin);
    const want = [dd.filter((s) => Math.abs(0.25 - s) <= 1.5).length, dd.filter((s) => 0.25 - s < -1.5).length, dd.filter((s) => 0.25 - s > 1.5).length];
    ok("!! edgeZones scores the frames within 15 degrees and puts the pixel BEHIND once the edge has passed it (its dark side), AT within 1.5, AHEAD before; T across theta (0.25 / sqrt 1.25 a frame); at 10 degrees/s by default",
        want.every((w, k) => Math.abs(ez.E[k] - w * Math.sqrt(1.25)) < 1e-9) && want[0] > 25 && want[1] > 120 && want[2] > 120 && Math.abs(ez.T[1] - (want[1] * 0.25) / Math.sqrt(1.25)) < 1e-9 && dd.length === 301, J({ E: ez.E, want, scored: dd.length }));
    const counter = () => { let k = 0; return { model: { step: () => { k++; return { maps: null }; } }, steps: () => k }; }, c = counter(); L.edgeZones(30, 0, { model: c.model });
    ok("edgeZones steps the 10 degrees/s edge's 700 frames", c.steps() === 700, String(c.steps()));
    const rz = (T, E) => L.readZones({ T, E }).reading;
    ok("!! readZones: BEHIND THE EDGE needs half the tangential energy behind AND twice the AT share; AT THE EDGE half at the edge AND 0.75 of the overall share; else SPREAD; half exactly counts",
        rz([1, 3, 0], [10, 10, 1]) === "BEHIND THE EDGE" && rz([2, 3, 0], [10, 10, 1]) === "SPREAD" && rz([3, 1, 0], [20, 5, 1]) === "AT THE EDGE" && rz([3, 2.9, 0], [100, 1, 0]) === "SPREAD" && rz([3, 2.9, 0], [100, 100, 1]) === "AT THE EDGE"
        && rz([1, 1, 0], [10, 1, 0]) === "BEHIND THE EDGE" && rz([0, 0, 0], [0, 0, 0]) === "SPREAD", [rz([1, 3, 0], [10, 10, 1]), rz([2, 3, 0], [10, 10, 1]), rz([3, 1, 0], [20, 5, 1]), rz([3, 2.9, 0], [100, 1, 0])].join(" / "));
    const v = L.readZones(z, { T: [1, 0, 0], E: [2, 0, 0] });
    ok("readZones reports each zone's share, its parts of T and E, the overall share, the AT bins' 25-65 mean, and the edge's split beside it", Math.abs(v.disc.overall - 0.25) < 1e-12 && J(v.disc.partE) === J([0.5, 0.25, 0.25]) && J(v.disc.partT) === J([0.5, 0.5, 0])
        && Math.abs(v.disc.share[0] - 0.25) < 1e-12 && Math.abs(v.atBin[9] - 0.25) < 1e-12 && Math.abs(v.atMid - 0.25 / 8) < 1e-12 && v.edge.share[0] === 0.5 && L.readZones({ T: [0, 0, 0], E: [0, 0, 0] }).atBin === null);
    const binsAt = (b, t) => { const T = new Array(18).fill(0), E = new Array(18).fill(0); for (const [k, x] of b.map((k, j) => [k, t[j]])) { T[k] = x; E[k] = 1; } return { T, E }; }, w = L.readZones({ T: [1, 0, 0], E: [1, 0, 0], atBins: binsAt([4, 12], [1, 0.5]) });
    ok("!! the AT zone's 25-65 mean is over bins 25-30 to 60-65 (5 to 12): a share in bin 20-25 is left out, one in 60-65 counted (Z16 went 0 red when only bins 0 and 9 were filled)", Math.abs(w.atMid - 0.5 / 8) < 1e-12, String(w.atMid));
    const still = Array.from({ length: 20 }, () => L.draw(() => false)), sz = L.discZones(still, () => 12);
    ok("discZones over still frames, through layer 1, reads nothing", sz.T.every((x) => x === 0) && sz.E.every((x) => x === 0));
});

sec("20. PART 36 (the diamond check): the stimulus, the zones across the edge's normal, the reading (no registered stimulus run through layer 1)");
guarded("section 20", () => {
    ok("the check as written first: THE CIRCLE'S SHAPE at half the disc's AT means, ANY CLOSED GROWING EDGE at 0.75", L.DIAMOND.shape === 0.5 && L.DIAMOND.closed === 0.75);
    const f = L.diamondStimulus().frames, dark = (k) => f[k].data.reduce((a, v) => a + (0.5 - v) / 0.5, 0), h = L.S7_RADIUS;
    const tr = (fr) => { const o = new Float64Array(8100); for (let y = 0; y < 90; y++) for (let x = 0; x < 90; x++) o[x * 90 + y] = fr.data[y * 90 + x]; return o; }, mir = (fr) => { const o = new Float64Array(8100); for (let y = 0; y < 90; y++) for (let x = 0; x < 90; x++) o[y * 90 + (89 - x)] = fr.data[y * 90 + x]; return o; };
    const same = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-12);
    ok("!! THE DIAMOND: 674 frames as S7's; its dark area is 4 h^2 (h the edge's distance, S7's radius) within a rim of 0.6 px along its 4 sqrt 2 h edge at moving frames; 2.5 held first and 30 last; the same under x <-> y and under x -> -x",
        f.length === 674 && [200, 300, 400].every((k) => Math.abs(dark(k) - 4 * h(k) ** 2) <= 8 * Math.SQRT2 * h(k) * 0.6) && Math.abs(dark(0) - 25) <= 8 * Math.SQRT2 * 2.5 * 0.6 && Math.abs(dark(673) - 3600) <= 8 * Math.SQRT2 * 30 * 0.6
        && same(tr(f[350]), f[350].data) && same(mir(f[350]), f[350].data), J([200, 300, 400, 673].map((k) => [h(k).toFixed(1), Math.round(dark(k)), Math.round(4 * h(k) ** 2)])));
    // a square of half-width h has the same area and symmetries (D2 went 0 red on the row above); the corners tell them apart: at h 20, (25.5, 0.5) is inside the diamond, (17.5, 17.5) outside it
    const at = (k, x, y) => f[k].data[(y + 44.5) * 90 + (x + 44.5)];
    ok("!! ...and it is a DIAMOND, not a square: at h 20 the axis pixel (25.5, 0.5) is dark (|x| + |y| 26 under 28.3) and the diagonal pixel (17.5, 17.5) is not (35 over it)", Math.abs(h(374) - 20) < 1e-9 && at(374, 25.5, 0.5) === 0 && at(374, 17.5, 17.5) === 0.5, J([h(374), at(374, 25.5, 0.5), at(374, 17.5, 17.5)]));
    // two pixels on the edge at h 21.92: A (15.5, 15.5), on the diagonal (normal = radial); B (25.5, -5.5), angle 12.2 degrees (normal (1, -1) / sqrt 2, not radial). Unit maps along each one's normal (T 0) or its edge (T 1)
    const n = 8100, iA = 90 * 60 + 60, iB = 90 * 39 + 70, idx = [iA, iB], nrm = [new Float64Array(n), new Float64Array(n)], edg = [new Float64Array(n), new Float64Array(n)];
    for (const i of idx) { const x = (i % 90) - 44.5, y = Math.floor(i / 90) - 44.5, nx = Math.sign(x) / Math.SQRT2, ny = Math.sign(y) / Math.SQRT2; nrm[0][i] = nx; nrm[1][i] = ny; edg[0][i] = -ny; edg[1][i] = nx; }
    const pos = (i) => [(i % 90) - 44.5, Math.floor(i / 90) - 44.5];
    const seq = (list) => { let k = 0; return { step: () => ({ maps: list[Math.min(k++, list.length - 1)] }) }; }, M = (o) => ({ dh: o[0], dv: o[1] });
    const hs = [21, 21, 30, 10, 2.5], z = L.diamondZones([0, 1, 2, 3, 4], (k) => hs[k], idx, seq([M(nrm), M(edg), M(edg), M(nrm), M(edg)]));
    const near = (a, b) => Math.abs(a - b) < 1e-12;
    ok("!! diamondZones: the zone by (|x| + |y|) / sqrt 2 - h (both pixels at 21.92: AT at h 21, BEHIND at 30, AHEAD at 10; h 2.5 not counted); T ACROSS THE EDGE'S NORMAL: 0 along it, |m| along the edge",
        pos(iA)[0] === 15.5 && pos(iB)[0] === 25.5 && pos(iB)[1] === -5.5 && [2, 2, 0].every((t, k) => near(z.T[k], t)) && J(z.E) === J([4, 2, 2]), J({ T: z.T, E: z.E }));
    const bA = L.angleBin(...pos(iA)), bB = L.angleBin(...pos(iB));
    // two AT frames, both moving ALONG each pixel's normal: across the normal 0 at both; radially 0 on the diagonal (A) and 2 x 0.2939 off it (B: the radial line at 12.2 degrees, the normal at -45)
    const z2 = L.diamondZones([0, 1], () => 21, idx, seq([M(nrm), M(nrm)])), xB = 25.5, yB = -5.5, ctB = (-xB - yB) / Math.SQRT2 / Math.hypot(xB, yB);
    ok("!! the AT zone by angle, across the normal and radially: on the diagonal pixel the two agree (normal = radial: 0, and 1 for the edge-wise frame); off it a motion ALONG the normal reads 0 across it and 2 x 0.294 radially",
        bA === 9 && bB === 2 && near(z.atBins.T[bA], 1) && near(z.atRadial.T[bA], 1) && near(z.atBins.T[bB], 1) && z.atBins.E[bB] === 2 && z.atBins.E.every((e, b) => b === bA || b === bB || e === 0)
        && near(z2.atBins.T[bA], 0) && near(z2.atRadial.T[bA], 0) && near(z2.atBins.T[bB], 0) && Math.abs(z2.atRadial.T[bB] - 2 * ctB * ctB) < 1e-12 && Math.abs(ctB * ctB - 0.2939) < 1e-4, J({ B: [z2.atBins.T[bB], z2.atRadial.T[bB]] }));
    const bins = (vals) => ({ T: vals, E: vals.map(() => 1) }), flat = (x) => bins(new Array(18).fill(x)), disc = flat(0.16), rd = (d) => L.readDiamond({ T: [0, 0, 0], E: [0, 0, 0], atBins: d, atRadial: d }, disc).reading;
    const mid45 = (m, at) => bins(Array.from({ length: 18 }, (_, b) => (b === 8 || b === 9 ? at : b >= 5 && b <= 12 ? m : 0.5)));
    ok("!! readDiamond: THE CIRCLE'S SHAPE needs the 25-65 mean AND the 40-50 mean at half the disc's or less (bins 0-4 and 13-17 not read); ANY CLOSED GROWING EDGE at 0.75 of the 25-65 mean; else IN BETWEEN",
        rd(flat(0.05)) === "THE CIRCLE'S SHAPE" && rd(flat(0.08)) === "THE CIRCLE'S SHAPE" && rd(mid45(0.02, 0.1)) === "IN BETWEEN" && rd(flat(0.12)) === "ANY CLOSED GROWING EDGE" && rd(flat(0.1)) === "IN BETWEEN" && rd(mid45(0.05, 0.05)) === "THE CIRCLE'S SHAPE",
        [rd(flat(0.05)), rd(mid45(0.02, 0.1)), rd(flat(0.12)), rd(flat(0.1))].join(" / "));
    const v = L.readDiamond({ T: [1, 0, 0], E: [4, 0, 0], atBins: mid45(0.02, 0.04), atRadial: flat(0.3) }, disc);
    ok("readDiamond reports the means, both profiles and the zones' split", near(v.dMid, (6 * 0.02 + 2 * 0.04) / 8) && near(v.d45, 0.04) && near(v.cMid, 0.16) && v.radial[3] === 0.3 && near(v.zones.disc.overall, 0.25));
    const still = Array.from({ length: 20 }, () => L.draw(() => false)), sz = L.diamondZones(still, () => 12);
    ok("diamondZones over still frames, through layer 1, reads nothing", sz.T.every((x) => x === 0) && sz.E.every((x) => x === 0));
});

sec("21. PART 38 (the pairing check): the centre pairing, its symmetry, the quadrant sums, the reading (no registered stimulus run through layer 1)");
guarded("section 21", () => {
    ok("the check as written first: the diamond at 0.02 in every quadrant; the disc's quadrants within 1.5; half of Part 35's 0.1377; NOT THE PAIRING at 0.75 of it", L.PAIRING.diamondAt === 0.02 && L.PAIRING.spread === 1.5 && L.PAIRING.part35 === 0.1377 && L.PAIRING.half === 0.5 && L.PAIRING.notPairing === 0.75);
    const W = 90, n = 8100, P = (x, y) => y * W + x, z0 = () => new Float64Array(n);
    let dh = z0(), dv = z0(); dh[P(10, 20)] = 1; dv[P(10, 20)] = 1; dh[P(89, 4)] = 1; dv[P(7, 89)] = 1; let c = L.centreMaps(dh, dv);
    ok("!! centreMaps: a horizontal correlator between pixels 10 and 11 is shared half and half by them, a vertical one between rows 20 and 21 likewise; the left neighbour of column 0 is NOT the previous row's last pixel, and nothing comes from above row 0",
        c.dh[P(10, 20)] === 0.5 && c.dh[P(11, 20)] === 0.5 && c.dh[P(9, 20)] === 0 && c.dv[P(10, 20)] === 0.5 && c.dv[P(10, 21)] === 0.5 && c.dv[P(10, 19)] === 0 && c.dh[P(0, 5)] === 0 && c.dv[P(7, 0)] === 0 && c.dh[P(89, 4)] === 0.5);
    // a seeded random map, mirrored x -> -x about the frame's centre: dh at pixel px sits at px + 0.5, so its mirror image is -dh at 88 - px (column 89 has none); dv's is dv at 89 - px
    let sd = 12345; const rnd = () => { sd = (sd * 1103515245 + 12345) >>> 0; return sd / 4294967296 - 0.5; };
    dh = z0(); dv = z0(); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { if (x < W - 1) dh[P(x, y)] = rnd(); if (y < W - 1) dv[P(x, y)] = rnd(); }
    const mh = z0(), mv = z0(); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { if (x < W - 1) mh[P(x, y)] = -dh[P(88 - x, y)]; mv[P(x, y)] = dv[P(89 - x, y)]; }
    const C = L.centreMaps(dh, dv), CM = L.centreMaps(mh, mv); let centreErr = 0, indexErr = 0;
    for (let y = 1; y < W - 1; y++) for (let x = 1; x < W - 1; x++) { centreErr = Math.max(centreErr, Math.abs(CM.dh[P(x, y)] + C.dh[P(89 - x, y)]), Math.abs(CM.dv[P(x, y)] - C.dv[P(89 - x, y)])); indexErr = Math.max(indexErr, Math.abs(mh[P(x, y)] + dh[P(89 - x, y)])); }
    ok("!! THE CENTRE PAIRING IS THE GRID'S MIRROR: the centre-paired vector of a mirrored map is the mirror of the centre-paired vector at the mirrored pixel (exactly); the INDEX pairing is not", centreErr < 1e-15 && indexErr > 0.1, J({ centreErr, indexErr }));
    ok("quadrantOf (image +y down): (+x, +y) 0, (-x, +y) 1, (-x, -y) 2, (+x, -y) 3", L.quadrantOf(1, 1) === 0 && L.quadrantOf(-1, 1) === 1 && L.quadrantOf(-1, -1) === 2 && L.quadrantOf(1, -1) === 3);
    // one diamond pixel A (15.5, 15.5), quadrant 0, at 21.92: index (dh, dv) = (1, 1), along its normal (T 0, E sqrt 2); centre (dh[A-1] 1 + 1) / 2 = 1, (dv[A-w] 0 + 1) / 2 = 0.5: c = (0.5 - 1) / sqrt 2, T = 0.125 / sqrt 1.25
    const A = P(60, 60); dh = z0(); dv = z0(); dh[A] = 1; dh[A - 1] = 1; dv[A] = 1;
    const seq = (list) => { let k = 0; return { step: () => ({ maps: list[Math.min(k++, list.length - 1)] }) }; }, hs = [21, 30, 2.5];
    const pz = L.pairingZones([0, 1, 2], "diamond", (k) => hs[k], [A], seq([{ dh, dv }, { dh, dv }, { dh, dv }])), near = (a, b) => Math.abs(a - b) < 1e-12;
    ok("!! pairingZones reads BOTH pairings from the same maps, by quadrant: the index vector along the normal (T 0), the centre vector off it (T 0.125 / sqrt 1.25); the AT zone at h 21 only, the whole field at 21 and 30; h 2.5 not counted",
        near(pz.index.at.T[0], 0) && near(pz.index.at.E[0], Math.SQRT2) && near(pz.index.all.E[0], 2 * Math.SQRT2) && near(pz.centre.at.T[0], 0.125 / Math.sqrt(1.25)) && near(pz.centre.at.E[0], Math.sqrt(1.25)) && near(pz.centre.all.T[0], 0.25 / Math.sqrt(1.25))
        && [1, 2, 3].every((q) => pz.index.all.E[q] === 0 && pz.centre.all.E[q] === 0), J(pz.centre));
    const pd = L.pairingZones([0], "disc", () => 21, [A], seq([{ dh, dv }]));
    // off the diagonal the radius and the diamond's normal part: pixel B (25.5, -5.5) at rr 26.09 moving RADIALLY reads 0 as a disc and not as a diamond (X6 went 0 red on A alone)
    const B = P(70, 39), rb = Math.hypot(25.5, -5.5), bh = z0(), bv = z0(); bh[B] = 25.5 / rb; bv[B] = -5.5 / rb;
    const pB = L.pairingZones([0], "disc", () => 26, [B], seq([{ dh: bh, dv: bv }])), qB = L.pairingZones([0], "diamond", () => 21.92, [B], seq([{ dh: bh, dv: bv }]));
    ok("!! the disc's T is ACROSS ITS RADIUS off the diagonal: a radial motion at (25.5, -5.5) reads 0 as a disc (quadrant 3) and 0.294 of its energy as a diamond (normal (1, -1) / sqrt 2)", near(pB.index.at.T[3], 0) && pB.index.at.E[3] > 0.99 && Math.abs(qB.index.at.T[3] - 0.2939) < 1e-4, J([pB.index.at.T[3], qB.index.at.T[3]]));
    ok("!! ...and the disc's T is across its RADIUS (at A the radius and the diamond's normal agree, so the two kinds read A alike); an unknown kind is refused by name", near(pd.centre.at.T[0], pz.centre.at.T[0]) && /kind is disc or diamond/.test((() => { try { L.pairingZones([], "square"); return ""; } catch (e) { return e.message; } })()));
    const zone = (q) => ({ T: q, E: q.map(() => 1) }), res = (dc, ds) => ({ index: { at: zone([0, 0, 0, 0]), all: zone([0, 0, 0, 0]) }, centre: { at: zone(dc), all: zone(dc) } }), rp = (dia, disc) => L.readPairing({ diamond: res(dia), disc: res(disc) }).reading;
    ok("!! readPairing: THE PAIRING needs the diamond at 0.02 or less in EVERY quadrant (the fourth too: X13 went 0 red without it), the disc's quadrants within 1.5 (or all at 0.02), and the disc at half of 0.1377 or less; NOT THE PAIRING at 0.75 of it; else IN PART",
        rp([0.01, 0.02, 0.0, 0.01], [0.05, 0.06, 0.04, 0.05]) === "THE PAIRING" && rp([0.01, 0.03, 0.0, 0.01], [0.05, 0.06, 0.04, 0.05]) === "IN PART" && rp([0, 0, 0, 0], [0.03, 0.05, 0.03, 0.05]) === "IN PART"
        && rp([0.01, 0.0, 0.0, 0.03], [0.05, 0.06, 0.04, 0.05]) === "IN PART" && rp([0, 0, 0, 0], [0.01, 0.02, 0.0, 0.015]) === "THE PAIRING" && rp([0, 0, 0, 0], [0.07, 0.07, 0.07, 0.07]) === "IN PART" && rp([0, 0, 0, 0], [0.11, 0.11, 0.1, 0.1]) === "NOT THE PAIRING",
        [rp([0.01, 0.03, 0.0, 0.01], [0.05, 0.06, 0.04, 0.05]), rp([0, 0, 0, 0], [0.03, 0.05, 0.03, 0.05]), rp([0, 0, 0, 0], [0.07, 0.07, 0.07, 0.07])].join(" / "));
    const still = Array.from({ length: 20 }, () => L.draw(() => false)), sz = L.pairingZones(still, "disc", () => 12);
    ok("pairingZones over still frames, through layer 1, reads nothing", ["index", "centre"].every((k) => sz[k].all.E.every((x) => x === 0)));
});

sec("22. PART 40 (the tangential term on the centre pairing): the option, only the term changing, its symmetry (hand-made maps and a short stretch of S7)");
guarded("section 22", () => {
    const W = 90, n = 8100, P = (x, y) => y * W + x, M = L.masks(), terr = L.lpiTerritories(M);
    let sd = 777; const rnd = () => { sd = (sd * 1103515245 + 12345) >>> 0; return sd / 4294967296 - 0.5; };
    const dh = new Float64Array(n), dv = new Float64Array(n); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { if (x < W - 1) dh[P(x, y)] = rnd(); if (y < W - 1) dv[P(x, y)] = rnd(); }
    const opt = (pairing) => ({ tuning: "cos2", lpi: { weight: 1, territories: terr }, tangential: pairing === undefined ? { weight: 1, territories: terr } : { weight: 1, territories: terr, pairing } });
    const none = L.cellFromMaps(dh, dv, M, opt()), idx = L.cellFromMaps(dh, dv, M, opt("index")), cen = L.cellFromMaps(dh, dv, M, opt("centre"));
    ok("!! the DEFAULT pairing is the index pairing (Part 24's runs unchanged): no pairing given and 'index' give the same cell", J(none) === J(idx));
    const C = L.centreMaps(dh, dv), hand = {}; for (const a of ["+x", "-x", "+y", "-y"]) { let t = 0; for (const i of terr[a]) { const x = (i % W) - 44.5, y = Math.floor(i / W) - 44.5, r = Math.hypot(x, y), m = Math.hypot(C.dh[i], C.dv[i]); if (m > 0) { const ct = (C.dv[i] * x - C.dh[i] * y) / r; t += (ct * ct) / m; } } hand[a] = t; }
    ok("!! 'centre' reads the term from centreMaps: each arm's tangential inhibition is the sum written out here from the centre-paired maps, and differs from the index pairing's", ["+x", "-x", "+y", "-y"].every((a) => Math.abs(cen.tanInhib[a] - hand[a]) < 1e-9 * Math.max(1, hand[a]) && Math.abs(cen.tanInhib[a] - idx.tanInhib[a]) > 1e-6), J({ cen: cen.tanInhib, idx: idx.tanInhib }));
    ok("!! ONLY THE TERM CHANGES: the arms' drives and Part 19's inward term are the same under both pairings", J(cen.drives) === J(idx.drives) && J(cen.inhib) === J(idx.inhib) && cen.D === idx.D);
    // the mirror x -> -x: dh at px sits at px + 0.5, so the mirrored map is -dh at 88 - px and dv at 89 - px; the +x arm's territory maps onto the -x arm's
    const mh = new Float64Array(n), mv = new Float64Array(n); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { if (x < W - 1) mh[P(x, y)] = -dh[P(88 - x, y)]; mv[P(x, y)] = dv[P(89 - x, y)]; }
    const mc = L.cellFromMaps(mh, mv, M, opt("centre")), mi = L.cellFromMaps(mh, mv, M, opt("index")), rel = (a, b) => Math.abs(a - b) / Math.max(1e-12, Math.abs(b));
    ok("!! ON THE CENTRE PAIRING THE TERM HAS THE GRID'S MIRROR: a mirrored map gives the -x arm the +x arm's tangential inhibition and back (the y arms their own); on the index pairing it does not",
        rel(mc.tanInhib["+x"], cen.tanInhib["-x"]) < 1e-9 && rel(mc.tanInhib["-x"], cen.tanInhib["+x"]) < 1e-9 && rel(mc.tanInhib["+y"], cen.tanInhib["+y"]) < 1e-9 && rel(mi.tanInhib["+x"], idx.tanInhib["-x"]) > 1e-3,
        J({ centre: rel(mc.tanInhib["+x"], cen.tanInhib["-x"]), index: rel(mi.tanInhib["+x"], idx.tanInhib["-x"]) }));
    let bad = null; try { L.cellFromMaps(dh, dv, M, opt("corner")); } catch (e) { bad = e.message; }
    ok("an unknown pairing is refused by name", /pairing is index or centre/.test(bad || ""), bad);
    // frames 190-400: the disc's edge reaches the inhibition's territories (the periphery) only from frame 296 (a first draft stopped at 260 and read three zeros)
    const fr = L.stimulus("S7").frames.slice(190, 400), rC = L.respond(fr, M, opt("centre")), rI = L.respond(fr, M, opt("index")), rN = L.respond(fr, M, { tuning: "cos2", lpi: { weight: 1, territories: terr } });
    ok("!! respond hands the pairing to the cell: on 210 frames of the looming disc the two pairings' traces differ, their excitation (dTrace) is the same, and the centre pairing inhibits the disc less than the index pairing does",
        J(rC.dTrace) === J(rI.dTrace) && J(rC.trace) !== J(rI.trace) && rC.iTrace.reduce((a, b) => a + b, 0) < rI.iTrace.reduce((a, b) => a + b, 0) && rN.iTrace.reduce((a, b) => a + b, 0) < rC.iTrace.reduce((a, b) => a + b, 0),
        J({ centre: rC.iTrace.reduce((a, b) => a + b, 0).toPrecision(4), index: rI.iTrace.reduce((a, b) => a + b, 0).toPrecision(4), none: rN.iTrace.reduce((a, b) => a + b, 0).toPrecision(4) }));
});

sec("23. 2026-11-30 (definitionGates): isoScore and PAIRING_KINDS, each by name");
guarded("section 23", () => {
    const e0 = L.isoScore("edge", 0), e90 = L.isoScore("edge", 90);
    ok("isoScore: the edge at 0 degrees is all |dh| and at 90 all |dv|, the same score over the same frames (the grid's quarter turn), and the score is the field energy",
        e0.score > 0 && e0.dv === 0 && e90.dh === 0 && e0.dh === e0.score && e90.dv === e90.score && Math.abs(e0.score - e90.score) / e0.score < 1e-12 && e0.frames === e90.frames && e0.frames > 0, J({ e0, e90 }));
    const K = L.PAIRING_KINDS, d = K.disc.normal(3, 4), q = K.diamond.normal(-2, 3);
    ok("PAIRING_KINDS: the disc and the diamond only, frozen; the disc's distance and normal Euclidean, the diamond's the L1 distance over root 2 with the diagonal unit normal",
        J(Object.keys(K)) === J(["disc", "diamond"]) && Object.isFrozen(K) && K.disc.dist(3, 4) === 5 && Math.abs(d[0] - 0.6) < 1e-15 && Math.abs(d[1] - 0.8) < 1e-15
        && Math.abs(K.diamond.dist(1, -1) - Math.SQRT2) < 1e-15 && Math.abs(q[0] + Math.SQRT1_2) < 1e-15 && Math.abs(q[1] - Math.SQRT1_2) < 1e-15, J({ d, q }));
});

finished = true;
console.log(fails ? `\nlplc2Subunits-selfcheck: ${fails} FAILED` : "\nlplc2Subunits-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
