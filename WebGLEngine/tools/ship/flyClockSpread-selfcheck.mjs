// WebGLEngine/tools/ship/flyClockSpread-selfcheck.mjs -- STAGE 20j (brain/FLY_DAY_DEMO_WIP.md section 55): HOW WIDE IS THE DAY-PAIR COUNT? Holds brain/flyClockSpread.mjs.
// THE COUNT IS THE MEASUREMENT AND THE MEASURE MUST NOT CHANGE, so section 2 holds the module to defining no new measure at all: pairDropOf is section 53's, imported and not redefined, and the gate checks the text for that as well as the behaviour.
// THREE SETS THAT SHARE NO DAY IS THE DESIGN, so section 1 checks disjointness, checks each set's days are six, checks the plan is exactly the registered 960 hours, and reads ALL SEVEN recorded runs to confirm stages 20c to 20i spent exactly
// seeds 0 to 863 and that none of them is touched here.
// EACH SET IS READ AGAINST ITS OWN CUT, which is the one thing a three-set round can get wrong in a way no single-set round could: section 2 builds arms where the sets differ and confirms that pairing a set's clock against ANOTHER set's cut gives a
// different answer, so a cross-set slip could not pass unseen.
// TWO REGISTERED CLAUSES RESTATE WHAT THE REGISTER ALREADY PINS and 55.4 says so in place, before this gate was written: THE CONTROL IS STEADY's lower half IS DAY AGAIN's bar, and CELLS' disjointness and 960-hour clauses follow from the frozen day
// lists and armDays. They are kept and scored as registered, held here by text, and recorded in this header rather than counted as guards -- the SEVENTH time in this file (49's freshness row, 50's matched-size clause, 51's seed inequality, 52's
// three dose relations, 53's subset clause, 54's two). The 960-hour clause earns its place all the same: 53.3's hour count was wrong and had to be corrected in place.
// WHY NO ONE FIXTURE MAKES ALL THIRTEEN ROWS COME, and it is a fact about the measure rather than a gap: the low counts are made by days where the cut EQUALS the clock, which is what puts a pair's drop at exactly zero -- and those are the same days
// a night lift would have to touch, which would stop them being equal. So section 7 uses one fixture for the spread rows and another for the night and depth rows, and asserts in each which rows come AND which miss.
// Broken on copies, 2027-01-02: SABOTAGED 77 WAYS, 77 CAUGHT, each by name. The first pass caught 64 and left thirteen, and they sorted into four kinds, every one of them worth the sweep:
// (1) TWO WERE MY SABOTAGES BEING NO-OPS. Reversing the arm order or the hour order in the plan changes nothing that matters, because both the runner and `score` index a result by arm, day and hour rather than by position. The plan's order
//     IS worth pinning all the same -- it is what makes the job queue and the progress log the same on every box -- so the gate now asserts it, and both sabotages then went red. One more was MALFORMED: cutting the straddle out of the
//     claim's conditional left a dangling `?` and the module would not parse, which is a THREW and not a catch; remade as `true ? "SUPPORTED"` it went red 3 ways.
// (2) FIVE WERE REAL GAPS, all now fixtured and all confirmed red on a re-run: the night rise read against the FIRST set's clock (my check compared set A, which is exactly the set such a slip leaves alone -- it now compares set C);
//     allAbove weakened from an `every` to a `some`; DAY AGAIN weakened the same way, which needed a fixture where ONE of the three clock sets falls out of band and the other two do not; DEPTH AGAIN reading the night rise instead of the
//     depth loss, which needed a night lifted so far that the rise still reads on all eighteen days while the depth GROWS; and the module's own run file name, which nothing checked.
// (3) AND FIVE WERE RESTATEMENTS, held now by their text as 55.4 says they would be. Three are the disjointness clause (it reads the frozen day lists, so it cannot fail while the register is honest) and two are THE FRESHNESS CLAUSE'S
//     TWO HALVES, WHICH MASK EACH OTHER -- `s > spent.hi` and the two end pins each reject every seed the other would, because a spent seed is by definition below the registered minimum. That pair was found HERE, while writing this gate,
//     before any hour of the round was run, and it is added to 55.4's in-place paragraph rather than quietly fixed. It is fitting that the first restatement this file ever found, at section 49, was also a freshness row.
// NOT MEASURED here: the recorded trials (they need his 166,700-cell graph, which is not in the tree), nor any living fly. Sections 46 to 54's code is held by their own gates and is not re-checked.
//
// Run: node tools/ship/flyClockSpread-selfcheck.mjs      about 10 seconds
"use strict";
import fs from "node:fs";
import * as Y from "../../brain/flyClockSpread.mjs";
import * as Z from "../../brain/flyClockOne.mjs";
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
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));
const readFile = JSON.parse(text("vendor/male-cns/readout-cells.json")), taste = JSON.parse(text("vendor/male-cns/taste-circuit.json"));
const mod = text("brain/flyClockSpread.mjs"), runner = text("tools/flyClockSpreadRun.mjs");
const note = text("brain/FLY_DAY_DEMO_WIP.md"), sec = note.slice(note.indexOf("\n## 55. "), note.indexOf("\n### 55.5") > 0 ? note.indexOf("\n### 55.5") : undefined);

console.log("1. THE REGISTER: three sets that share no day, 960 hours, and days no stage has run");
ok("the arms are exactly the eight registered ones -- a clock and a cut for each of three sets, plus FLAT and TONE",
    String(Y.armsOf()) === "WHOLE_A,FULL_A,WHOLE_B,FULL_B,WHOLE_C,FULL_C,FLAT,TONE" && Object.keys(Y.SPREAD.silence).length === 8
    && Y.armsOf().every((a) => Array.isArray(Y.SPREAD.silence[a]) && Number.isInteger(Y.SPREAD.sizes[a])));
ok("the three sets are the note's six-day blocks and THEY SHARE NO DAY", String(Y.SPREAD.sets) === "A,B,C" && Y.disjoint()
    && Y.SPREAD.sets.every((s) => Y.SPREAD.setDays[s].length === 6) && String(Y.allDays()) === String(Array.from({ length: 18 }, (_, i) => 36 + i))
    && sec.includes("Set **A** is days 36 to 41, set **B** days 42 to 47, set **C** days 48 to 53"), `days ${Y.allDays()[0]} to ${Y.allDays()[17]}`);
ok("...and a set's two arms run THE SAME days, which is what makes the drop a paired difference",
    Y.SPREAD.sets.every((s) => String(Y.daysOf(Y.setArms(s).base)) === String(Y.SPREAD.setDays[s]) && String(Y.daysOf(Y.setArms(s).cut)) === String(Y.SPREAD.setDays[s]))
    && sec.includes("**the same days at the same seeds**"));
ok("the short arms take the first days of set A, and only those", String(Y.daysOf("FLAT")) === "36,37,38" && String(Y.daysOf("TONE")) === "36"
    && sec.includes("**FLAT takes days 36 to 38 and TONE day 36**"));
ok("THE PLAN IS EXACTLY THE REGISTERED 960 HOURS, and the note's own arithmetic says how", Y.planOf().length === 960 && Y.SPREAD.hours === 960
    && Y.armsOf().reduce((a, x) => a + Y.SPREAD.armDays[x], 0) === 40 && 40 * C.CLOCK.hours === 960
    && sec.includes("**Eight arms, 960 hours, about 3 hours 45 minutes**") && sec.includes("is **40 arm-days**; 40 times 24 is **960 hours**"), `${Y.planOf().length} hours over 40 arm-days`);
ok("each cut is the registered twelve cells, by the circuit's own counts", Y.SPREAD.sets.every((s) => Y.cutSize(Y.setArms(s).cut) === 12 && String(Y.SPREAD.silence[Y.setArms(s).cut]) === "DN1pA,DN1pB")
    && Y.armsOf().every((a) => Y.cutSize(a) === Y.SPREAD.sizes[a]) && String(Y.cutArms()) === "FULL_A,FULL_B,FULL_C" && sec.includes("each cut takes 12 cells") === false
    && sec.includes("**The cut is the same twelve cells**"));
ok("the seeds are the note's and every one is past the 0 to 863 already spent", Y.SPREAD.spent.hi === 863
    && Y.planOf().every((x) => x.seed > 863) && Math.min(...Y.planOf().map((x) => x.seed)) === 864 && Math.max(...Y.planOf().map((x) => x.seed)) === 1295
    && new Set(Y.planOf().map((x) => x.seed)).size === 432 && sec.includes("**days 36 to 53, seeds 864 to 1295**"));
{   const spent = new Set();
    for (const f of ["20c", "20d", "20e", "20f", "20g", "20h", "20i"]) for (const x of Object.values(JSON.parse(text(`brain/flyDay-stage${f}.run.json`)).arms).flat(2)) spent.add(x.seed);
    ok("...and all SEVEN recorded runs really spent 0 to 863, none of which is touched here", Math.min(...spent) === 0 && Math.max(...spent) === 863 && spent.size === 864
        && Y.planOf().every((x) => !spent.has(x.seed)), `${spent.size} seeds spent across stages 20c to 20i`);
}
ok("no single-type arm and no matched-kind arm, and the note says why", Y.armsOf().every((a) => !/^(A|B|DN1A|OTHER)$/.test(a))
    && /No single-type arm and no matched-kind arm/.test(sec) && /53.5 settled that the effect is the twelve's and not the eight's/.test(sec));

console.log("2. THE COUNT IS THE MEASUREMENT -- and the measure itself must not change");
ok("NO NEW MEASURE IS DEFINED HERE: pairDropOf is section 53's, imported and not redefined, and so are the depth and the day-only restrictions",
    /import \{ pairDropOf \} from "\.\/flyClockRepeat\.mjs"/.test(mod) && !/function pairDropOf|const pairDropOf *=/.test(mod)
    && /import \{ dayDepthOf, dayPairDropOf \} from "\.\/flyClockOne\.mjs"/.test(mod) && !/function dayDepthOf|function dayPairDropOf/.test(mod)
    && Y.pairDropOf === P.pairDropOf && Y.dayDepthOf === Z.dayDepthOf && sec.includes("**No new measure is defined in this round at all**"));
{   // The fixture: a shaped day, per-day noise in the clock arm sized so its self-agreement lands in the registered 0.40 to 0.60 band, and extra noise in the cut on the days that are meant to be rough.
    // A day where the cut EQUALS the clock gives a pair drop of EXACTLY zero, which is how a set's count is driven below 15 without touching the clock arm at all.
    const rnd = (s) => { let x = s >>> 0; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); };
    // The whole fixture day sits 3.5 mV above where it was first written, so the amp-7 noise cannot put a made-up rate at or below zero and miss REACHES for a reason that is not the round's.
    // Adding the SAME constant to every hour changes neither a Pearson correlation nor a window span, so every count, drop, rise and loss below is the same as it was at the lower baseline.
    const shape = (h) => (h >= 6 && h <= 11 ? 9.5 : h >= 12 && h <= 17 ? 8 : h < 6 ? 5.5 : 4);
    const oneDay = (f, s0) => Array.from({ length: C.CLOCK.hours }, (_, h) => ({ h, seed: s0 + h, spikes: 9, fired: 5, finite: true, hz: { DN: f(h), EXR: 1, PC1: 1 } }));
    const build = (clean, { amp = 7, rough = 9, night = 0, amps = null } = {}) => {
        const arms = {};
        for (const [si, s] of Y.SPREAD.sets.entries()) {
            const days = Y.SPREAD.setDays[s], W = [], F = [];
            for (let i = 0; i < 6; i++) {
                const a1 = amps ? amps[si] : amp;
                const r = rnd(1000 + si * 37 + i * 11), noise = Array.from({ length: C.CLOCK.hours }, () => (r() - 0.5) * a1);
                const base = (h) => shape(h) + noise[h];
                W.push(oneDay(base, days[i] * 24));
                const r2 = rnd(5000 + si * 53 + i * 17), extra = Array.from({ length: C.CLOCK.hours }, () => (r2() - 0.5) * rough);
                const isClean = i >= 6 - clean[si];
                F.push(oneDay(isClean && night === 0 ? base : (h) => shape(h) + noise[h] + (isClean ? 0 : extra[h]) + (Z.isNightHour(h) ? night : 0), days[i] * 24));
            }
            arms[`WHOLE_${s}`] = W; arms[`FULL_${s}`] = F;
        }
        arms.FLAT = [0, 1, 2].map((i) => { const r = rnd(9000 + i); return oneDay(() => 3 + (r() - 0.5) * 6, (36 + i) * 24); });
        arms.TONE = [oneDay(() => 0, 36 * 24).map((x) => ({ ...x, spikes: 0, fired: 0, hz: { DN: 0, EXR: 0, PC1: 0 } }))];
        return arms;
    };
    globalThis.__build = build;
    const a = build([0, 0, 0]);
    const cnt = Y.countsOf(a);
    ok("countsOf reads one count for each set, of fifteen pairs each, from section 53's measure unchanged",
        String(Object.keys(cnt)) === "A,B,C" && Y.SPREAD.sets.every((s) => cnt[s].pairs === 15 && cnt[s].drops.length === 15)
        && Y.SPREAD.sets.every((s) => JSON.stringify(cnt[s]) === JSON.stringify(P.pairDropOf(a[`WHOLE_${s}`], a[`FULL_${s}`]))), `counts ${Y.SPREAD.sets.map((s) => cnt[s].worse).join(", ")}`);
    // EACH SET AGAINST ITS OWN CUT. A cross-set pairing is the one slip a three-set round can make that no single-set round could.
    const cross = P.pairDropOf(a.WHOLE_A, a.FULL_B);
    ok("EACH SET IS READ AGAINST ITS OWN CUT: pairing set A's clock against set B's cut gives a different answer",
        cross.worse !== cnt.A.worse || Math.abs((cross.median ?? 0) - (cnt.A.median ?? 0)) > 1e-9,
        `own ${cnt.A.worse} of 15 at ${(cnt.A.median ?? 0).toFixed(3)}, crossed ${cross.worse} of 15 at ${(cross.median ?? 0).toFixed(3)}`);
    ok("...and the module takes the pair from setArms, never from a fixed arm name", /const \{ base, cut \} = setArms\(s\)/.test(mod) && !/arms\.WHOLE\b/.test(mod));
    const clean = build([0, 0, 6]);
    ok("a set whose cut EQUALS its clock on every day reads 0 of 15, with all fifteen pairs still counted and every drop exactly zero",
        Y.countsOf(clean).C.worse === 0 && Y.countsOf(clean).C.pairs === 15 && Y.countsOf(clean).C.drops.every((x) => x === 0));
    // spreadOf's five readings, on counts handed in directly so the bars are tested at their edges and not near them.
    const mk = (l) => Y.spreadOf(Object.fromEntries(Y.SPREAD.sets.map((s, i) => [s, { worse: l[i], pairs: 15, drops: [] }])));
    ok("spreadOf: NOT ALL FIFTEEN is false only when all three are fifteen", mk([15, 15, 15]).notAll === false && mk([15, 15, 14]).notAll === true && mk([14, 15, 15]).notAll === true);
    ok("spreadOf: THE COUNT STRADDLES needs one at or above 11 and one below -- eleven itself counting as above",
        mk([11, 10, 15]).straddles === true && mk([11, 11, 15]).straddles === false && mk([10, 10, 10]).straddles === false && mk([15, 10, 11]).straddles === true
        && mk([11, 11, 11]).allAbove === true && mk([10, 10, 10]).allBelow === true && mk([11, 10, 10]).allBelow === false && mk([11, 10, 10]).allAbove === false && mk([10, 11, 11]).allAbove === false);
    ok("spreadOf: the range is the largest count minus the smallest, in pairs", mk([15, 11, 8]).range === 7 && mk([9, 9, 9]).range === 0 && mk([8, 12, 9]).range === 4
        && mk([15, 11, 8]).lo === 8 && mk([15, 11, 8]).hi === 15);
    ok("the bars are section 55.4's numbers and section 53's own pair bar is UNCHANGED", Y.SPREAD.bars.pairs === 11 && P.REPEAT.bars.cutPairs === 11 && Y.SPREAD.bars.range === 4
        && Y.SPREAD.bars.pooled === 27 && Y.SPREAD.bars.full === 15 && Y.SPREAD.bars.steadyLo === 0.40 && Y.SPREAD.bars.steadyHi === 0.60
        && sec.includes("**at or above 11 of 15**") && sec.includes("**at least 4 pairs**") && sec.includes("**at least 27**"));
    // STILL UP OVERALL is a SIGN COUNT over paired differences, never a ratio and never a pooled correlation -- 50.5's lesson.
    const pool = Y.pooledOf(cnt);
    ok("pooledOf counts all 45 fresh pairs at once as a SIGN COUNT, and it equals the three counts added",
        pool.pairs === 45 && pool.worse === Y.SPREAD.sets.reduce((x, s) => x + cnt[s].worse, 0) && !/ratio|\/ *\(/.test(mod.split("export function pooledOf")[1].split("}")[0]),
        `${pool.worse} of ${pool.pairs}`);
    ok("...and its median is the median of the 45 drops themselves, not a mean of the three medians",
        near(pool.median, N.medianOf(Y.SPREAD.sets.flatMap((s) => cnt[s].drops))) && !near(pool.median, Y.SPREAD.sets.reduce((x, s) => x + cnt[s].median, 0) / 3, 1e-12));
    // nightsOf pairs each day against ITS OWN set's clock day, at the same seed.
    // A NIGHT LIFT IS READ ON THE WINDOW MEANS, and the roughening noise that creates the pair drops moves a six-hour window mean by about 1 mV on its own -- which at amp 7, rough 9 left the depth loss at 13 of 18 rather than 18.
    // So THIS fixture lifts the night and roughens nothing (rough 0), over a quiet clock arm. That is a fact about the measure and not a gap: the rows that need a steady 0.40 to 0.60 self-agreement and a spread of counts, and the
    // rows that need a clean window lift, cannot be read off one fixture -- which is the same reason section 7 needs two.
    const lift = build([0, 0, 0], { amp: 2, rough: 0, night: 3 });
    const ng = Y.nightsOf(lift);
    ok("nightsOf reads all eighteen days, each paired against its OWN set's clock day at the same seeds", ng.days === 18 && ng.rises.length === 18 && ng.losses.length === 18
        && ng.each.length === 3 && ng.each.every((p) => p.days === 6)
        && String(ng.rises.slice(12).map((x) => x.toFixed(3))) === String(N.pairedOf({ WHOLE: lift.WHOLE_C, FULL_C: lift.FULL_C }, "FULL_C").rises.map((x) => x.toFixed(3)))
        && String(ng.rises.slice(12).map((x) => x.toFixed(3))) !== String(N.pairedOf({ WHOLE: lift.WHOLE_A, FULL_C: lift.FULL_C }, "FULL_C").rises.map((x) => x.toFixed(3))), `${ng.rose} of 18 up`);
    ok("...and a night lift of 3 mV over a quiet clock arm reads as a night rise on all eighteen and as a whole-day depth loss on all eighteen", ng.rose === 18 && ng.lost === 18 && ng.medianRise > 2 && ng.medianLoss > 0,
        `median rise ${ng.medianRise.toFixed(2)}, median loss ${ng.medianLoss.toFixed(2)}`);
    ok("...while the noise-only fixture, which lifts nothing, reads as neither", Y.nightsOf(a).rose < 16 && Y.nightsOf(a).lost < 16,
        `${Y.nightsOf(a).rose} of 18 up, ${Y.nightsOf(a).lost} of 18 down`);
    ok("no arithmetic is done on any recorded rate: the module reads hz and never writes one", !/\.hz\.[A-Z0-9]+ *=|hz\[[^\]]+\] *= *[^=]/.test(mod.split("export function score")[0].replace(/hz\[g\] = readOut/, "")));
}

console.log("3. THE TWO CLAUSES THAT RESTATE WHAT THE REGISTER ALREADY PINS -- kept, scored, and said so in place");
ok("55.4 says so IN PLACE, before any code and before any hour, and names both", /TWO OF THESE ROWS PARTLY RESTATE SOMETHING THE REGISTER ALREADY PINS, NOTED IN PLACE 2027-01-01 BEFORE ANY OF THE CODE WAS WRITTEN AND BEFORE ANY HOUR WAS RUN/.test(sec)
    && /THE CONTROL IS STEADY's lower half is DAY AGAIN/.test(sec) && /are both computable from the frozen register itself/.test(sec));
ok("...and it says they are kept and scored as registered rather than dropped or rewritten", /All three are \*\*kept as registered and scored as registered\*\*/.test(sec) && /neither is quietly dropped or rewritten/.test(sec));
ok("...and it counts all three, as the seventh, eighth and ninth times, naming the earlier six", /the seventh, eighth and ninth times a guard in this file has turned out to restate/.test(sec)
    && /49's freshness row, 50's matched-size clause, 51's seed inequality, 52's three dose relations, 53's subset clause, and 54's two/.test(sec)
    && /FOUND WHILE THE GATE WAS BEING WRITTEN, STILL BEFORE ANY HOUR WAS RUN/.test(sec) && /the first restatement this file ever found, at section 49, was also a freshness row/.test(sec));
ok("THE CONTROL IS STEADY's lower half really is DAY AGAIN's bar, so DAY AGAIN cannot miss while STEADY comes", Y.SPREAD.bars.steadyLo === Y.SPREAD.bars.agrees);
ok("the 960-hour clause is kept because 53.3's hour count was wrong, and both files say so", /53\.3's hour count was wrong and had to be corrected in place/.test(mod)
    && /53\.3's hour count was wrong/.test(sec) && /REGISTERED AS A NUMBER because/.test(mod));
ok("the module's header names both restatements too", /TWO REGISTERED CLAUSES RESTATE WHAT THE REGISTER ALREADY PINS/.test(mod) && /A RESTATEMENT OF THE FROZEN DAY LISTS/.test(mod));
// A RESTATEMENT CANNOT BE CAUGHT BY ITS BEHAVIOUR -- that is what makes it one -- so these three are held by their TEXT, which is what 55.4 says is done with them.
ok("the disjointness test is held by its text: every later set, every day, and each set's size against its clock arm's day count",
    /export const disjoint = \(\) => SPREAD\.sets\.every\(\(s, i\) => SPREAD\.sets\.slice\(i \+ 1\)\.every\(\(t\) => SPREAD\.setDays\[s\]\.every\(\(d\) => !SPREAD\.setDays\[t\]\.includes\(d\)\)\)\)/.test(mod)
    && /&& SPREAD\.sets\.every\(\(s\) => SPREAD\.setDays\[s\]\.length === SPREAD\.armDays\[setArms\(s\)\.base\]\);/.test(mod));
ok("...and the integrity term really carries it, beside the hour count and the run's own recorded hours",
    /const shape = disjoint\(\) && planOf\(\)\.length === SPREAD\.hours && run\.hours === SPREAD\.hours;/.test(mod) && /&& fresh && shape && counts/.test(mod));
// AND A THIRD ONE, FOUND WHILE WRITING THIS GATE, BEFORE ANY HOUR RAN: the freshness clause's two halves mask each other. `s > spent.hi` and the two end pins each reject every seed the other would,
// because a spent seed is by definition below the registered minimum. Both are kept and scored as registered, and held here by text -- and it is fitting that the FIRST restatement this file ever found, at 49, was also a freshness row.
ok("the freshness clause is held by its text, both halves, and the gate says why neither can be caught by behaviour alone",
    /const fresh = seeds\.every\(\(s\) => s > SPREAD\.spent\.hi\) && Math\.min\(\.\.\.seeds\) === 864 && Math\.max\(\.\.\.seeds\) === 1295;/.test(mod));

console.log("4. 55.2's PRACTICE, recomputed from the recorded runs -- it scores nothing and must match what the note declares");
{   const cnt = {}, agree = {};
    for (const f of ["20d", "20e", "20f", "20g", "20h", "20i"]) {
        const d = JSON.parse(text(`brain/flyDay-stage${f}.run.json`)).arms, cut = d.FULL ? "FULL" : "CUT";
        cnt[f] = P.pairDropOf(d.WHOLE, d[cut]); agree[f] = { clock: D.agreementOf(d.WHOLE, "DN").mean, cut: D.agreementOf(d[cut], "DN").mean };
    }
    const six = ["20f", "20g", "20h", "20i"];
    ok("THE FOUR SIZE-COMPARABLE SIX-DAY SETS READ 11, 13, 15 AND 8 OF 15, exactly as 55.2's table declares",
        String(six.map((f) => cnt[f].worse)) === "11,13,15,8" && six.every((f) => cnt[f].pairs === 15)
        && sec.includes("| stage 20f | 6 | 11 of 15 |") && sec.includes("| stage 20h | 6 | **15 of 15** |") && sec.includes("| stage 20i | 6 | **8 of 15** |"));
    ok("...and their medians are the declared 0.221, 0.278, 0.291 and 0.010", String(six.map((f) => cnt[f].median.toFixed(3))) === "0.221,0.278,0.291,0.010"
        && sec.includes("0.221") && sec.includes("0.278") && sec.includes("0.291") && sec.includes("0.010"));
    ok("stage 20e's four days really read 2 of 6 with a NEGATIVE median, below chance the other way", cnt["20e"].worse === 2 && cnt["20e"].pairs === 6 && cnt["20e"].median < 0
        && sec.includes("**2 of 6 at -0.110**") === false && sec.includes("| stage 20e | 4 | **2 of 6** | **-0.110** |"), `${cnt["20e"].worse} of ${cnt["20e"].pairs}, median ${cnt["20e"].median.toFixed(3)}`);
    const clocks = Object.values(agree).map((x) => x.clock), cuts = Object.values(agree).map((x) => x.cut);
    ok("THE CONTROL IS THE STEADY ONE: over six day sets the clock arm's own agreement spans 0.065 and the cut's 0.561, nearly nine times wider",
        near(Math.min(...clocks), 0.458, 1e-2) && near(Math.max(...clocks), 0.523, 1e-2) && near(Math.max(...clocks) - Math.min(...clocks), 0.065, 2e-2)
        && near(Math.max(...cuts) - Math.min(...cuts), 0.561, 2e-2) && sec.includes("**0.458 to 0.523, a range of 0.065**") && sec.includes("**-0.039 to 0.522, a range of 0.561**"),
        `clock ${Math.min(...clocks).toFixed(3)} to ${Math.max(...clocks).toFixed(3)}, cut ${Math.min(...cuts).toFixed(3)} to ${Math.max(...cuts).toFixed(3)}`);
    ok("...so every one of the six clock readings sits inside the registered 0.40 to 0.60 band, which is where that bar comes from",
        clocks.every((x) => x >= Y.SPREAD.bars.steadyLo && x <= Y.SPREAD.bars.steadyHi) && sec.includes("the band every one of the six spent readings sits in"));
    ok("the runner prints those four declared readings beside the fresh three, and its table matches the note",
        /DECLARED IN 55\.2 BEFORE ANY HOUR OF THIS ROUND RAN, SCORING NOTHING/.test(runner) && six.every((f) => runner.includes(`stage ${f}`))
        && runner.includes('count: "11 of 15"') && runner.includes('count: " 8 of 15"') && runner.includes("clock: 0.478") && runner.includes("cut: 0.522"));
    ok("...and no registered row turns on them: SPENT is printed and never scored", !/SPENT/.test(mod) && !new RegExp("SPENT").test(mod) && /They score NOTHING and no row turns on them/.test(runner));
}

console.log("5. THE NOTE'S OTHER CHOICES, the forecasts, and the hours");
ok("the section is registered before its code, with the round's own title", /^\n## 55\. STAGE 20j -- HOW WIDE IS THE DAY-PAIR COUNT\? \(registered 2027-01-01, before any of its code is written\)/.test(sec));
ok("every row in the module has a forecast in the note and every forecast in the note has a row, the claim apart",
    Object.keys(Y.SPREAD.forecast).filter((k) => k !== "CLAIM").every((k) => sec.includes(`| **${k}** |`)) && Object.keys(Y.SPREAD.forecast).length === 14);
for (const [k, v] of Object.entries(Y.SPREAD.forecast)) {
    if (k === "CLAIM") { ok("the claim's forecast is the note's 0.55", v === 0.55 && sec.includes("Forecast **0.55**")); continue; }
    const row = sec.split(`| **${k}** |`)[1]?.split("\n")[0] ?? "";
    ok(`the forecast for ${k} is the note's ${v.toFixed(2)}`, row.trim().endsWith(`| ${v.toFixed(2)} |`), row.trim().slice(-14));
}
ok("THE RANGE IS AT LEAST FOUR and THE COUNT STRADDLES are forecast at 0.50 and 0.55 -- the round's two honest coin-flips",
    Y.SPREAD.forecast["THE RANGE IS AT LEAST FOUR"] === 0.50 && Y.SPREAD.forecast["THE COUNT STRADDLES"] === 0.55);
ok("the clock's day, the band, the jitter, the phases, the read-outs and the oscillator are sections 47 to 54's, imported and not rewritten",
    /import \{ CLOCK, OSC, waveOf \} from "\.\/flyClock\.mjs"/.test(mod) && /import \{ SHAPE, groupMv, jitterOf \} from "\.\/flyClockShape\.mjs"/.test(mod)
    && !/const SHAPE|const OSC|const CLOCK/.test(mod) && sec.includes("imported rather than written again"));
ok("54.5's design fault is the rule this round keeps, in the note and in the module", /\*\*No row in 55\.4 presupposes the outcome of another row\*\*/.test(sec)
    && /54\.5'S OWN DESIGN FAULT IS THE RULE THIS FILE KEEPS/.test(mod));
ok("the note says what it cannot say, including that three readings are not a distribution", /\*\*THREE READINGS ARE NOT A DISTRIBUTION\.\*\*/.test(sec)
    && /no confidence interval is computed for it/.test(sec) && /still not fifteen independent trials/.test(sec) && /Nothing in this round bears on any living fly/.test(sec));
ok("the note names the third outcome and says the rule deliberately does not claim it", /AND THE THIRD OUTCOME IS THE INTERESTING ONE AND THE CLAIM RULE DELIBERATELY DOES NOT CLAIM IT/.test(sec)
    && /a claim that is SUPPORTED by two opposite outcomes claims nothing/.test(sec));
ok("the module names the run it is for, and the runner writes exactly there", Y.SPREAD.run === "brain/flyDay-stage20j.run.json" && sec.includes("`brain/flyDay-stage20j.run.json`")
    && /const ENG = .*, RUN = path\.join\(ENG, SPREAD\.run\);/.test(runner) && /file: "brain\/flyClockSpread\.mjs"/.test(runner));
ok("the order and the file names are the note's", sec.includes("**The order:** this section, then the code, then the run (committed unread), then the read, once.")
    && ["brain/flyClockSpread.mjs", "tools/flyClockSpreadRun.mjs", "tools/ship/flyClockSpread-selfcheck.mjs", "brain/flyDay-stage20j.run.json"].every((f) => sec.includes(f)));

console.log("6. THE CURRENTS, THE PLAN AND THE RUNNER");
{   // groupsOf keys by GROUP name (M, E, DN1P, ...) and ALSO by raw cell type, and currentsOf walks the GROUP names while the silencing walks the cell types -- so a fixture needs both.
    const groups = { CLOCK: [0, 1, 2, 3], M: [2], E: [3], DN1P: [0, 1], DN1pA: [0], DN1pB: [1] };
    for (const g of Object.keys(C.CLOCK.types)) if (!groups[g]) groups[g] = [];
    const wave = Y.waveOf(), n0 = 6;
    const whole = Y.currentsOf(wave, "WHOLE_B", 7, groups, n0, 1008), cut = Y.currentsOf(wave, "FULL_B", 7, groups, n0, 1008);
    ok("every non-clock cell carries the 4.0 mV tone and nothing else, in every arm", [...whole.iExt.slice(4)].every((x) => x === Math.fround(O.OUT.tone))
        && [...cut.iExt.slice(4)].every((x) => x === Math.fround(O.OUT.tone)) && [...Y.currentsOf(wave, "TONE", 7, groups, n0, 864).iExt].every((x) => x === Math.fround(O.OUT.tone)));
    ok("a set's clock and cut differ ONLY in which cells are silenced, never in the currents", String(whole.iExt) === String(cut.iExt)
        && String(whole.silenced) === "0,0,0,0,0,0" && String(cut.silenced) === "1,1,0,0,0,0");
    ok("the FLAT arm holds every clock group at the note's midpoint plus its jitter", [...Y.currentsOf(wave, "FLAT", 3, groups, n0, 864).iExt.slice(0, 4)]
        .every((x, i) => near(x, Math.fround(S.SHAPE.mid + S.jitterOf(864, i)), 1e-6)));
    ok("an arm the register does not name is refused by name", (() => { try { Y.currentsOf(wave, "FULL_D", 0, groups, n0, 1); return false; } catch (e) { return /not one of the registered arms/.test(e.message); } })());
    const plan = Y.planOf();
    ok("THE PLAN IS IN A DEFINED ORDER -- arm by arm, then day by day, then hour by hour -- so the job queue and the progress log are the same on every box",
        plan[0].arm === "WHOLE_A" && plan[0].day === 36 && plan[0].h === 0 && plan[23].h === 23 && plan[24].day === 37
        && plan[144].arm === "FULL_A" && plan.at(-1).arm === "TONE" && plan.at(-1).h === 23
        && plan.every((j, i) => i === 0 || j.arm !== plan[i - 1].arm || j.day > plan[i - 1].day || (j.day === plan[i - 1].day && j.h === plan[i - 1].h + 1)));
    ok("the plan runs each arm over its own days, hour by hour, with the seed of an hour being day times 24 plus the hour",
        plan.every((j) => j.seed === j.day * 24 + j.h && Y.daysOf(j.arm).includes(j.day)) && plan.filter((j) => j.arm === "TONE").length === 24
        && plan.filter((j) => j.arm === "WHOLE_C").length === 144 && Y.SPREAD.sets.every((s) => plan.filter((j) => j.arm === Y.setArms(s).cut).length === 144));
    ok("the runner refuses to run at all if the plan is not the registered 960 hours or the sets share a day",
        /if \(planOf\(\)\.length !== SPREAD\.hours \|\| !disjoint\(\)\) throw new Error/.test(runner));
    ok("the runner's smoke writes where --out says and NEVER over the registered run", /const where = smoke \? arg\("--out", "\/tmp\/smoke-stage20j\.json"\) : RUN;/.test(runner)
        && runner.indexOf("fs.writeFileSync(where") > runner.indexOf("const where = smoke"));
    ok("the runner records the sets, their days, the hour count and each arm's own day list, so the read can check them", /sets: \[\.\.\.SPREAD\.sets\]/.test(runner)
        && /setDays: Object\.fromEntries/.test(runner) && /hours: planOf\(\)\.length/.test(runner) && /armDaysList: Object\.fromEntries/.test(runner));
    ok("the runner's banner is the claim and it prints the third case when it comes", /ONE SIX-DAY READING CANNOT SETTLE THE DAY-PAIR COUNT: \$\{s\.claim\}/.test(runner)
        && /if \(s\.thirdCase\) console\.log\("AND IT IS THE THIRD CASE 55\.4 NAMED/.test(runner));
    ok("...and it prints the three counts as a table with their range, so the spread is read and not inferred",
        /THE COUNT IS THE MEASUREMENT/.test(runner) && /the three fresh counts: \$\{sp\.list\.join\(", "\)\} of 15 -- range \$\{sp\.range\} pairs/.test(runner));
}

console.log("7. THE THIRTEEN ROWS, on made-up runs");
{   const build = globalThis.__build;
    const docOf = (arms) => ({
        section: 55, sets: [...Y.SPREAD.sets], setDays: Object.fromEntries(Y.SPREAD.sets.map((s) => [s, [...Y.SPREAD.setDays[s]]])), hours: 960,
        armDays: { ...Y.SPREAD.armDays }, silence: JSON.parse(JSON.stringify(Y.SPREAD.silence)), cutSizes: Object.fromEntries(Y.armsOf().map((a) => [a, Y.cutSize(a)])),
        cells: { ...C.CLOCK.counts }, graph: C.CLOCK.graph, readout: { ...readFile.counts }, tone: O.OUT.tone,
        band: { lo: S.SHAPE.mv.lo, hi: S.SHAPE.mv.hi, mid: S.SHAPE.mid, jitter: S.SHAPE.jitter, salt: S.SHAPE.salt },
        phases: { ...S.SHAPE.peak }, flat: [...S.SHAPE.flat], osc: { params: { ...C.OSC } }, arms,
    });
    const held = (s) => Object.fromEntries(Object.entries(s.rows).map(([k, r]) => [k, r.held]));
    // (a) THE STRADDLE: two sets at 14 and one at 9 -- the same registered test coming out both ways on equally valid day sets.
    const sv = Y.score(docOf(build([0, 0, 4])));
    const h = held(sv);
    ok("a run whose three counts STRADDLE section 53's bar reads SUPPORTED", sv.whole && sv.claim === "SUPPORTED" && sv.thirdCase === false
        && h["THE COUNT STRADDLES"] === true && h["NOT ALL FIFTEEN"] === true && h["THE RANGE IS AT LEAST FOUR"] === true && h["STILL UP OVERALL"] === true
        && h.CELLS === true && h["SILENT TONE"] === true && h.REACHES === true && h.CALM === true && h["DAY AGAIN"] === true && h["THE CONTROL IS STEADY"] === true && h["FLAT UNSHAPED"] === true,
        `${sv.seen.spread.list.join(", ")} of 15, range ${sv.seen.spread.range}, claim ${sv.claim}`);
    ok("...and in that same run the night and depth rows MISS, because the fixture lifts nothing -- which is why section 7 needs two fixtures",
        h["NIGHT AGAIN"] === false && h["DEPTH AGAIN"] === false, `${sv.seen.nights.rose} of 18 up, ${sv.seen.nights.lost} of 18 down`);
    // (b) ALL THREE AT OR ABOVE THE BAR: the REFUTED leg.
    const rv = Y.score(docOf(build([0, 0, 0])));
    ok("a run whose three counts ALL clear the bar reads REFUTED, with the straddle row missing", rv.whole && rv.claim === "REFUTED"
        && held(rv)["THE COUNT STRADDLES"] === false && rv.seen.spread.allAbove === true && rv.thirdCase === false,
        `${rv.seen.spread.list.join(", ")} of 15, claim ${rv.claim}`);
    // (c) ALL THREE BELOW THE BAR: the third case, UNDECIDED on purpose and reported so it cannot pass unnoticed.
    const tv = Y.score(docOf(build([4, 4, 5])));
    ok("a run whose three counts are ALL BELOW the bar reads UNDECIDED and RAISES THE THIRD CASE", tv.whole && tv.claim === "UNDECIDED" && tv.thirdCase === true
        && tv.seen.spread.allBelow === true && held(tv)["THE COUNT STRADDLES"] === false,
        `${tv.seen.spread.list.join(", ")} of 15, third case ${tv.thirdCase}`);
    ok("...and STILL UP OVERALL misses there, since 19 of 45 is under the registered 27", held(tv)["STILL UP OVERALL"] === false, tv.rows["STILL UP OVERALL"].said);
    // (d) THE NIGHT AND THE DEPTH, on a fixture that lifts the night.
    const nv = Y.score(docOf(build([0, 0, 0], { amp: 2, rough: 0, night: 3 })));
    ok("a run whose cut lifts the night on every day reads NIGHT AGAIN and DEPTH AGAIN", nv.whole && held(nv)["NIGHT AGAIN"] === true && held(nv)["DEPTH AGAIN"] === true,
        `${nv.seen.nights.rose} of 18 up, median ${nv.seen.nights.medianRise.toFixed(2)}`);
    // (e) THE CONTROL OUT OF BAND: a clock arm that agrees with itself at 0.88 is not the steady control the round assumes.
    const qv = Y.score(docOf(build([0, 0, 0], { amp: 3 })));
    ok("a clock arm that agrees with itself ABOVE 0.60 misses THE CONTROL IS STEADY while DAY AGAIN still comes, and the claim falls to UNDECIDED",
        qv.whole && held(qv)["THE CONTROL IS STEADY"] === false && held(qv)["DAY AGAIN"] === true && qv.claim === "UNDECIDED",
        qv.rows["DAY AGAIN"].said);
    ok("...and in that run all three counts are fifteen, so NOT ALL FIFTEEN misses too", held(qv)["NOT ALL FIFTEEN"] === false, qv.rows["NOT ALL FIFTEEN"].said);
    // (e2) ONE SET'S CLOCK OUT OF BAND WHILE THE OTHER TWO ARE IN IT. DAY AGAIN and THE CONTROL IS STEADY both ask EVERY set, not any set, and nothing else in this gate distinguishes the two.
    const ov = Y.score(docOf(build([0, 0, 4], { amps: [7, 7, 22] })));
    ok("a run where ONE of the three clock sets falls below 0.40 misses DAY AGAIN and THE CONTROL IS STEADY, though the other two clear it",
        ov.whole && held(ov)["DAY AGAIN"] === false && held(ov)["THE CONTROL IS STEADY"] === false && ov.claim === "UNDECIDED"
        && ov.seen.clocks.filter((x) => x >= 0.40).length === 2, ov.rows["DAY AGAIN"].said);
    // (e3) A NIGHT LIFT SO LARGE THE NIGHT BECOMES THE BUSIEST WINDOW: the rise still reads on all eighteen days, and the depth now GROWS rather than flattening.
    // This is the one fixture that tells NIGHT AGAIN and DEPTH AGAIN apart, since in (d) both come on all eighteen and either row would pass while reading the other's number.
    const bigv = Y.score(docOf(build([0, 0, 0], { amp: 2, rough: 0, night: 10 })));
    ok("a night lifted clean past the rest of the day reads NIGHT AGAIN and MISSES DEPTH AGAIN, which is the only fixture that tells the two rows apart",
        bigv.whole && held(bigv)["NIGHT AGAIN"] === true && held(bigv)["DEPTH AGAIN"] === false && bigv.seen.nights.rose === 18 && bigv.seen.nights.lost < 16,
        `${bigv.seen.nights.rose} of 18 up, ${bigv.seen.nights.lost} of 18 down`);
    // (f) A TONE THAT FIRES, a loud hour, and a flat control that agrees.
    {   const a2 = build([0, 0, 4]); a2.TONE[0][5] = { ...a2.TONE[0][5], spikes: 1 };
        ok("a tone that fires one spike in one hour misses SILENT TONE", held(Y.score(docOf(a2)))["SILENT TONE"] === false);
        const a3 = build([0, 0, 4]); a3.WHOLE_A[0][0] = { ...a3.WHOLE_A[0][0], spikes: 3000000 };
        ok("an hour over two million spikes misses CALM", held(Y.score(docOf(a3)))["CALM"] === false);
        const a4 = build([0, 0, 4]); a4.FLAT = a4.WHOLE_A.slice(0, 3);
        ok("a flat control that agrees like a shaped day misses FLAT UNSHAPED", held(Y.score(docOf(a4)))["FLAT UNSHAPED"] === false);
        const a5 = build([0, 0, 4]); a5.WHOLE_B[2] = a5.WHOLE_B[2].map((x) => ({ ...x, hz: { ...x.hz, DN: 0 } }));
        ok("a clock day whose descending cells never fire misses REACHES", held(Y.score(docOf(a5)))["REACHES"] === false);
    }
    // (g) THE INTEGRITY TERM: every clause refuses by name, and a refused run weighs NOTHING.
    {   const bad = (f) => { const d = docOf(build([0, 0, 4])); f(d); return Y.score(d); };
        const cases = [
            ["a spent seed", (d) => { d.arms.WHOLE_A[0][0] = { ...d.arms.WHOLE_A[0][0], seed: 863 }; }, /not a run of days never run/],
            ["a set's days changed", (d) => { d.setDays.B = [42, 43, 44, 45, 46, 99]; }, /are not the registered ones/],
            ["the hour count changed", (d) => { d.hours = 816; }, /not the registered 960 hours/],
            ["a cut of the wrong size", (d) => { d.cutSizes.FULL_B = 8; }, /not the registered twelve cells/],
            ["a changed cell count", (d) => { d.cells.DN1pB = 5; }, /cell counts, graph, read-outs or tone/],
            ["a changed band", (d) => { d.band.mid = 9.0; }, /band, jitter, phases or oscillator/],
        ];
        for (const [what, f, why] of cases) {
            const s2 = bad(f);
            ok(`a run with ${what} is refused by name and weighs nothing`, s2.whole === false && why.test(s2.why) && s2.rows.CELLS.held === null && s2.claim === "UNDECIDED", s2.why);
        }
        ok("...and brierOf counts only the rows a run could weigh, plus the claim", (() => { const s2 = bad((d) => { d.hours = 1; }); return Y.brierOf(s2) === (Y.SPREAD.forecast.CLAIM - 0) ** 2; })());
    }
    ok("the Brier score is the mean of the rows' squared errors and the claim's", (() => {
        const l = Object.values(sv.rows).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2);
        l.push((Y.SPREAD.forecast.CLAIM - 1) ** 2);
        return near(Y.brierOf(sv), l.reduce((a, x) => a + x, 0) / l.length);
    })(), Y.brierOf(sv).toFixed(4));
}

console.log(`\n  ${fails === 0 ? "PASS" : "FAIL"}  ${n} checks, ${fails} red`);
process.exit(fails === 0 ? 0 : 1);
