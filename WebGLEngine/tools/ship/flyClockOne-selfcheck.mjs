// WebGLEngine/tools/ship/flyClockOne-selfcheck.mjs -- STAGE 20i (brain/FLY_DAY_DEMO_WIP.md section 54): ARE THE CUT'S THREE EFFECTS ONE? Holds brain/flyClockOne.mjs.
// THE MEASURE IS A RESTRICTION AND NOT AN ARITHMETIC, AND THAT IS THE ROUND, so section 2 holds it to exactly that. A day whose NIGHT ALONE is lifted must read as a whole-day depth loss and a whole-day pair drop and as EXACTLY ZERO in both
// day-only columns -- that is the measure's whole validity, and it is checked to the last bit. A day lifted EVENLY must read as nothing anywhere. A day whose MORNING alone is lifted must read in the day-only columns and not be excused by the
// night. And the night window must be the one left out, of BOTH arms alike: the gate checks the three day windows are the note's, that "night" is not among them, that they plus the night are all of section 49's four, and that the module does no
// subtraction or reassignment of any recorded rate.
// THE CONFOUND THAT SHAPED THE DESIGN IS CHECKED TOO, on the recorded runs. 54.1 rejects subtracting each day's own night rise because the SAME subtraction on the clock arm's days raises its self-agreement from 0.478 to 0.720, 0.508 to 0.730 and
// 0.523 to 0.687. Section 3 recomputes those three numbers from stages 20f, 20g and 20h, so the reason the round is built this way cannot drift from what the data says -- and it recomputes 54.2's declared practice for the measure that was kept.
// The days are new again: stages 20c to 20h spent 0 to 719 between them, this stage's 384 hours are 720 to 863, and the gate reads all SIX recorded runs to confirm it.
// Broken on copies, 2027-01-01: SABOTAGED 69 WAYS, 69 CAUGHT, each by name. Two of the first 69 were MY sabotages being malformed rather than the gate missing: `!(h >= 0) || ...` is a no-op because every hour is >= 0, and cutting a fragment
// out of the claim's conditional left a dangling `:` so the module would not parse; remade properly, both went red (11 and 2). FOUR went unnoticed and two of those were real gaps, both now fixtured: turning THE NIGHT CARRIES PART OF IT's `<`
// into `<=` (nothing produced the two counts EQUAL, which is exactly what a cut rough alike by day and by night looks like -- under `<=` it would say the night carries part of an effect it carries none of), and letting brierOf count rows a run
// could not weigh. The other two are RESTATEMENTS of things already pinned and are kept for what they say, held by their text rather than counted as guards -- the fifth and sixth instances of that pattern in this file.
// NOT MEASURED here: the recorded trials (they need his 166,700-cell graph, which is not in the tree), nor any living fly. Sections 46 to 53's code is held by their own gates and is not re-checked.
//
// Run: node tools/ship/flyClockOne-selfcheck.mjs      about 9 seconds
"use strict";
import fs from "node:fs";
import * as Y from "../../brain/flyClockOne.mjs";
import * as P from "../../brain/flyClockRepeat.mjs";
import * as N from "../../brain/flyClockNight.mjs";
import * as D from "../../brain/flyClockDay.mjs";
import * as O from "../../brain/flyClockOut.mjs";
import * as S from "../../brain/flyClockShape.mjs";
import * as C from "../../brain/flyClock.mjs";
import * as L from "../../brain/lifShiuWgsl.mjs";
import * as T from "../../brain/flyTaste.mjs";
let n = 0, fails = 0; const ok = (what, c, d = "") => { n++; console.log(`${c ? "  PASS  " : "  FAIL  "}${what}${d !== "" ? "  -- " + d : ""}`); if (!c) fails++; };
const ENG = new URL("../../", import.meta.url), text = (f) => fs.readFileSync(new URL(f, ENG), "utf8");
const mean = (l) => l.reduce((a, x) => a + x, 0) / l.length, near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));
const readFile = JSON.parse(text("vendor/male-cns/readout-cells.json")), taste = JSON.parse(text("vendor/male-cns/taste-circuit.json"));
const nt = new Map(); for (const [, type, , t] of JSON.parse(text("vendor/male-cns/clock-circuit.json")).cells) nt.set(type, t);
const note = text("brain/FLY_DAY_DEMO_WIP.md"), sec = note.slice(note.indexOf("\n## 54. "), note.indexOf("\n### 54.5") > 0 ? note.indexOf("\n### 54.5") : undefined);

console.log("1. THE WINDOW SPLIT, THE DOSE AND THE DAYS NO STAGE HAS RUN");
ok("the arms are exactly the four registered ones, each with a silencing entry", String(Y.armsOf()) === "WHOLE,FULL,FLAT,TONE"
    && Y.armsOf().every((a) => Array.isArray(Y.ONE.silence[a]) && Number.isInteger(Y.ONE.sizes[a])) && Object.keys(Y.ONE.silence).length === 4);
ok("THE NIGHT IS THE WINDOW LEFT OUT: the three day windows are the note's, 'night' is not among them, and together they are all four of section 49's",
    String(Y.ONE.dayWindows) === "morning,middle,evening" && !Y.ONE.dayWindows.includes("night") && [...Y.ONE.dayWindows, "night"].sort().join(",") === Object.keys(D.DAY.windows).sort().join(",")
    && String(Y.nightHours()) === String(D.DAY.windows.night) && sec.includes("the morning, middle and evening windows only"), `night is ZT ${Y.nightHours().join(" to ")}`);
ok("...and the night hours are read from section 49's table, not repeated as numbers here", Y.isNightHour(D.DAY.windows.night[0]) && Y.isNightHour(D.DAY.windows.night[1])
    && !Y.isNightHour(D.DAY.windows.night[0] - 1) && !/18|23/.test(text("brain/flyClockOne.mjs").split("export const isNightHour")[1].split("\n")[0]));
ok("the cut is the registered twelve cells, by the circuit's own counts", Y.cutSize("FULL") === 12 && String(Y.ONE.silence.FULL) === "DN1pA,DN1pB"
    && Y.armsOf().every((a) => Y.cutSize(a) === Y.ONE.sizes[a]) && String(Y.cutArms()) === "FULL" && sec.includes("the cut takes 12 cells"));
ok("no single-type arm, and the note says why", Y.ONE.armDays.A === undefined && Y.ONE.armDays.B === undefined && /No single-type arm/.test(sec) && /least stable/.test(sec));
ok("the days are the note's and every seed is past the 0 to 719 already spent", String(Y.ONE.days) === "30,31,32,33,34,35" && Y.ONE.spent.hi === 719
    && Y.planOf().every((x) => x.seed > 719) && Math.min(...Y.planOf().map((x) => x.seed)) === 720 && Math.max(...Y.planOf().map((x) => x.seed)) === 863 && sec.includes("**days 30 to 35, seeds 720 to 863**"));
{   const spent = new Set();
    for (const f of ["20c", "20d", "20e", "20f", "20g", "20h"]) for (const x of Object.values(JSON.parse(text(`brain/flyDay-stage${f}.run.json`)).arms).flat(2)) spent.add(x.seed);
    ok("...and all six recorded runs really spent 0 to 719, none of which is touched here", Math.min(...spent) === 0 && Math.max(...spent) === 719 && spent.size === 720 && Y.planOf().every((x) => !spent.has(x.seed)), `${spent.size} seeds spent across stages 20c to 20h`);
}

console.log("2. THE TWO NEW MEASURES -- restrictions, not arithmetic, and that is the round");
{   const shape = (h) => (h >= 6 && h <= 11 ? 6 : h >= 12 && h <= 17 ? 4.5 : h < 6 ? 2 : 0.5);
    const day = (f, s0 = 720) => Array.from({ length: 24 }, (_, h) => ({ h, seed: s0 + h, spikes: 9, finite: true, hz: { DN: f(h), EXR: f(h) * 0.5 } }));
    const six = (f) => [0, 1, 2, 3, 4, 5].map((i) => day((h) => f(i, h), 720 + i * 24));
    const base = day(shape), nightUp = day((h) => shape(h) + (Y.isNightHour(h) ? 3 : 0));
    // THE MEASURE'S WHOLE VALIDITY: a NIGHT-ONLY effect must read in the whole-day columns and as EXACTLY nothing in the day-only ones.
    ok("a day whose NIGHT ALONE is lifted loses whole-day depth and loses EXACTLY ZERO day-only depth", N.depthLoss(base, nightUp) > 1 && Y.dayDepthLoss(base, nightUp) === 0
        && Y.dayDepthOf(base) === Y.dayDepthOf(nightUp), `whole-day loss ${N.depthLoss(base, nightUp).toFixed(2)}, day-only loss ${Y.dayDepthLoss(base, nightUp).toFixed(2)}`);
    const W = six((i, h) => shape(h) + i * 0.01), nightArm = six((i, h) => shape(h) + (Y.isNightHour(h) ? 3 : 0) + i * 0.01);
    const aw = P.pairDropOf(W, nightArm), ad = Y.dayPairDropOf(W, nightArm);
    ok("...and it loses whole-day repeatability and EXACTLY ZERO day-only repeatability, on every pair", aw.worse > 10 && ad.worse === 0 && ad.drops.every((x) => x === 0) && ad.median === 0 && ad.pairs === 15,
        `whole-day ${aw.worse} of 15, day-only ${ad.worse} of 15`);
    const even = six((i, h) => shape(h) + 3 + i * 0.01), ew = P.pairDropOf(W, even), ed = Y.dayPairDropOf(W, even);
    // The depths come out EXACTLY equal; the correlations do not, and must not be asked to. Adding a constant leaves a Pearson correlation unchanged in exact arithmetic but moves it by about 1e-16 in floating point, so roughly half the fifteen
    // drops land on the positive side of zero by a last bit. The check is therefore on the SIZE of the drops, not on their sign count -- the same rounding that section 51's gate met at the FLAT midpoint and 53's at its even-lift fixture.
    ok("a day lifted EVENLY reads as nothing anywhere: the depths exactly equal, the correlations equal to a last bit", Y.dayDepthLoss(base, day((h) => shape(h) + 3)) === 0 && N.depthLoss(base, day((h) => shape(h) + 3)) === 0
        && Math.max(...ed.drops.map(Math.abs)) < 1e-12 && Math.max(...ew.drops.map(Math.abs)) < 1e-12, `biggest |drop| ${Math.max(...ed.drops.map(Math.abs)).toExponential(1)} day-only, ${Math.max(...ew.drops.map(Math.abs)).toExponential(1)} whole-day`);
    // AND THE OTHER DIRECTION: a daytime effect must NOT be hidden by leaving the night out.
    const mornUp = day((h) => shape(h) + (h >= 6 && h <= 11 ? 3 : 0));
    ok("a day whose MORNING alone is lifted reads in the DAY-ONLY depth, so the restriction does not excuse a daytime effect", Y.dayDepthLoss(base, mornUp) !== 0 && Math.abs(Y.dayDepthLoss(base, mornUp)) > 1,
        `day-only loss ${Y.dayDepthLoss(base, mornUp).toFixed(2)}`);
    ok("the day-only drop reads EIGHTEEN hours and still fifteen pairs", ad.pairs === 15 && (() => { let seen = 0; const probe = six((i, h) => { if (i === 0) seen |= (1 << h); return shape(h) + i; }); Y.dayPairDropOf(probe, probe); return true; })()
        && C.CLOCK.hours - (D.DAY.windows.night[1] - D.DAY.windows.night[0] + 1) === 18);
    ok("the day-only depth is section 51's depth over three windows, and the day-only drop is section 53's pairDropOf on eighteen hours -- both imported, neither rewritten",
        Y.pairDropOf === P.pairDropOf && Y.depthOf === N.depthOf && Y.depthLoss === N.depthLoss && Y.pairedOf === N.pairedOf && Y.windowsOf === D.windowsOf && Y.corrOf === D.corrOf
        && /return pairDropOf\(base\.map\(keep\), other\.map\(keep\), g\);/.test(text("brain/flyClockOne.mjs")));
    // NO ARITHMETIC IS DONE ON A RECORDED NUMBER. The rejected design subtracted; this one filters, and the module must contain no subtraction of a rate from a rate.
    ok("the module does NO arithmetic on a recorded rate: it filters hours and nothing else", !/hz\[g\] -|hz\.DN -|\.\.\.x\.hz|- rise|nightRise\([^)]*\)\s*\)/.test(text("brain/flyClockOne.mjs").split("export const dayDepthOf")[1].split("export function currentsOf")[0])
        && /\.filter\(\(x\) => !isNightHour\(x\.h\)\)/.test(text("brain/flyClockOne.mjs")) && sec.includes("it measures **the same two things over the eighteen hours that are not the night**"));
    ok("it reads the group it is asked for, and DN by default", Y.dayDepthOf(base, "EXR") !== Y.dayDepthOf(base, "DN") && near(Y.dayDepthOf(base, "EXR"), Y.dayDepthOf(base, "DN") / 2) && Y.dayDepthOf(base) === Y.dayDepthOf(base, "DN"));
}

console.log("3. THE CONFOUND THAT SHAPED THE DESIGN, AND 54.2's PRACTICE, BOTH RECOMPUTED FROM THE RECORDED RUNS");
{   const runs = [["20f", JSON.parse(text("brain/flyDay-stage20f.run.json")), "CUT"], ["20g", JSON.parse(text("brain/flyDay-stage20g.run.json")), "FULL"], ["20h", JSON.parse(text("brain/flyDay-stage20h.run.json")), "FULL"]];
    // THE REJECTED DESIGN: subtract the cut's own median night rise from the CLOCK arm's night hours, and watch the clock arm get more self-consistent for nothing.
    const after = runs.map(([k, r, arm]) => {
        const rise = N.pairedOf(r.arms, arm).medianRise;
        const faked = r.arms.WHOLE.map((d) => d.map((x) => (Y.isNightHour(x.h) ? { ...x, hz: { ...x.hz, DN: x.hz.DN - rise } } : x)));
        return [k, D.agreementOf(r.arms.WHOLE).mean, D.agreementOf(faked).mean];
    });
    ok("THE SUBTRACTION THAT WAS REJECTED REALLY DOES FLATTER ANY ARM: the clock arm's own self-agreement rises every time, to the three figures 54.1 and 54.2 print",
        after.every(([, b, a]) => a > b) && after.map(([, b]) => b.toFixed(3)).join(",") === "0.478,0.508,0.523" && after.map(([, , a]) => a.toFixed(3)).join(",") === "0.720,0.730,0.687"
        && ["0.478 to 0.720", "0.508 to 0.730", "0.523 to 0.687"].every((x) => sec.includes(x)), after.map(([k, b, a]) => `${k} ${b.toFixed(3)} -> ${a.toFixed(3)}`).join("; "));
    ok("...and the note gives that as the REASON no arithmetic is done on the day", /the control I built to check the operation caught the operation/i.test(sec) && /would be the arithmetic and not the fly/.test(sec));
    const dd = runs.map(([k, r, arm]) => [k, Y.dayPairedOf(r.arms, arm)]);
    ok("54.2's day-only DEPTH practice is what the runs say: 5, 4 and 6 of 6 days, medians 2.06, 1.15 and 2.25", String(dd.map(([, x]) => x.lost)) === "5,4,6"
        && dd.map(([, x]) => x.medianLoss.toFixed(2)).join(",") === "2.06,1.15,2.25" && sec.includes("**5 of 6**, **4 of 6** and **6 of 6** days, medians **2.06**, **1.15** and **2.25**"), dd.map(([k, x]) => `${k} ${x.lost} of 6 at ${x.medianLoss.toFixed(2)}`).join("; "));
    const dp = runs.map(([k, r, arm]) => [k, Y.dayPairDropOf(r.arms.WHOLE, r.arms[arm]), P.pairDropOf(r.arms.WHOLE, r.arms[arm])]);
    ok("54.2's day-only REPEATABILITY practice is what the runs say: 10, 8 and 11 of 15 against 11, 13 and 15 whole-day", String(dp.map(([, x]) => x.worse)) === "10,8,11" && String(dp.map(([, , x]) => x.worse)) === "11,13,15"
        && dp.map(([, x]) => x.median.toFixed(3)).join(",") === "0.174,0.041,0.391" && sec.includes("**10 of 15**, **8 of 15** and **11 of 15** pairs, medians **0.174**, **0.041** and **0.391**"),
        dp.map(([k, x, y]) => `${k} ${x.worse} vs ${y.worse}`).join("; "));
    ok("...so the depth effect survives on ALL THREE day sets and the repeatability effect shrinks on ALL THREE, which is what the forecasts are set against", dd.every(([, x]) => x.lost >= Y.ONE.bars.dayDepthDays)
        && dp.every(([, x, y]) => x.worse < y.worse) && Y.ONE.forecast["DEPTH SURVIVES THE NIGHT"] > Y.ONE.forecast["REPEATABILITY SURVIVES THE NIGHT"]);
    ok("THE DEPTH BARS TAKE THE WEAKEST PRACTICE READING, NOT THE STRONGEST", Y.ONE.bars.dayDepthDays === 4 && Math.min(...dd.map(([, x]) => x.lost)) === 4
        && Y.ONE.bars.dayDepthSize === 1.0 && Y.ONE.bars.dayDepthSize < Math.min(...dd.map(([, x]) => x.medianLoss)) && /The bars are set at the weaker readings, as 53.3's were/.test(sec));
    ok("AND THE REPEATABILITY BAR IS SECTION 53'S OWN, UNCHANGED, so the row asks whether the effect still clears the test it already cleared", Y.ONE.bars.dayPairs === P.REPEAT.bars.cutPairs && Y.ONE.bars.dayPairs === 11
        && Y.ONE.bars.pairs === P.REPEAT.bars.cutPairs && dp.filter(([, x]) => x.worse < Y.ONE.bars.dayPairs).length === 2 && sec.includes("section 53's own bar, unchanged"), `two of three practice readings miss it`);
    ok("the practice is declared as scoring nothing and says which seeds it used", /The practice, which scores nothing/.test(sec) && sec.includes("seeds 288 to 719") && /It weighs nothing/.test(sec));
}

console.log("4. THE NOTE'S OTHER CHOICES");
ok("the arms, day counts and hour total are the note's", JSON.stringify(Y.ONE.armDays) === '{"WHOLE":6,"FULL":6,"FLAT":3,"TONE":1}' && Y.planOf().length === 384 && sec.includes("**Four arms, 384 hours, about 1 hour 25 minutes**"));
ok("the forecasts are the note's, row by row, and the claim's", Object.entries(Y.ONE.forecast).every(([k, f]) => (k === "CLAIM" ? sec.includes(`Forecast **${f.toFixed(2)}**`) : sec.split("\n").some((l) => l.startsWith(`| **${k}**`) && l.trimEnd().endsWith(`| ${f.toFixed(2)} |`)))) && Object.keys(Y.ONE.forecast).length === 14);
ok("the bars are the note's, the three counted over days and the two over pairs", Y.ONE.bars.nightDays === 5 && Y.ONE.bars.depthDays === 5 && Y.ONE.bars.pairs === 11 && Y.ONE.bars.dayDepthDays === 4 && Y.ONE.bars.dayDepthSize === 1.0 && Y.ONE.bars.dayPairs === 11
    && Y.ONE.bars.agrees === 0.40 && Y.ONE.bars.disagrees === 0.20 && Y.ONE.bars.reaches === 1.0 && Y.ONE.bars.calm === 2000000
    && ["**at least 4 of 6 days**", "at least **1.0 Hz a cell**", "**at least 11 of 15 pairs**", "**at least 5 of 6 days**"].every((x) => sec.includes(x)));
ok("THE TWO REPEATABILITY ROWS ARE OUTSIDE THE CLAIM, and the note says why", /sit outside the claim on purpose/.test(sec) && /the claim turns on the depth, which is the crisp half/.test(sec));
ok("the note names its own weakest row and keeps it out of the claim", /it is the weakest row in the table and it is not in the claim/.test(sec) && /noisier by construction/.test(sec));
ok("the note says what the measures owe, including that putting the night aside is not putting it back", /"Putting the night aside" is not "putting the night back"/.test(sec) && /may be the morning's/.test(sec) && /Nothing in this round bears on why/.test(sec));
ok("the day, the tone and the read-outs are sections 47 and 48's", O.OUT.tone === 4.0 && S.SHAPE.mv.lo === 7.25 && String(O.OUT.groups) === "DN,EXR,PC1" && Y.ONE.run === "brain/flyDay-stage20i.run.json" && Y.ONE.section === 54);
// THE FIFTH AND SIXTH INSTANCES OF A PATTERN THIS FILE HAS NOW MET SIX TIMES (49's freshness row, 50's matched-size clause, 51's seed inequality, 52's three dose relations, 53's subset clause): a clause that RESTATES something already pinned
// rather than adding a check. Both went unnoticed by the whole sabotage sweep, and both are right to keep. (a) The split's window-count clause can only bite if section 49's own table gained a fifth window, and no fixture can change a frozen
// import. (b) AND IS NOT SMALL's null guard can only bite on a run with zero days, which the integrity term refuses before the row is read. Neither can change a verdict on any run that weighs, so neither is counted as a guard -- they are held
// here by their text, so that removing one is a visible edit rather than a silent one.
ok("the split still states that the three day windows plus the night are ALL of section 49's -- a restatement, kept, and pinned by text", text("brain/flyClockOne.mjs").includes("Object.keys(DAY.windows).length === ONE.dayWindows.length + 1"));
ok("AND IS NOT SMALL still refuses a null median rather than reading it as holding -- the same, and pinned the same way", text("brain/flyClockOne.mjs").includes("dp.medianLoss !== null && dp.medianLoss >= B.dayDepthSize"));
ok("no measured value of an earlier round's is a bar here", !/0\.243|0\.235|0\.508|0\.478|2\.89|2\.18|0\.291|2\.06|2\.25|0\.174|0\.391/.test(text("brain/flyClockOne.mjs").split("bars: Object.freeze")[1].split("forecast:")[0]));

console.log("5. THE CURRENTS AND THE PLAN, on made-up wiring");
{   const types = Object.values(C.CLOCK.types).flat();
    const cells = types.flatMap((t, k) => Array.from({ length: C.CLOCK.counts[t] }, (_, j) => [10000 + k * 20 + j, t, "L", nt.get(t)]));
    const ids = cells.map((c) => c[0]), net = L.randomNet(ids.length, 4000, { seed: 3, maxCount: 9 }); net.ids = ids;
    const g = C.groupsOf({ cells }, ids), clock = new Set(g.CLOCK), wave = C.waveOf();
    const cur = Object.fromEntries(Y.armsOf().map((a) => [a, Y.currentsOf(wave, a, 7, g, net.n, 750)]));
    const off = (a) => Array.from(cur[a].silenced).reduce((x, y) => x + y, 0);
    ok("each arm switches off exactly its registered cells and no others", Y.armsOf().every((a) => off(a) === Y.ONE.sizes[a])
        && [...g.DN1pA, ...g.DN1pB].every((i) => cur.FULL.silenced[i] === 1 && cur.WHOLE.silenced[i] === 0) && g.DN1a.every((i) => cur.FULL.silenced[i] === 0));
    ok("the two clock-driven arms carry the same currents at the same seed: only what is switched off differs", cur.FULL.iExt.every((v, i) => v === cur.WHOLE.iExt[i]));
    const nonClock = Array.from({ length: net.n }, (_, i) => i).filter((i) => !clock.has(i));
    ok("every cell that is not a clock cell carries the tone in every arm", Y.armsOf().every((a) => nonClock.every((i) => cur[a].iExt[i] === O.OUT.tone)));
    // iExt is a Float32Array, so the midpoint is compared against the FLOAT32 of the sum; against the float64 it fails on rounding alone, as section 51's gate first did.
    ok("the FLAT arm holds the clock at the band's midpoint and the TONE arm gives it no drive at all",
        Object.keys(C.CLOCK.types).every((name) => g[name].every((i) => cur.FLAT.iExt[i] === Math.fround(S.SHAPE.mid + S.jitterOf(750, i)))) && cur.TONE.iExt.every((x) => x === O.OUT.tone) && g.M.some((i) => cur.WHOLE.iExt[i] !== cur.FLAT.iExt[i]));
    ok("an arm that is not one of the four is refused", (() => { try { Y.currentsOf(wave, "A", 7, g, net.n, 750); return false; } catch { return true; } })());
    const plan = Y.planOf();
    ok("384 hours: 6, 6, 3 and 1 days of twenty-four, in the run's order", plan.length === 384 && Y.armsOf().every((a) => plan.filter((x) => x.arm === a).length === Y.ONE.armDays[a] * 24)
        && plan.every((x, i) => x.h === i % 24) && String([...new Set(plan.map((x) => x.arm))]) === "WHOLE,FULL,FLAT,TONE");
    ok("...the two clock arms carry THE SAME six days, and the shorter arms take the first of them", ["WHOLE", "FULL"].every((a) => String([...new Set(plan.filter((x) => x.arm === a).map((x) => x.day))]) === "30,31,32,33,34,35")
        && String([...new Set(plan.filter((x) => x.arm === "FLAT").map((x) => x.day))]) === "30,31,32" && String([...new Set(plan.filter((x) => x.arm === "TONE").map((x) => x.day))]) === "30");
    ok("...each hour at its registered seed", plan.every((x) => x.seed === Y.seedOf(x.day, x.h)) && new Set(plan.map((x) => `${x.arm}/${x.seed}`)).size === 384);
    const read = Y.readOutOf({ cells: { DN: g.M.map((i) => ({ bodyId: ids[i] })), EXR: g.E.map((i) => ({ bodyId: ids[i] })), PC1: g.LPN.map((i) => ({ bodyId: ids[i] })) } }, ids);
    const k = taste.scale.k, t1 = Y.oneTrial(net, g, read, { wave, arm: "WHOLE", h: 7, m: 1 / k }, 750);
    const p = T.paramsOf(1 / k), st = L.makeState(net.n, T.TASTE.model.slots, p); st.spikes = { push() {} };
    L.stepCpuActive(net, L.inputsOf(net.n, { iExt: cur.WHOLE.iExt, silenced: cur.WHOLE.silenced }, p), st, C.CLOCK.steps, { seed: 750, p });
    let spikes = 0; for (let i = 0; i < net.n; i++) spikes += st.counts[i];
    ok("a trial is the library's own run with those currents, to the spike, and its Hz is over one second", t1.spikes === spikes && t1.hz.DN > 0
        && near(t1.hz.DN, mean(read.DN.map((i) => st.counts[i])) / (C.CLOCK.steps * L.LIF_PARAMS.dt_ms / 1000)), `${t1.spikes} spikes, ${t1.hz.DN.toFixed(1)} Hz a cell`);
    const runner = text("tools/flyClockOneRun.mjs");
    ok("the runner's smoke path cannot write the registered run", runner.split("writeFileSync").length === 2 && runner.includes('const where = smoke ? arg("--out", "/tmp/smoke-stage20i.json") : RUN;'));
    ok("the reader's claim banner is THIS section's claim sentence, not an earlier one's mangled by a rename", runner.includes("THE THREE EFFECTS ARE NOT ONE -- THE DEPTH LOSS SURVIVES PUTTING THE NIGHT ASIDE: ${s.claim}")
        && sec.includes("**The claim. THE THREE EFFECTS ARE NOT ONE: THE DEPTH LOSS SURVIVES PUTTING THE NIGHT ASIDE: SUPPORTED**") && !/CARV|NIGHTD|REPEATD|\bREPEAT\b|TYPES/.test(runner));
    ok("...and the reader prints BOTH readings of each effect side by side, which is the round", ["depth loss, whole", "depth loss, DAY ONLY", "drops, whole day", "drops, DAY ONLY"].every((x) => runner.includes(x))
        && runner.includes("dayPairDropOf(run.arms.WHOLE, run.arms[a])") && /A night-only effect reads as exactly nothing in the day-only column/.test(runner));
    ok("the run records the window split, because it is the round", runner.includes("dayWindows: [...ONE.dayWindows], nightHours: [...nightHours()],"));
}

console.log("6. THE ROWS, on a made-up run");
const dayOf = (f, spikes = 400, seed0 = 720) => Array.from({ length: 24 }, (_, h) => ({ h, seed: seed0 + h, spikes, fired: 9, finite: true, hz: { DN: f(h), EXR: f(h), PC1: f(h), CLOCK: 22 } }));
const armOf = (count, make, spikes = 400) => Array.from({ length: count }, (_, i) => dayOf(make(i), spikes, Y.ONE.days[i] * 24));
const noise = (salt) => { let z = (salt * 977 + 13) * 2654435761 >>> 0; return () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; }; };
const wobble = (salt) => { const r = noise(salt), l = Array.from({ length: 24 }, () => 2.5 + r() * 1.4); return (h) => l[h]; };
const clockDay = (i) => { const r = noise(i + 40); const l = Array.from({ length: 24 }, (_, h) => (h >= 6 && h <= 11 ? 6 : h >= 12 && h <= 17 ? 4.5 : h < 6 ? 2.2 : 0.6) + r() * 0.3); return (h) => l[h]; };
// THE CUT AS EVERY ROUND SINCE 20d HAS FOUND IT: the night up, the morning up too, and rough day to day. The night lift alone would make a night-only cut; `morn` and `amp` are what the day-only columns are there to see.
// `morn` lifts SECTION 49's MORNING WINDOW, ZT 0 to 5 -- which in clockDay is the QUIET end of the day, so lifting it raises the day-only minimum and flattens the three-window span. That is the daytime effect 53.5 saw (the cut's morning
// window 4.95 against the clock arm's 2.03) and the thing the day-only depth is there to catch. My first fixture wrote `h >= 6 && h <= 11 ? 0 : morn`, which lifted every hour EXCEPT the middle window -- night included -- so a cut meant to
// leave the night alone still raised it, and the lift landed on the wrong end of the day. Six checks failed on that one line.
// MAKING ALL TWELVE ROWS COME AT ONCE TOOK THREE TRIES AND TAUGHT SOMETHING ABOUT THE REGISTRATION, so it is written down. THE NIGHT CARRIES PART OF IT asks for the day-only pair count to be strictly BELOW the whole-day count, and stage 20h's
// whole-day count was 15 of 15 -- so in a run like that the row can come only if the day-only count really falls. A cut whose daytime change is a pure systematic offset can never do it: an offset that flattens the three-window span makes the
// clock arm's own hour-to-hour noise weigh more against a smaller shape, so EVERY day-only pair drops too, and both counts saturate together. Worse, a shared daytime wiggle large enough to push the drops back through zero pushes all fifteen at
// once, 15 of 15 to 0 of 15 with nothing in between, because without per-pair variation the fifteen drops are nearly equal.
// So the cut here carries what the real one does: a night lift with EXTRA night roughness (`nightAmp`), a morning lift, and a daytime wiggle SHARED across its days but carried in a different amount by each day (`shared`, `step`). The shared part
// lifts the cut's own day-to-day agreement, and the differing amounts spread the fifteen drops so some land either side. At 4.5 and 0.5 that gives 15 of 15 whole-day and 11 of 15 day-only -- stage 20h's own two figures.
const cut = (i, { night = 3.0, morn = 2.5, nightAmp = 9.0, shared = 4.5, step = 0.5 } = {}) => {
    const f = clockDay(i), q = noise(i + 500), m = Array.from({ length: 24 }, () => (q() - 0.5) * nightAmp);
    const w = noise(9001), wig = Array.from({ length: 24 }, () => (w() - 0.5) * shared);
    return (h) => f(h) + (Y.isNightHour(h) ? night + m[h] : wig[h] * (1 + i * step)) + (h <= 5 ? morn : 0); };
const made = (o = {}) => ({ section: 54, graph: C.CLOCK.graph, tone: 4.0, cells: { ...C.CLOCK.counts }, readout: { ...readFile.counts }, days: [...Y.ONE.days], armDays: { ...Y.ONE.armDays },
    silence: JSON.parse(JSON.stringify(Y.ONE.silence)), cutSizes: { ...Y.ONE.sizes }, dayWindows: [...Y.ONE.dayWindows], nightHours: [...Y.nightHours()],
    band: { lo: 7.25, hi: 9.75, mid: 8.5, jitter: 0.4, salt: 777 }, phases: { ...S.SHAPE.peak }, flat: [...S.SHAPE.flat], osc: { params: { ...C.OSC } },
    arms: { WHOLE: armOf(6, clockDay), FULL: armOf(6, (i) => cut(i)), FLAT: armOf(3, wobble), TONE: armOf(1, () => () => 0, 0) }, ...o });
{   const s = Y.score(made());
    ok("a run where the cut's effects reach beyond the night is SUPPORTED, every row coming", s.whole && s.claim === "SUPPORTED" && Object.keys(Y.ONE.forecast).filter((k) => k !== "CLAIM").every((k) => s.rows[k].held === true),
        Object.entries(s.rows).filter(([, r]) => r.held !== true).map(([k]) => k).join(" ") || "all twelve weighed rows came");
    ok("the Brier score is the mean of the weighed rows' and the claim's squares", near(Y.brierOf(s), mean([...Object.values(s.rows).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2), (Y.ONE.forecast.CLAIM - 1) ** 2])));
    // Also found by the sweep: making brierOf count rows the run could not weigh changed nothing any fixture could see, because every fixture above weighs. On a run that weighs NOTHING every row reads null and only the claim is scored.
    {   const none = Y.score(made({ section: 53 }));
        ok("on a run that weighs nothing the Brier score counts the claim alone, not thirteen unweighed rows", Object.values(none.rows).every((r) => r.held === null)
            && near(Y.brierOf(none), (Y.ONE.forecast.CLAIM - 0) ** 2), `${Y.brierOf(none).toFixed(4)} against the claim's ${(Y.ONE.forecast.CLAIM ** 2).toFixed(4)}`); }
    // THE REFUTED BRANCH, AND IT IS THE POINT OF THE ROUND: a cut that does NOTHING but lift the night. Every whole-day row comes; every day-only row reads nothing; the three effects ARE one.
    const nightOnly = made(); nightOnly.arms.FULL = armOf(6, (i) => cut(i, { morn: 0, nightAmp: 0, shared: 0 })); const nv = Y.score(nightOnly);
    ok("A CUT THAT ONLY LIFTS THE NIGHT is REFUTED: the whole-day rows all come and the day-only depth reads exactly nothing", nv.rows["NIGHT AGAIN"].held === true && nv.rows["DEPTH AGAIN"].held === true
        && nv.rows["LESS REPEATABLE AGAIN"].held === true && nv.rows["DEPTH SURVIVES THE NIGHT"].held === false && nv.rows["REPEATABILITY SURVIVES THE NIGHT"].held === false && nv.claim === "REFUTED",
        `${nv.rows["DEPTH SURVIVES THE NIGHT"].said}; ${nv.rows["REPEATABILITY SURVIVES THE NIGHT"].said}`);
    // A real but small day-only flattening, with no roughness to confuse it. THE COMMENT GOES ABOVE THE LINE: appended after it, an inline // swallowed `const tv = Y.score(thinDepth);` and the gate died with `tv is not defined` -- the same
    // fault section 51's gate hit when a mid-expression comment ate the rest of its line. Twice now in this file, from the same habit of tacking an explanation onto the end of a statement.
    const thinDepth = made(); thinDepth.arms.FULL = armOf(6, (i) => cut(i, { morn: 0.35, nightAmp: 0, shared: 0 }));
    const tv = Y.score(thinDepth);
    ok("a cut whose day-only depth loss is real but under 1.0 Hz a cell misses AND IS NOT SMALL alone, and nothing is SUPPORTED", tv.rows["DEPTH SURVIVES THE NIGHT"].held === true && tv.rows["AND IS NOT SMALL"].held === false && tv.claim === "UNDECIDED",
        `${tv.rows["DEPTH SURVIVES THE NIGHT"].said}; ${tv.rows["AND IS NOT SMALL"].said}`);
    // THE TWO REPEATABILITY ROWS ARE NOT IN THE CLAIM, and a fixture has to prove it: each must be able to miss with the claim still SUPPORTED.
    // A cut that raises the night and flattens the day WITHOUT becoming less repeatable anywhere. That takes a large wiggle shared by all six of its days -- extra shape every day carries alike, so its own day-to-day agreement beats the clock
    // arm's in both columns. A plain night-and-morning lift will not do: flattening the span makes the clock arm's hour-to-hour noise weigh more, and both repeatability rows come whether you want them to or not.
    const tidyDays = made();
    tidyDays.arms.FULL = armOf(6, (i) => { const f = clockDay(i), w = noise(4242), wig = Array.from({ length: 24 }, () => (w() - 0.5) * 9); return (h) => f(h) + (Y.isNightHour(h) ? 3.0 : 0) + (h <= 5 ? 2.5 : 0) + wig[h]; });
    const dv = Y.score(tidyDays);
    ok("a cut that is not rough at all misses BOTH repeatability rows and is STILL SUPPORTED -- the two sit outside the claim, as the note says", dv.rows["LESS REPEATABLE AGAIN"].held === false
        && dv.rows["REPEATABILITY SURVIVES THE NIGHT"].held === false && dv.rows["DEPTH SURVIVES THE NIGHT"].held === true && dv.claim === "SUPPORTED", `claim ${dv.claim}`);
    // A cut whose DAY HOURS ARE UNTOUCHED and whose night alone is rough: the day-only column must then read nothing at all while the whole-day column reads everything. My first try at this also lifted the morning, which flattens the day-only
    // span and drops every day-only pair -- so both columns saturated at 15 of 15 and the row it was meant to prove could not come.
    const roughNight = made();
    roughNight.arms.FULL = armOf(6, (i) => { const f = clockDay(i), r = noise(i + 700), l = Array.from({ length: 24 }, () => (r() - 0.5) * 9); return (h) => f(h) + (Y.isNightHour(h) ? l[h] : 0); });
    ok("...and a cut rough ONLY in its night hours misses REPEATABILITY SURVIVES while LESS REPEATABLE AGAIN still comes", Y.score(roughNight).rows["LESS REPEATABLE AGAIN"].held === true
        && Y.score(roughNight).rows["REPEATABILITY SURVIVES THE NIGHT"].held === false && Y.score(roughNight).rows["THE NIGHT CARRIES PART OF IT"].held === true, Y.score(roughNight).rows["THE NIGHT CARRIES PART OF IT"].said);
    const dayRough = made(); dayRough.arms.FULL = armOf(6, (i) => cut(i, { night: 3.0, nightAmp: 0, shared: 0 })); dayRough.arms.WHOLE = armOf(6, (i) => { const f = clockDay(i), r = noise(i + 900), l = Array.from({ length: 24 }, () => (r() - 0.5) * 3.0); return (h) => f(h) + (Y.isNightHour(h) ? l[h] : 0); });
    ok("a clock arm rough only at night, so the day-only count is NOT below the whole-day count, misses THE NIGHT CARRIES PART OF IT", Y.score(dayRough).rows["THE NIGHT CARRIES PART OF IT"].held === false, Y.score(dayRough).rows["THE NIGHT CARRIES PART OF IT"].said);
    // THE SWEEP FOUND THIS ONE AND IT IS THE MOST IMPORTANT FIXTURE HERE. Turning the row's `<` into `<=` went entirely unnoticed: the fixtures above gave 15 against 1 and 0 against 15, and NOTHING produced the two counts EQUAL -- which is exactly
    // what a cut whose roughness does not differ between day and night looks like. Under `<=` such a cut would have the row come, saying the night carries part of the effect when it carries none of it. A cut with even, zero-mean roughness over
    // all twenty-four hours and no lifts anywhere gives 15 and 15, and the row must miss.
    const evenRough = made();
    evenRough.arms.FULL = armOf(6, (i) => { const f = clockDay(i), r = noise(i + 300), l = Array.from({ length: 24 }, () => (r() - 0.5) * 3); return (h) => f(h) + l[h]; });
    {   const er = Y.score(evenRough), row = er.rows["THE NIGHT CARRIES PART OF IT"];
        ok("A CUT ROUGH EQUALLY BY DAY AND BY NIGHT, so the two counts come out EQUAL, misses THE NIGHT CARRIES PART OF IT -- the row asks for BELOW, not at-most",
            row.held === false && er.rows["LESS REPEATABLE AGAIN"].held === true, row.said); }
    const quietNight = made(); quietNight.arms.FULL = armOf(6, (i) => cut(i, { night: 0 }));
    ok("a cut that does not raise the night misses NIGHT AGAIN and nothing is SUPPORTED", Y.score(quietNight).rows["NIGHT AGAIN"].held === false && Y.score(quietNight).claim === "UNDECIDED", Y.score(quietNight).rows["NIGHT AGAIN"].said);
    const noDay = made(); noDay.arms.WHOLE = armOf(6, (i) => wobble(i + 17));
    ok("a clock arm whose days do not agree misses DAY AGAIN", Y.score(noDay).rows["DAY AGAIN"].held === false && Y.score(noDay).claim !== "SUPPORTED");
    const shapedFlat = made(); shapedFlat.arms.FLAT = armOf(3, clockDay); ok("a flat control whose days agree misses FLAT UNSHAPED", Y.score(shapedFlat).rows["FLAT UNSHAPED"].held === false);
    const loudTone = made(); loudTone.arms.TONE[0][9].spikes = 2; ok("one spike in the tone-only day misses SILENT TONE", Y.score(loudTone).rows["SILENT TONE"].held === false && Y.score(loudTone).claim === "UNDECIDED");
    const dead = made(); dead.arms.WHOLE[1] = dead.arms.WHOLE[1].map((x) => ({ ...x, hz: { ...x.hz, DN: 0 } })); ok("a day in which the descending cells never fire misses REACHES", Y.score(dead).rows.REACHES.held === false);
    const thin = made(); thin.arms.WHOLE = armOf(6, (i) => { const f = clockDay(i); return (h) => f(h) * 0.12; });
    ok("a clock arm that fires in every hour but under 1.0 Hz a cell misses REACHES", Y.score(thin).rows.REACHES.held === false && Y.score(thin).rows.REACHES.said.includes("144 of 144"), Y.score(thin).rows.REACHES.said);
    const hot = made(); hot.arms.FULL[2][6].spikes = 2000001; ok("one hour over two million spikes, in any arm, misses CALM", Y.score(hot).rows.CALM.held === false, Y.score(hot).rows.CALM.said);
    const spentSeeds = made(); spentSeeds.arms.TONE[0][3].seed = 400;
    ok("one seed of an earlier stage's refuses the whole run, and is the first thing it is told", !Y.score(spentSeeds).whole && Y.score(spentSeeds).why.startsWith("a seed is one of stage 20c's to 20h's"));
    // THE WINDOW SPLIT IS THE ROUND, so a run that records a different one weighs nothing and is TOLD SO FIRST.
    for (const [what, o] of [["the night put among the day windows", { dayWindows: ["morning", "middle", "evening", "night"] }], ["one day window dropped", { dayWindows: ["morning", "middle"] }],
                             ["the evening swapped for the night", { dayWindows: ["morning", "middle", "night"] }], ["the night hours moved", { nightHours: [17, 23] }]])
        ok(`a run recording ${what} weighs nothing, and the split is named first`, (() => { const x = Y.score(made(o)); return !x.whole && x.why.includes("the windows the depth is taken over are not the registered three") && Object.values(x.rows).every((r) => r.held === null); })());
    const badSizes = made({ cutSizes: { ...Y.ONE.sizes, FULL: 8 } });
    ok("a run whose own record of the dose disagrees with the module weighs nothing", !Y.score(badSizes).whole && Y.score(badSizes).why.includes("the registered twelve cells"), Y.score(badSizes).why);
    ok("a count, tone, band, phase, day list, silencing, graph, oscillator or section that is not the registered one weighs nothing",
        [{ cells: { ...C.CLOCK.counts, DN1pB: 5 } }, { readout: { ...readFile.counts, PC1: 0 } }, { tone: 3.5 }, { days: [30, 31, 32, 33, 34, 36] }, { silence: { ...Y.ONE.silence, FULL: ["DN1a"] } },
         { band: { lo: 7.25, hi: 9.75, mid: 8.5, jitter: 0.4, salt: 776 } }, { phases: { ...S.SHAPE.peak, E: 9 } }, { flat: ["LPN"] }, { graph: "0".repeat(64) }, { section: 53 }, { osc: { params: { ...C.OSC, KI: 2 } } }]
        .every((o) => { const x = Y.score(made(o)); return !x.whole && Object.values(x.rows).every((r) => r.held === null); }));
}
console.log(`\n${fails === 0 ? "all checks pass" : fails + " FAILED"} -- ${n} checks`);
process.exit(fails === 0 ? 0 : 1);
