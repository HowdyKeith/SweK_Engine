// WebGLEngine/brain/lplc2Growth-selfcheck.mjs -- the gate of brain/lplc2Growth.mjs (Part 153: why the cells answer the middle of a disc's growth and little of its beginning or end).
//
// It holds: that the knobs' grids and the bar are the registered ones; that the model AS IT STANDS is Part 151's cell exactly; that the kept-sums path (course153, peaks153, trace153) gives
// centred151's and population151's numbers BIT FOR BIT at the registered exponent 2; that out153 rectifies and is the multiplication itself at 2 and the sum itself at 1; that the readings'
// words turn at their registered bars; and that no export is left unnamed.
//
// SABOTAGED in a scratch worktree (2026-12-24): the log is at the foot of this file.
"use strict";
import fs from "node:fs";
import * as G from "./lplc2Growth.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

// 1. the registration's own numbers
const g = G.GROWTH153;
ok("1 the knobs, their grids, the exponents and the bar are Part 153's",
   g.fits === 5 && g.held === 3 && g.expoNow === 2 && g.circleBar === 1.13 && g.worseMs === 1
   && same(g.expos, [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3]) && same(Object.keys(g.knobs), ["reach", "overlap", "lpiWeight", "tangentialWeight"])
   && same(g.knobs.reach, [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1]) && same(g.knobs.overlap, [0.5, 0.75, 1, 1.25, 1.5])
   && same(g.knobs.lpiWeight, [0, 0.25, 0.5, 0.75, 1, 1.5, 2]) && same(g.knobs.tangentialWeight, [0, 0.25, 0.5, 0.75, 1, 1.5, 2])
   && same(g.steps, O.STEPS151) && g.band === O.ONSET151.band && g.silent === O.SILENT151,
   `${g.expos.length} exponents, ${Object.keys(g.knobs).length} knobs, bar ${g.fits}`);

// 2. the settings: every grid once, the model as it stands first and only once
const list = G.settings153(), ones = list.filter((s) => s.f === 1);
ok("2 settings153 is the four grids with everything else as it stands, the model as it stands kept once and first",
   list.length === 23 && list[0].knob === "as it stands" && ones.length === 1 && Object.entries(G.AS_IT_STANDS).every(([, v]) => v === 1)
   && Object.entries(g.knobs).every(([k, grid]) => grid.filter((f) => f !== 1).every((f) => list.some((s) => s.knob === k && s.f === f && s.at[k] === f && Object.entries(s.at).every(([q, v]) => q === k || v === 1))))
   && list.slice(1).every((s) => Object.keys(g.knobs).includes(s.knob)),
   `${list.length} settings`);

// 3. the output: rectified, the multiplication itself at 2, the sum itself at 1
const xs = [1e-7, 0.5, 1, 1.5, 3, 7.5, 1e6, 6.825e10];
const SRC = fs.readFileSync(new URL("./lplc2Growth.mjs", import.meta.url), "utf8");
ok("3b the registered exponent is written as the multiplication itself, not left to Math.pow (V8's is exact at 2; the ECMAScript standard does not require it, so the special case is the guarantee on another engine)",
   /p === 2 \? s \* s/.test(SRC) && /p === 1 \? s/.test(SRC), SRC.includes("p === 2 ? s * s") ? "the special case is there" : "MISSING");
ok("3 out153 rectifies at 0 and is s*s at 2 and s at 1, to the bit",
   xs.every((s) => G.out153(s, 2) === s * s && G.out153(s, 1) === s && G.out153(-s, 2) === 0 && G.out153(-s, 0.5) === 0)
   && G.out153(0, 2) === 0 && Math.abs(G.out153(4, 0.5) - 2) < 1e-12 && G.out153(2, 3) === 8,
   `at 6.825e10: ${G.out153(6.825e10, 2)}`);

// 4. the cell as it stands is Part 151's, and each knob moves what it says
const armsFor = (f) => Object.fromEntries(["+x", "-x", "+y", "-y"].map((a, i) => [a, { layer: i + 1, offset: 8 + i, radius: 12 + i }]));
const arms = armsFor(), FIELD = 46.9;
const flat = (o) => JSON.stringify({ M: Object.fromEntries(Object.entries(o.M).map(([a, l]) => [a, Array.from(l)])), lpi: o.opts.lpi.weight, tan: o.opts.tangential.weight, terr: Object.fromEntries(Object.entries(o.opts.lpi.territories).map(([a, l]) => [a, Array.from(l)])) });
const stands = G.cellOptionsFor153(arms, FIELD), part151 = P.cellOptionsWith({ arms, field: FIELD });
const smaller = G.cellOptionsFor153(arms, FIELD, { ...G.AS_IT_STANDS, reach: 0.5 }), wider = G.cellOptionsFor153(arms, FIELD, { ...G.AS_IT_STANDS, overlap: 1.5 });
const noLpi = G.cellOptionsFor153(arms, FIELD, { ...G.AS_IT_STANDS, lpiWeight: 0 }), twiceTan = G.cellOptionsFor153(arms, FIELD, { ...G.AS_IT_STANDS, tangentialWeight: 2 });
let knobError = null; try { G.cellOptionsFor153(arms, FIELD, { nonesuch: 1 }); } catch (e) { knobError = e.message; }
const scaled = G.armsScaled153(arms, 0.5);
ok("4 the model as it stands is Part 151's cell to the bit; reach scales every arm's offset and radius, overlap the field, and the two weights their own",
   flat(stands) === flat(part151) && stands.opts.lpi.weight === P.KNOBS63.knobs.lpiWeight && stands.opts.tangential.weight === P.KNOBS63.knobs.tangentialWeight
   && Object.values(scaled).every((q, i) => q.offset === (8 + i) * 0.5 && q.radius === (12 + i) * 0.5 && q.layer === i + 1)
   && flat(smaller) !== flat(stands) && flat(smaller) === flat(P.cellOptionsWith({ arms: scaled, field: FIELD }))
   && flat(wider) === flat(P.cellOptionsWith({ arms, field: FIELD * 1.5 })) && noLpi.opts.lpi.weight === 0 && noLpi.opts.tangential.weight === P.KNOBS63.knobs.tangentialWeight
   && twiceTan.opts.tangential.weight === 2 * P.KNOBS63.knobs.tangentialWeight && twiceTan.opts.lpi.weight === P.KNOBS63.knobs.lpiWeight
   && /no knob named "nonesuch"/.test(String(knobError)),
   `lpi ${stands.opts.lpi.weight}, tangential ${stands.opts.tangential.weight}; ${String(knobError).slice(0, 40)}`);
ok("4c the model's own two weights are 1, which is the only reason a factor and an absolute value cannot be told apart here (a break that drops the multiplication is equivalent while they are)",
   P.KNOBS63.knobs.lpiWeight === 1 && P.KNOBS63.knobs.tangentialWeight === 1, `lpi ${P.KNOBS63.knobs.lpiWeight}, tangential ${P.KNOBS63.knobs.tangentialWeight}`);
let armError = null; try { G.armsScaled153({ "+x": { x: 1, y: 2, radius: 3 }, "-x": {}, "+y": {}, "-y": {} }, 1); } catch (e) { armError = e.message; }
let factorError = null; try { G.armsScaled153(arms, 0); } catch (e) { factorError = e.message; }
ok("4b armsScaled153 refuses a measured arm and a factor at or below 0", /not a rule arm/.test(String(armError)) && /above 0/.test(String(factorError)), `${String(armError).slice(0, 36)} | ${String(factorError).slice(0, 36)}`);

// 5c. a course built by hand, where the two windows, the frames layer 1 gave no maps for and the cells' own order are all visible
const DT = P.POP.step, B0 = g.band[0];
const byRule = (sums, has, holdEnd, lastK, expo, b) => {   // the calcium's rule again, by hand: the windows are what is under test, not calcium151
    let c = 0, hold = 0, move = 0, end = 0;
    for (let k = 0; k < sums.length; k++) {
        if (!has[k]) continue;
        const y = sums[k] > 0 ? (expo === 2 ? sums[k] * sums[k] : expo === 1 ? sums[k] : Math.pow(sums[k], expo)) : 0;
        c = c * Math.exp(-DT / b.tau) + y * DT;
        if (k < holdEnd) { if (c > hold) hold = c; } else if (c > move) move = c;
        if (k === lastK) end = c;
    }
    return { hold, move, end };
};
const hand = { n: 6, has: Uint8Array.from([1, 1, 0, 1, 1, 1]), hold: [1, 3], last: 4, s: [Float64Array.from([2, 3, 7, 4, 5, 6]), Float64Array.from([1, 1, 7, 1, 1, 1])] };
const got1 = G.peaks153(hand, 1, B0), want1 = [0, 1].map((i) => byRule(Array.from(hand.s[i]), hand.has, hand.hold[1], hand.last, 1, B0));
const got2 = G.peaks153(hand, 2, B0), want2 = [0, 1].map((i) => byRule(Array.from(hand.s[i]), hand.has, hand.hold[1], hand.last, 2, B0));
const order = { n: 1, has: Uint8Array.from([1]), hold: [1, 1], last: 0, s: [Float64Array.from([1e8]), Float64Array.from([1]), Float64Array.from([1])] };
const skipped = { n: 2, has: Uint8Array.from([1, 0]), hold: [1, 1], last: 0, s: [Float64Array.from([3, 9])] };
ok("5c peaks153 takes the hold window up to but not including its last frame, the end at the motion's last frame, and nothing at all from a frame layer 1 gave no maps for",
   [0, 1].every((i) => got1.hold[i] === want1[i].hold && got1.move[i] === want1[i].move && got1.end[i] === want1[i].end
       && got2.hold[i] === want2[i].hold && got2.move[i] === want2[i].move && got2.end[i] === want2[i].end)
   && got1.hold[0] > 0 && got1.move[0] > got1.hold[0] && got1.end[0] > 0 && got1.end[0] !== got1.move[0],
   `hold ${got1.hold[0].toPrecision(6)} = ${want1[0].hold.toPrecision(6)}, move ${got1.move[0].toPrecision(6)}, end ${got1.end[0].toPrecision(6)}`);
ok("5d trace153 adds the cells in their own order (1e16 + 1 + 1 is 1e16 forwards and 1e16 + 2 backwards) and gives 0 for a frame with no maps",
   G.trace153(order, 2)[0] === 1e16 && G.trace153(order, 2)[0] !== 1e16 + 2 && same(G.trace153(skipped, 2), [9, 0]),
   `${G.trace153(order, 2)[0]} ; ${G.trace153(skipped, 2).join(", ")}`);

// 5. the kept sums are centred151's numbers, bit for bit, at the registered exponent
try {
// two cells at different places, so a sum taken in the wrong order or a cell read in another's window shows
const W = 100, cells = [O.compile151(P.cellOptionsWith({}), 0, 0, W), O.compile151(P.cellOptionsWith({}), 4, -3, W)];
const stim = O.stimulus151("5 to 20", { W, holdS: 0.02, afterS: 0.01 }), B = g.band[0];
const theirs = O.centred151(stim, cells, [{ form: null, g: 0, calcium: g.band }], { W })[0];
const course = G.course153(stim, cells, { W });
const mine = g.band.map((b) => G.peaks153(course, g.expoNow, b));
ok("5 course153 and peaks153 give centred151's hold, move and end for every calcium, bit for bit",
   mine.every((o, q) => [0, 1].every((i) => o.hold[i] === theirs[q].hold[i] && o.move[i] === theirs[q].move[i] && o.end[i] === theirs[q].end[i]))
   && mine[0].move[0] > 0 && mine[0].move[1] > 0 && mine[0].move[0] !== mine[0].move[1] && course.n === stim.n && course.has.some((x) => x === 1) && course.s.length === 2,
   `${stim.n} frames, two cells move ${mine[0].move[0].toPrecision(6)}, ${mine[0].move[1].toPrecision(6)} = ${theirs[0].move[0].toPrecision(6)}, ${theirs[0].move[1].toPrecision(6)}`);
const other = G.peaks153(course, 1, B);
ok("5b another exponent moves the numbers (the kept sums are read again, not cached)", other.move[0] !== mine[0].move[0] && other.move[0] > 0, `p 1 move ${other.move[0].toPrecision(6)}`);

// 6. the kept sums are population151's trace, bit for bit
const tl = { n: 24, theta: (k) => 10 + 2 * k };
const trace151 = O.population151(tl, cells, [{ form: null, g: 0 }], { W, frameOf: (k) => P.discFrame(tl.theta(k), W) })[0];
const trace = G.trace153(G.course153(tl, cells, { W, frameOf: (k) => P.discFrame(tl.theta(k), W) }), g.expoNow);
ok("6 trace153 gives population151's per-frame sum, bit for bit", same(trace, trace151) && trace.some((x) => x > 0), `${trace.length} frames, largest ${Math.max(...trace).toPrecision(6)}`);

// 7. a growth's end and circle as a per cent of the growing disc
const grow = G.course153(O.stimulus151("grow", { W, holdS: 0.02, afterS: 0.01 }), cells, { W });
const at = G.endsAt153(grow, [course], g.expoNow, B), byHand = G.peaks153(course, g.expoNow, B), gp = G.peaks153(grow, g.expoNow, B);
ok("7 endsAt153 is each cell's end and hold over its own peak to the growing disc, in per cent",
   at.ends.length === 1 && Math.abs(at.ends[0] - 50 * ((byHand.end[0] / gp.move[0]) + (byHand.end[1] / gp.move[1]))) < 1e-12 && Math.abs(at.circles[0] - 50 * ((byHand.hold[0] / gp.move[0]) + (byHand.hold[1] / gp.move[1]))) < 1e-12 && at.noAnswer === 0 && at.grow.length === 2,
   `end ${at.ends[0].toPrecision(6)} %, circle ${at.circles[0].toPrecision(6)} %`);
const sil = G.silentAt153([course], gp.move, g.expoNow, B, { ...g, silent: ["b"] });
ok("7b silentAt153 names each stimulus and divides by the same growing disc", Object.keys(sil).join() === "b" && Math.abs(sil.b - 50 * ((byHand.move[0] / gp.move[0]) + (byHand.move[1] / gp.move[1]))) < 1e-12, `b ${sil.b.toPrecision(6)} %`);
} catch (e) { ok("5 to 7b the stimulus-driven rows ran to their end", false, String((e && e.message) || e).slice(0, 160)); }

// 8. the fly's four, read from the figure's own file and in the registered order
const figure = { expansionEndPct: { "5 to 20": 40.44, "20 to 40": 82.66, "40 to 60": 42.46, "60 to 80": 1.98 } };
let flyError = null; try { G.flyEnds153({ expansionEndPct: { "5 to 20": 1, "20 to 40": 2 } }); } catch (e) { flyError = e.message; }
let orderError = null; try { G.flyEnds153({ expansionEndPct: { "20 to 40": 82.66, "5 to 20": 40.44, "40 to 60": 42.46, "60 to 80": 1.98 } }); } catch (e) { orderError = e.message; }
ok("8 flyEnds153 is the figure's four growths in Part 153's order, and refuses any other set, the same four in another order included", same(G.flyEnds153(figure), [40.44, 82.66, 42.46, 1.98]) && /not the registered/.test(String(flyError)) && /not the registered/.test(String(orderError)), `${String(flyError).slice(0, 48)} | reordered: ${String(orderError).slice(0, 48)}`);

// 9. the words turn at their bars
const fly4 = [40.44, 82.66, 42.46, 1.98], off = (d) => fly4.map((x) => x + d);
ok("9 FITS at a root-mean-square miss of 5.0 and not at a hair more; the circles are ANSWERED above 1.13 %",
   G.readEnds153(off(5), fly4).word === "FITS" && G.readEnds153(off(5.0001), fly4).word === "DOES NOT FIT" && Math.abs(G.readEnds153(off(5), fly4).miss - 5) < 1e-9
   && G.readCircles153([0, 1.13, 0, 0]).word === "STILL EMPTY" && G.readCircles153([0, 1.1301, 0, 0]).word === "ANSWERED" && G.readCircles153([0, 0, 0, 0]).most === 0
   && Math.abs(G.readEnds153([6.52, 75.2, 16.85, 0.06], fly4).miss - 21.60) < 0.01 && G.readEnds153([6.52, 75.2, 16.85, 0.06], fly4).word === "DOES NOT FIT",
   `the model as it stands misses by ${G.readEnds153([6.52, 75.2, 16.85, 0.06], fly4).miss.toFixed(2)}`);

// 10. the best row, and a knob's own arm
const rows = [
    { knob: "as it stands", f: 1, expo: 2, member: 0, miss: 20.56, ends: fly4 }, { knob: "reach", f: 0.5, expo: 2, member: 0, miss: 9, ends: fly4 },
    { knob: "reach", f: 0.6, expo: 2, member: 0, miss: 4, ends: fly4 }, { knob: "reach", f: 0.6, expo: 1, member: 0, miss: 2, ends: fly4 },
    { knob: "overlap", f: 1.5, expo: 2, member: 0, miss: 11, ends: fly4 },
];
const picked = G.pickBest153(rows), arm = G.armRows153(rows, "reach");
ok("10 pickBest153 takes the smallest miss over all and per knob; armRows153 is one knob's own grid at the registered exponent, with the model as it stands at f = 1",
   picked.best.miss === 2 && picked.byKnob.reach.miss === 2 && picked.byKnob.overlap.miss === 11 && picked.byKnob["as it stands"].miss === 20.56
   && arm.length === 3 && arm.map((r) => r.f).join() === "0.5,0.6,1" && arm.every((r) => r.knob === "reach" && r.expo === 2)
   && G.armRows153(rows, "lpiWeight").length === 1,
   `best ${picked.best.knob} ${picked.best.f} at p ${picked.best.expo}; the reach arm ${arm.map((r) => r.f).join(", ")}`);
let noRows = null; try { G.pickBest153([]); } catch (e) { noRows = e.message; }
ok("10b pickBest153 refuses an empty list", /no rows/.test(String(noRows)), String(noRows).slice(0, 40));

// 11. the verdict's words
const v1 = G.verdict153({ single: { knob: "reach", f: 0.6, expo: 2, miss: 4, word: "FITS" }, pair: { miss: 2, word: "FITS" }, silence: "SILENCE KEPT", timing: "KEPT", circles: "STILL EMPTY" });
const v3 = G.verdict153({ single: { knob: "as it stands", f: 1, expo: 0.25, miss: 12.33, word: "DOES NOT FIT" }, pair: { miss: 12.1, word: "DOES NOT FIT" }, silence: "NOT RUN", timing: "NOT RUN", circles: "NOT RUN" });
const v2 = G.verdict153({ single: { knob: "reach", f: 0.6, expo: 2, miss: 9, word: "DOES NOT FIT" }, pair: { miss: 7, word: "DOES NOT FIT" }, silence: "SILENCE LOST", timing: "LOST", circles: "ANSWERED" });
ok("11 the verdict reads as Part 153 registered it, says NO SINGLE KNOB FITS when none does, and names the exponent when the best arm is the geometry as it stands",
   v1 === "ENDS: REACH AT 0.6 FITS (miss 4.00); TWO AT ONCE: FITS (miss 2.00); SILENCE SILENCE KEPT; TIMING KEPT; CIRCLES STILL EMPTY"
   && /^ENDS: NO SINGLE KNOB FITS \(best REACH AT 0\.6, miss 9\.00\); TWO AT ONCE: DOES NOT FIT \(miss 7\.00\)/.test(v2)
   && /^ENDS: NO SINGLE KNOB FITS \(best THE OUTPUT'S EXPONENT AT 0\.25, miss 12\.33\)/.test(v3), v3.slice(0, 80));

// 12. the report reads a run of the round's own shape
const madeRows = [];
for (const s of [{ knob: "as it stands", f: 1 }, { knob: "reach", f: 0.6 }, { knob: "overlap", f: 1.5 }, { knob: "lpiWeight", f: 0 }, { knob: "tangentialWeight", f: 0 }])
    for (const expo of g.expos) g.band.forEach((_, member) => madeRows.push({ knob: s.knob, f: s.f, expo, member, ends: off(expo === 1 && s.knob === "reach" ? 1 : 9), circles: [0, 0, 0, 0], noAnswer: 0 }));
const run = { counted: 83, settings: 5, checked: "x", asItStands: { ends: [6.52, 75.2, 16.85, 0.06], circles: [0, 0, 0, 0] }, rows: madeRows,
    heldOut: [{ knob: "reach", f: 0.6, expo: 1, miss: 1, ends: off(1), circles: [0, 0, 0, 0], silent: { b: 0, d: 0, e: 0, g: 0, i: 0 }, silence: "SILENCE KEPT", timingMiss: 0.002, timingWithout: 0.003, timing: "KEPT" }] };
const lines = G.report153(run, { cells: figure });
ok("12 the report names the fly's four, the model as it stands, every knob's best, the two at once, the held-out readings and the verdict",
   lines.length >= 9 && /83 cells, 5 knob settings x 10 exponents x 5 calciums = 250 readings/.test(lines[0]) && /THE FLY'S CELLS end the four growths at 40.44, 82.66/.test(lines[1])
   && lines.some((l) => /THE OUTPUT'S EXPONENT: best p/.test(l)) && lines.some((l) => /REACH: best f 0.6/.test(l)) && lines.some((l) => /TWO AT ONCE \(two free constants against four numbers\)/.test(l))
   && lines.some((l) => /HELD OUT, p 1 reach 0.6/.test(l)) && lines.some((l) => /^VERDICT: ENDS: /.test(l)) && lines.some((l) => /^THE BAND: /.test(l)),
   lines.find((l) => /^VERDICT/.test(l)) || "no verdict line");

// 13. no export is left unnamed (definitionGates asks this of every library)
const named = ["GROWTH153", "AS_IT_STANDS", "settings153", "flyEnds153", "armsScaled153", "cellOptionsFor153", "out153", "course153", "peaks153", "trace153", "endsAt153", "silentAt153", "readEnds153", "readCircles153", "pickBest153", "armRows153", "verdict153", "report153"];
const exported = Object.keys(G).sort();
ok("13 every export of brain/lplc2Growth.mjs is named here", same(exported, named.slice().sort()), `${exported.length} exports: ${exported.join(", ")}`);

console.log(fails ? `lplc2Growth-selfcheck: ${fails} FAILED` : "lplc2Growth-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);

// SABOTAGED 2026-12-24 in scratch worktrees, 25 ways, 24 red BY NAME (the row that caught each is named):
//   the registration: the bar raised until the model as it stands fits (1, 9); the exponent grid without the model's own 2 (1); the reach grid past the window (1);
//     every setting changing all four knobs at once (2); the model as it stands put in every grid (2); the figure's four growths taken in any order (8)
//   the output: not rectified (3, 5); the registered exponent made the sum itself (3, 5, 5b, 6); the registered exponent left to Math.pow (3b)
//   the kept sums: the hold window one frame too long (5c); the end taken at the last frame of all (5); a frame with no maps not skipped in the calcium (5c);
//     the trace's cells added in the other order (5d); the trace keeping the frames with no maps (5d); the ends divided by the growing disc's HOLD (5, by the
//     wrapper after it threw); a silent stimulus divided by its own peak (7b)
//   the cell: the reach scaling the radius alone (4); the overlap ignored (4); a knob nobody registered accepted (4)
//   the readings: the circles answered at the bar itself (9); the best taken as the last of a tie (12); a knob's arm not held to the registered exponent (10);
//     the verdict saying FITS whatever the word (11); the report without its verdict line (12)
// FIVE WENT 0 RED AT FIRST, which is a finding about these rows and not a pass: the registered exponent through Math.pow (V8's is exact at 2), the hold window one
//   frame too long, a frame with no maps not skipped, the trace's order, and the trace keeping those frames -- the first because only the source text can show it,
//   the rest because one cell and a real stimulus hide them (at the first moving frame the disc has grown 0.02 degrees and the cell still answers nothing). Rows 3b,
//   5c and 5d were written for them, with courses built by hand and three cells whose sums are 1e8, 1 and 1, and all five are red by name now.
// ONE IS EQUIVALENT and is logged rather than chased: taking the two weight knobs as absolute values instead of as factors on the cell's own weights changes nothing
//   while those weights are 1, which they are (row 4c says so out loud, so the day they move the row is what fails).
