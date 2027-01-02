// WebGLEngine/tools/ship/flyClockDepth-selfcheck.mjs -- STAGE 20k (brain/FLY_DAY_DEMO_WIP.md section 56): DOES THE CUT SCALE THE DAY'S DEPTH DOWN, OR REPLACE IT? Holds brain/flyClockDepth.mjs.
// THE PROPORTION IS THE MEASUREMENT AND IT IS A BAND, NOT A FLOOR, so section 7 drives the fixture to BOTH sides of it -- a run where the depth falls on all 24 days must MISS the row, which is the only thing in the section that can catch
// "the effect is universal after all", and a run where it falls on 10 must miss it too. A floor could only ever fail downwards; 55.4's row did exactly that and said nothing about where the value sits.
// AND THE ONE NUMBER ARITHMETIC DOES NOT FORCE IS THE ONLY ONE THE CLAIM TURNS ON. The loss IS the clock's depth minus the cut's, so the practice's threshold reading and both correlations of the loss with an arm's depth are partly circular and
// 56.1 records that they are deliberately not registered. The gate's main fixture is built so the circular slip is CAUGHT: with the two arms' depths uncorrelated at -0.030 the loss still correlates with the clock's depth at +0.491, well
// outside the registered 0.30 band, so a linkOf that read the loss instead of the cut would miss the row it is supposed to carry.
// THE FIXTURE CONTROLS EVERY DAY'S TWO DEPTHS EXACTLY, which is what lets each row be driven on its own: an hour's rate is a base plus the day's depth times a window profile whose four window means span exactly 1, plus a night lift on the cut,
// plus a wiggle that is MEAN-ZERO WITHIN EACH WINDOW. The wiggle moves every correlation between days and moves no window mean at all, so depthOf reads back the designed depth to the last decimal while the repeatability count stays tunable.
// ONE REGISTERED ROW RESTATES ANOTHER'S HALF and 56.4 says so in place, before this gate was written: THE DEPTH FALLS ON MOST DAYS BUT NOT NEARLY ALL is two rows in one, its lower half being 55.4's DEPTH AGAIN asked at the right proportion.
// They are kept as ONE row, scored as one row, held here by text, and recorded in this header rather than counted as a guard -- the TENTH time in this file (49's freshness row, 50's matched-size clause, 51's seed inequality, 52's three dose
// relations, 53's subset clause, 54's two, 55's three). The 1,248-hour clause earns its place all the same: 53.3's hour count was wrong and had to be corrected in place.
// Broken on copies, 2027-01-02: SABOTAGED 92 WAYS, 92 CAUGHT, each by name. The first pass caught 79 and left thirteen, and they sorted into four kinds:
// (1) SIX WERE REAL GAPS IN THE ROWS THE CLAIM TURNS ON, every one now fixtured and confirmed red on a re-run. THE SPREAD IS NOT THE SPAN (a clock arm with two far-out days has the wider span while the cut has the wider spread, which is
//     the distinction the row makes); WIDER IS STRICT, and only a cut that repeats the clock's own days gives the two spreads bit for bit, which is the one reading that tells > from >= -- a cut shifted down by a constant lands 1.7e-16 BELOW
//     and answers the same either way; THE LINK IS AN ABSOLUTE VALUE, so an anti-correlated cut must miss the row as surely as one that tracks the clock; THE REFUTE LEG IS NOT THE BAND, which needed a link of 0.376 -- outside the 0.30 band
//     and under the 0.50 leg -- with the cut the narrower arm; REFUTED NEEDS BOTH ITS LEGS, which needed a cut scaling the depth UP, correlated at 1 and the WIDER arm; and brierOf weighing a row that was never scored.
// (2) THREE WERE REAL GAPS IN THE BASICS: the reaches bar itself (an arm that fires in every hour but at 0.5 Hz), CALM's finiteness half, and the hour-by-hour seed check, which needed a run with its days SHUFFLED -- every seed fresh, and
//     refused only by that clause.
// (3) THREE WERE RESTATEMENTS OF THE FROZEN REGISTER, now held by text and recorded in 56.4 in place: the 1,248-hour clause, the cut-size clause, and -- the one that matters -- THE FRESHNESS CLAUSE'S TWO MASKING HALVES. Weakening its
//     `every` to a `some` changed no reading of any fixture, because a spent seed is by definition below the registered minimum and the minimum pin rejects every seed the `every` would. I HAD WRITTEN IN 56.4 THAT THERE WAS NO SUCH MASKING
//     HALF HERE; the sweep proved otherwise and the paragraph is corrected in place, before any hour of the round was run. That makes four restatements in this one section and the eleventh in the file, and sharpens 55.4's habit: when I
//     claim to have checked a guard, I had better have broken it to find out.
// (4) AND ONE WAS MALFORMED: cutting the two rows out of the claim's conditional left a dangling `?` and the module would not parse, which is a THREW and not a catch. Remade as `true ? "SUPPORTED"` it went red 6 ways.
// NOT MEASURED here: the recorded trials (they need his 166,700-cell graph, which is not in the tree), nor any living fly. Sections 46 to 55's code is held by their own gates and is not re-checked.
//
// Run: node tools/ship/flyClockDepth-selfcheck.mjs      about 10 seconds
"use strict";
import fs from "node:fs";
import * as Y from "../../brain/flyClockDepth.mjs";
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
const mod = text("brain/flyClockDepth.mjs"), runner = text("tools/flyClockDepthRun.mjs");
const note = text("brain/FLY_DAY_DEMO_WIP.md"), sec = note.slice(note.indexOf("\n## 56. "), note.indexOf("\n### 56.5") > 0 ? note.indexOf("\n### 56.5") : undefined);
const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;

console.log("1. THE REGISTER: twenty-four fresh days, 1,248 hours, and days no stage has run");
ok("the arms are exactly the four registered ones -- one clock, one twelve-cell cut, a flat control and the tone alone",
    String(Y.armsOf()) === "WHOLE,FULL,FLAT,TONE" && Object.keys(Y.DEPTH.silence).length === 4
    && Y.armsOf().every((a) => Array.isArray(Y.DEPTH.silence[a]) && Number.isInteger(Y.DEPTH.sizes[a])));
ok("the days are the note's twenty-four, in order and with no repeat", Y.DEPTH.days.length === 24 && String(Y.DEPTH.days) === String(Array.from({ length: 24 }, (_, i) => 54 + i))
    && new Set(Y.DEPTH.days).size === 24 && sec.includes("**days 54 to 77, seeds 1296 to 1871**"), `days ${Y.DEPTH.days[0]} to ${Y.DEPTH.days[23]}`);
ok("...and the clock and the cut run THE SAME days, which is what makes the loss a paired difference",
    String(Y.daysOf("WHOLE")) === String(Y.DEPTH.days) && String(Y.daysOf("FULL")) === String(Y.DEPTH.days)
    && sec.includes("**the same days at the same seeds**"));
ok("the short arms take the first days of the run, and only those", String(Y.daysOf("FLAT")) === "54,55,56" && String(Y.daysOf("TONE")) === "54"
    && sec.includes("**FLAT takes days 54 to 56 and TONE day 54.**"));
ok("THE PLAN IS EXACTLY THE REGISTERED 1,248 HOURS, and the note's own arithmetic says how", Y.planOf().length === 1248 && Y.DEPTH.hours === 1248
    && Y.armsOf().reduce((a, x) => a + Y.DEPTH.armDays[x], 0) === 52 && 52 * C.CLOCK.hours === 1248
    && sec.includes("**Four arms, 1,248 hours, the longest run in this file.**") && sec.includes("is **52 arm-days**; 52 times 24 is **1,248 hours**"), `${Y.planOf().length} hours over 52 arm-days`);
ok("the twenty-four days make exactly 276 day-pairs, and the note registers that number", Y.pairCount() === 276 && (24 * 23) / 2 === 276
    && Y.DEPTH.bars.pooled === 166 && sec.includes("over all **276** fresh day-pairs"), `${Y.pairCount()} pairs`);
ok("the cut is the registered twelve cells, by the circuit's own counts", Y.cutSize("FULL") === 12 && String(Y.DEPTH.silence.FULL) === "DN1pA,DN1pB"
    && Y.armsOf().every((a) => Y.cutSize(a) === Y.DEPTH.sizes[a]) && String(Y.cutArms()) === "FULL"
    && C.CLOCK.counts.DN1pA + C.CLOCK.counts.DN1pB === 12 && sec.includes("**The cut is the same twelve cells**"));
ok("the seeds are the note's and every one is past the 0 to 1295 already spent", Y.DEPTH.spent.hi === 1295
    && Y.planOf().every((x) => x.seed > 1295) && Math.min(...Y.planOf().map((x) => x.seed)) === 1296 && Math.max(...Y.planOf().map((x) => x.seed)) === 1871
    && new Set(Y.planOf().map((x) => x.seed)).size === 576);
{   const spent = new Set();
    for (const f of ["20c", "20d", "20e", "20f", "20g", "20h", "20i", "20j"]) for (const x of Object.values(JSON.parse(text(`brain/flyDay-stage${f}.run.json`)).arms).flat(2)) spent.add(x.seed);
    ok("...and all EIGHT recorded runs really spent 0 to 1295, none of which is touched here", Math.min(...spent) === 0 && Math.max(...spent) === 1295 && spent.size === 1296
        && Y.planOf().every((x) => !spent.has(x.seed)), `${spent.size} seeds spent across stages 20c to 20j`);
}
ok("the seed of an hour is the file's own rule, day times 24 plus the hour", Y.seedOf(54, 0) === 1296 && Y.seedOf(77, 23) === 1871 && Y.planOf().every((x) => x.seed === x.day * 24 + x.h));
ok("NO DAY SETS, and the note says why", !/DEPTH\.sets|setDays|setArms|SPREAD/.test(mod) && /\*\*No day sets\.\*\*/.test(sec) && /55\.5 already established what six days at a time can and cannot say/.test(sec));
ok("no extra arms, and the note says why", Y.armsOf().length === 4 && /\*\*No extra arms\.\*\* No single-type arm, no matched-kind arm, no sham cut/.test(sec));

console.log("2. THE PROPORTION IS THE MEASUREMENT -- and the measure itself must not change");
ok("NO NEW MEASURE IS DEFINED HERE: depthOf, nightRise, depthLoss and pairedOf are section 51's and pairDropOf section 53's, imported and not redefined",
    /import \{ nightRise, depthLoss, depthOf, medianOf, pairedOf \} from "\.\/flyClockNight\.mjs"/.test(mod) && /import \{ pairDropOf \} from "\.\/flyClockRepeat\.mjs"/.test(mod)
    && !/function depthOf|const depthOf *=|function depthLoss|const depthLoss *=|function pairDropOf|const pairDropOf *=|function pairedOf/.test(mod)
    && Y.depthOf === N.depthOf && Y.depthLoss === N.depthLoss && Y.nightRise === N.nightRise && Y.pairedOf === N.pairedOf && Y.pairDropOf === P.pairDropOf
    && sec.includes("**No new measure is defined.**"));
ok("...and the three new functions are READINGS of the recorded days, each built on the imported depthOf",
    /export function fellOf|export function depthsOf|export function linkOf/.test(mod) && (mod.match(/depthOf\(d\)/g) ?? []).length >= 2
    && /[Tt]he three new functions are \*readings\* of the recorded days/.test(sec));
{   // THE FIXTURE. An hour's rate is a base, plus this day's depth times a window profile whose four window means are 0, 1, 0.5 and 0 -- a span of exactly 1 -- plus a night lift on the cut, plus a wiggle that is MEAN-ZERO WITHIN EACH WINDOW.
    // The wiggle moves the correlation between any two days and moves NO window mean, so depthOf reads back the designed depth exactly while the repeatability count stays tunable. The night lift must stay under the smallest cut depth,
    // or it becomes the cut day's own deepest window and the designed depth stops being the depth.
    const BASE = 5;
    const prof = (h) => (h >= 6 && h <= 11 ? 1 : h >= 12 && h <= 17 ? 0.5 : 0);
    const rnd = (s) => { let x = s >>> 0; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); };
    const wiggleOf = (seed, amp) => {                               // six hours a window, three up and three down: the window mean is untouched to the last bit
        const r = rnd(seed), w = new Array(C.CLOCK.hours).fill(0);
        for (let a = 0; a < 24; a += 6) { const signs = [1, 1, 1, -1, -1, -1].sort(() => r() - 0.5); for (let k = 0; k < 6; k++) w[a + k] = signs[k] * amp * (0.5 + r()); 
            const m = mean(w.slice(a, a + 6)); for (let k = 0; k < 6; k++) w[a + k] -= m; }
        return w;
    };
    const dayOf = (depth, lift, wig, s0) => Array.from({ length: C.CLOCK.hours }, (_, h) => ({
        h, seed: s0 + h, spikes: 9, fired: 5, finite: true,
        hz: { DN: BASE + depth * prof(h) + (h >= 18 ? lift : 0) + wig[h], EXR: 1, PC1: 1 },
    }));
    const build = ({ clock, cut, lift = 1.2, clockWig = 0.4, cutWig = 1.6, sameCutWig = false, clockPerDay = false, mirror = false }) => {
        const arms = { WHOLE: [], FULL: [], FLAT: [], TONE: [] };
        for (let i = 0; i < 24; i++) {
            const s0 = Y.DEPTH.days[i] * 24;
            arms.WHOLE.push(dayOf(clock[i], 0, wiggleOf(clockPerDay ? 100 + i * 7 : 100, clockWig), s0));
            arms.FULL.push(mirror ? arms.WHOLE[i].map((x) => ({ ...x })) : dayOf(cut[i], lift, wiggleOf(sameCutWig ? 100 : 700 + i * 13, sameCutWig ? clockWig : cutWig), s0));
        }
        for (let i = 0; i < 3; i++) { const r = rnd(9000 + i); arms.FLAT.push(Array.from({ length: C.CLOCK.hours }, (_, h) => ({ h, seed: (54 + i) * 24 + h, spikes: 9, fired: 5, finite: true, hz: { DN: 3 + (r() - 0.5) * 6, EXR: 1, PC1: 1 } }))); }
        arms.TONE = [Array.from({ length: C.CLOCK.hours }, (_, h) => ({ h, seed: 54 * 24 + h, spikes: 0, fired: 0, finite: true, hz: { DN: 0, EXR: 0, PC1: 0 } }))];
        return arms;
    };
    // The main fixture's twenty-four depth pairs, picked so the two arms are UNCORRELATED while the loss still correlates with the clock's depth -- which is how the circular slip is caught.
    const CLOCK24 = [4.2, 4.8, 3.6, 4.5, 3.9, 5.1, 4.0, 4.4, 3.5, 4.7, 4.1, 4.9, 3.8, 4.3, 4.6, 3.7, 5.0, 4.2, 3.9, 4.5, 4.0, 4.8, 3.6, 4.4];
    const CUT24 = [2.6, 4.9, 2.1, 3.0, 4.2, 3.3, 2.2, 1.9, 3.8, 2.5, 3.6, 2.0, 4.0, 1.7, 3.1, 2.8, 3.4, 2.3, 4.1, 2.7, 1.8, 3.9, 3.7, 2.4];
    globalThis.__fix = { build, CLOCK24, CUT24 };
    const a = build({ clock: CLOCK24, cut: CUT24 });
    const dp = Y.depthsOf(a);
    ok("THE FIXTURE READS BACK THE DESIGNED DEPTHS EXACTLY, so every row below is driven and not approximated",
        dp.clock.every((x, i) => near(x, CLOCK24[i], 1e-12)) && dp.cut.every((x, i) => near(x, CUT24[i], 1e-12)) && dp.clock.length === 24,
        `clock ${dp.clock[0].toFixed(3)}.., cut ${dp.cut[0].toFixed(3)}..`);
    ok("...and the mean-zero wiggle really moves no window mean while it does move the agreement between days",
        near(D.windowsOf([a.WHOLE[0]]).morning, BASE, 1e-12) && near(D.windowsOf([a.WHOLE[0]]).middle, BASE + CLOCK24[0], 1e-12)
        && D.agreementOf(a.WHOLE).mean !== null && D.agreementOf(a.WHOLE).mean < 1,
        `clock agreement ${(D.agreementOf(a.WHOLE).mean ?? 0).toFixed(3)} over ${D.agreementOf(a.WHOLE).pairs} pairs`);
    const fl = Y.fellOf(a);
    ok("fellOf counts the days the depth fell and the days the night rose, from section 51's pairedOf unchanged",
        fl.days === 24 && fl.losses.length === 24 && fl.rises.length === 24
        && fl.losses.every((x, i) => near(x, CLOCK24[i] - CUT24[i], 1e-12))
        && JSON.stringify([fl.rose, fl.fell]) === JSON.stringify([N.pairedOf({ WHOLE: a.WHOLE, FULL: a.FULL }, "FULL").rose, N.pairedOf({ WHOLE: a.WHOLE, FULL: a.FULL }, "FULL").lost]),
        `fell ${fl.fell} of 24, rose ${fl.rose} of 24`);
    ok("...and the night rise is the night lift, day for day, which is what makes NIGHT AGAIN a different reading from the depth",
        fl.rises.every((x) => near(x, 1.2, 1e-12)) && fl.rose === 24, `median rise ${(fl.medianRise ?? 0).toFixed(3)}`);
    ok("depthsOf reads each arm's OWN per-day depth and says which arm is the wider",
        near(dp.sdClock, Math.sqrt(mean(CLOCK24.map((x) => (x - mean(CLOCK24)) ** 2))), 1e-12)
        && near(dp.sdCut, Math.sqrt(mean(CUT24.map((x) => (x - mean(CUT24)) ** 2))), 1e-12)
        && dp.wider === (dp.sdCut > dp.sdClock) && dp.wider === true,
        `sd clock ${dp.sdClock.toFixed(3)}, sd cut ${dp.sdCut.toFixed(3)}`);
    ok("...and the spans agree with the lists they are taken from", near(dp.spanClock, Math.max(...CLOCK24) - Math.min(...CLOCK24), 1e-12) && near(dp.spanCut, Math.max(...CUT24) - Math.min(...CUT24), 1e-12));
    const lk = Y.linkOf(a);
    ok("LINKOF READS THE TWO ARMS' DEPTHS AGAINST EACH OTHER -- the one number arithmetic does not force",
        near(lk.r, D.corrOf(CLOCK24, CUT24), 1e-12) && lk.inside === true && lk.scaling === false, `corr(clock, cut) = ${lk.r.toFixed(3)}`);
    ok("...AND THE CIRCULAR SLIP IS CAUGHT BY THIS FIXTURE: with the arms uncorrelated the LOSS still correlates with the clock's depth outside the registered band",
        Math.abs(D.corrOf(CLOCK24, CLOCK24.map((x, i) => x - CUT24[i]))) > Y.DEPTH.bars.link && Math.abs(lk.r) < Y.DEPTH.bars.link,
        `corr(clock, loss) = ${D.corrOf(CLOCK24, CLOCK24.map((x, i) => x - CUT24[i])).toFixed(3)} against the ${Y.DEPTH.bars.link} band`);
    ok("...and the module reads the correlation from depthsOf's two lists, never from a loss", /const d = depthsOf\(arms\), r = corrOf\(d\.clock, d\.cut\)/.test(mod) && !/corrOf\([^)]*loss/.test(mod));
    // A cut that SCALES the clock's depth: the same shape of day, six tenths as deep. This is what REFUTED looks like.
    const scaled = build({ clock: CLOCK24, cut: CLOCK24.map((x) => x * 0.6) });
    const lk2 = Y.linkOf(scaled), dp2 = Y.depthsOf(scaled);
    ok("A CUT THAT SCALES READS AS SCALING: perfectly correlated depths, and the cut the NARROWER arm",
        near(lk2.r, 1, 1e-9) && lk2.scaling === true && lk2.inside === false && dp2.wider === false, `corr ${lk2.r.toFixed(3)}, sd cut ${dp2.sdCut.toFixed(3)} against ${dp2.sdClock.toFixed(3)}`);
    ok("sdOf is the population standard deviation and says nothing of a single day", near(Y.sdOf([1, 2, 3, 4]), Math.sqrt(1.25), 1e-12) && Y.sdOf([3]) === null && Y.sdOf([]) === null);
    const pool = Y.pairDropOf(a.WHOLE, a.FULL);
    ok("the pooled repeatability is section 53's measure over all 276 pairs, a sign count and never a ratio",
        pool.pairs === 276 && pool.drops.length === 276 && JSON.stringify(pool) === JSON.stringify(P.pairDropOf(a.WHOLE, a.FULL)),
        `${pool.worse} of ${pool.pairs} worse, median ${(pool.median ?? 0).toFixed(3)}`);
    const same = build({ clock: CLOCK24, cut: CUT24, mirror: true });
    ok("...and a cut that repeats the clock's own days exactly puts every one of the 276 drops at zero, which is how the row can fail",
        P.pairDropOf(same.WHOLE, same.FULL).worse === 0 && P.pairDropOf(same.WHOLE, same.FULL).drops.every((x) => x === 0) && pool.worse > 0,
        `${P.pairDropOf(same.WHOLE, same.FULL).worse} of 276 against ${pool.worse}`);
}

console.log("3. THE ONE RESTATEMENT, kept as registered and held by text");
ok("56.4 says in place, before this gate, that the banded row is two rows in one and is SCORED AS ONE",
    sec.includes("**THE DEPTH FALLS ON MOST DAYS BUT NOT NEARLY ALL is two rows in one, and its upper half is the only thing in the section that can catch \"the effect is universal after all\".**")
    && sec.includes("**scored as one row**"));
ok("...and it names this as the eleventh such restatement, with the ten before it", sec.includes("the **eleventh** time a guard in this file has turned out to restate something already pinned")
    && sec.includes("49's freshness row, 50's matched-size clause, 51's seed inequality, 52's three dose relations, 53's subset clause, 54's two and 55's three"));
ok("...and it records that no row below presupposes the outcome of another, which is the one thing that did hold", sec.includes("no row below presupposes the outcome of another, which is 54.5's fault kept as a rule for the second round running"));
ok("the module's own header carries the same restatements and the same count", /ONE REGISTERED ROW RESTATES ANOTHER'S HALF/.test(mod) && /THE FRESHNESS CLAUSE'S TWO MASKING HALVES make four in this one section, and the eleventh in the file/.test(mod));
ok("54.5's design fault is kept as the rule for the second round running", /54\.5'S DESIGN FAULT IS THE RULE THIS FILE KEEPS FOR THE SECOND ROUND RUNNING: no row presupposes the outcome of another row/.test(mod)
    && sec.includes("which is 54.5's fault kept as a rule for the second round running"));
ok("...and CELLS' OTHER TWO RESTATING CLAUSES are in the module's text, kept and scored as registered",
    /const shape = planOf\(\)\.length === DEPTH\.hours && run\.hours === DEPTH\.hours/.test(mod)
    && /armsOf\(\)\.every\(\(a\) => cutSize\(a\) === DEPTH\.sizes\[a\]\) && !!run\.cutSizes/.test(mod));
ok("THE FRESHNESS CLAUSE'S HALVES MASK EACH OTHER, found in the sabotage sweep and corrected in 56.4 IN PLACE before any hour ran",
    /seeds\.every\(\(s\) => s > DEPTH\.spent\.hi\) && Math\.min\(\.\.\.seeds\) === seedOf\(DEPTH\.days\[0\], 0\)/.test(mod)
    && sec.includes("**AND A FOURTH, FOUND IN THE SABOTAGE SWEEP AND STILL BEFORE ANY HOUR WAS RUN, WHICH CORRECTS WHAT I WROTE TWO PARAGRAPHS AGO: CELLS' FRESHNESS CLAUSE HAS THE SAME MASKING HALVES SECTION 55's DID.**")
    && sec.includes("the **eleventh**"));
ok("the 1,248-hour clause is kept for 53.3's reason and says so in both places", /REGISTERED AS A NUMBER because 53\.3's hour count was wrong/.test(mod)
    && sec.includes("spelled out because 53.3's hour count was wrong and had to be corrected in place"));

console.log("4. 56.2's PRACTICE, recomputed here from the recorded runs -- it scores nothing and the rows must not match it");
{   const per = [];
    for (const f of ["20d", "20e", "20f", "20g", "20h", "20i"]) {
        const A = JSON.parse(text(`brain/flyDay-stage${f}.run.json`)).arms, c = A.FULL ? "FULL" : "CUT";
        if (!A.WHOLE || !A[c]) continue;
        const k = Math.min(A.WHOLE.length, A[c].length);                 // 20d's two arms are not the same length; pairedOf takes the shorter, so these lists must too
        per.push({ set: f, p: N.pairedOf({ WHOLE: A.WHOLE, [c]: A[c] }, c), clock: A.WHOLE.slice(0, k).map((d) => N.depthOf(d)), cut: A[c].slice(0, k).map((d) => N.depthOf(d)) });
    }
    const J = JSON.parse(text("brain/flyDay-stage20j.run.json")).arms;
    for (const s of ["A", "B", "C"]) per.push({ set: "20j" + s, p: N.pairedOf({ WHOLE: J[`WHOLE_${s}`], FULL: J[`FULL_${s}`] }, "FULL"), clock: J[`WHOLE_${s}`].map((d) => N.depthOf(d)), cut: J[`FULL_${s}`].map((d) => N.depthOf(d)) });
    const days = per.reduce((a, x) => a + x.p.days, 0), fell = per.reduce((a, x) => a + x.p.lost, 0), rose = per.reduce((a, x) => a + x.p.rose, 0);
    const allLoss = per.flatMap((x) => x.p.losses), allClock = per.flatMap((x) => x.clock), allCut = per.flatMap((x) => x.cut);
    ok("the practice really is 39 of 49 days, as 56.2 prints it", days === 49 && fell === 39 && sec.includes("| **all recorded** | **49** | **47 of 49** | **39 of 49** | **1.326** | **4.224, 0.650** | **2.825, 0.981** |"), `${fell} of ${days} fell`);
    ok("...and the night rose on 47 of the same 49, which is the asymmetry the round is about", rose === 47 && near(N.medianOf(allLoss), 1.326, 5e-4), `rose ${rose} of ${days}, median loss ${N.medianOf(allLoss).toFixed(3)}`);
    ok("...and the two arms' spreads and their near-zero link are the note's, to three decimals",
        near(mean(allClock), 4.224, 5e-4) && near(Y.sdOf(allClock), 0.650, 5e-4) && near(mean(allCut), 2.825, 5e-4) && near(Y.sdOf(allCut), 0.981, 5e-4)
        && near(D.corrOf(allClock, allCut), -0.052, 5e-4) && sec.includes("`corr(clock depth, cut depth) = -0.052`"),
        `clock ${mean(allClock).toFixed(3)}/${Y.sdOf(allClock).toFixed(3)}, cut ${mean(allCut).toFixed(3)}/${Y.sdOf(allCut).toFixed(3)}, link ${D.corrOf(allClock, allCut).toFixed(3)}`);
    ok("...and the seven six-day sets read 5, 6, 6, 6, 3, 5 and 3 of 6, as the note says",
        String(per.filter((x) => x.p.days === 6).map((x) => x.p.lost)) === "5,6,6,6,3,5,3" && sec.includes("read 5, 6, 6, 6, 3, 5 and 3 of 6"));
    ok("...AND THE CIRCULAR READING THE ROUND REFUSES TO REGISTER IS THE ONE 56.1 PRINTS, recomputed and matching",
        allClock.filter((x, i) => x < 4 && allLoss[i] > 0).length === 10 && allClock.filter((x) => x < 4).length === 17
        && allClock.filter((x, i) => x >= 4 && allLoss[i] > 0).length === 29 && allClock.filter((x) => x >= 4).length === 32
        && sec.includes("with the clock's depth under 4.0 Hz a cell the depth fell on 10 of 17 days, and at or above 4.0 on 29 of 32"),
        "10 of 17 under 4.0, 29 of 32 at or over");
    ok("...and both of the loss's own correlations, which no row turns on either", near(D.corrOf(allClock, allLoss), 0.582, 5e-4) && near(D.corrOf(allCut, allLoss), -0.842, 5e-4)
        && sec.includes("(+0.582 with the clock's, **-0.842** with the cut's)"));
    ok("THE BARS ARE NOT THE PRACTICE'S OWN NUMBERS: the band is wider than the practice's proportion and the night bar is under it",
        Y.DEPTH.bars.fellLo / 24 < fell / days && fell / days < Y.DEPTH.bars.fellHi / 24 && Y.DEPTH.bars.nightDays / 24 < rose / days,
        `band ${(Y.DEPTH.bars.fellLo / 24).toFixed(3)} to ${(Y.DEPTH.bars.fellHi / 24).toFixed(3)} around ${(fell / days).toFixed(3)}; night bar ${(Y.DEPTH.bars.nightDays / 24).toFixed(3)} under ${(rose / days).toFixed(3)}`);
    ok("...and 55.4's own floor, asked of this practice, would still have failed -- which is why the instrument changed and not the bar",
        16 / 18 > fell / days && Y.DEPTH.bars.fellLo / 24 < fell / days && fell / days < Y.DEPTH.bars.fellHi / 24 && sec.includes("**A proportion near four-fifths cannot be tested by a bar at eight-ninths on six days, and that is the whole of what went wrong in 55.4.**"));
}

console.log("5. THE NOTE'S CHOICES AND FORECASTS, row by row");
ok("the section is registered before the code and says so in its heading", /## 56\. STAGE 20K -- DOES THE CUT SCALE THE DAY'S DEPTH DOWN, OR REPLACE IT\? \(registered 2027-01-02, before any of its code is written/.test(sec)
    && sec.includes("Keith chose it from the two rounds 55.5 left open: \"Depth consistency\""));
ok("every one of the twelve rows in the note has a forecast in the module, and the module has no row the note does not", (() => {
    const rows = Object.keys(Y.DEPTH.forecast).filter((k) => k !== "CLAIM");
    return rows.length === 12 && rows.every((k) => sec.includes(`**${k}**`)) && (sec.match(/^\| \*\*[A-Z]/gm) ?? []).length === 12;
})(), `${Object.keys(Y.DEPTH.forecast).length - 1} rows`);
ok("every forecast is strictly between 0 and 1 and the claim's is the note's 0.60", Object.values(Y.DEPTH.forecast).every((x) => x > 0 && x < 1) && Y.DEPTH.forecast.CLAIM === 0.60
    && sec.includes("Forecast **0.60**."));
for (const [k, v] of Object.entries(Y.DEPTH.forecast)) if (k !== "CLAIM") ok(`  ...and ${k}'s forecast of ${v.toFixed(2)} is the one the note registers`, sec.includes(`| ${v.toFixed(2)} |`) && new RegExp(`\\*\\*${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\*\\*[^|]*\\|[^|]*\\| ${v.toFixed(2)} \\|`).test(sec));
ok("the bars are the note's numbers", Y.DEPTH.bars.reaches === 1.0 && Y.DEPTH.bars.calm === 2000000 && Y.DEPTH.bars.nightDays === 21 && Y.DEPTH.bars.fellLo === 16 && Y.DEPTH.bars.fellHi === 22 && Y.DEPTH.bars.loss === 1.0
    && Y.DEPTH.bars.link === 0.30 && Y.DEPTH.bars.refuteLink === 0.50 && Y.DEPTH.bars.pooled === 166 && Y.DEPTH.bars.agrees === 0.40 && Y.DEPTH.bars.disagrees === 0.20
    && sec.includes("median over 1.0 Hz a cell") && sec.includes("no hour of any arm is over 2,000,000 spikes") && sec.includes("**at least 21 of the 24 days**") && sec.includes("**between 16 and 22 of the 24 days**") && sec.includes("**between -0.30 and 0.30**"));
ok("the claim's three legs are the note's and the middle outcome is named as not a claim", sec.includes("**REFUTED** if those four basics come and **the two arms' depths correlate at 0.50 or more with the cut's spread no wider than the clock's**")
    && sec.includes("**AND THE MIDDLE OUTCOME IS COMMON AND IS NOT A CLAIM.**") && /a claim rule that resolves every possible reading is a claim rule that has stopped being a test/.test(sec));
ok("what it cannot say is carried forward and adds this round's six", sec.includes("Everything 48.4 to 55.4 list, unchanged. Six things this round's own design owes")
    && sec.includes("**TWENTY-FOUR DAYS ESTIMATE A PROPORTION TO ABOUT A TENTH, AND NO BETTER.**") && sec.includes("**A reading of 0.35 refutes nothing and supports nothing.**")
    && sec.includes("**Nothing in this round bears on any living fly**"));
ok("the order and the file names are the note's", sec.includes("**The order:** this section, then the code, then the run (committed unread), then the read, once.")
    && sec.includes("`brain/flyClockDepth.mjs`, `tools/flyClockDepthRun.mjs`, `tools/ship/flyClockDepth-selfcheck.mjs`, `brain/flyDay-stage20k.run.json`")
    && Y.DEPTH.run === "brain/flyDay-stage20k.run.json" && Y.DEPTH.section === 56);

console.log("6. THE CURRENTS, THE PLAN'S ORDER, AND THE RUNNER'S GUARDS");
{   const net = { n: 40 }, groups = {}; let i = 0;
    for (const g of Object.keys(C.CLOCK.types)) groups[g] = [i++, i++];
    for (const t of Object.keys(C.CLOCK.counts)) groups[t] = groups[t] ?? [i++];
    groups.CLOCK = Object.keys(C.CLOCK.types).flatMap((g) => groups[g]);
    const wave = C.waveOf();
    const c1 = Y.currentsOf(wave, "WHOLE", 8, groups, net.n, 1296);
    ok("every non-clock cell carries the tone and nothing else", c1.iExt[39] === Math.fround(O.OUT.tone) && c1.silenced.every((x) => x === 0));
    ok("the clock's cells carry this hour's millivolts plus the jitter, group by group",
        Object.keys(C.CLOCK.types).every((g) => groups[g].every((k) => near(c1.iExt[k], Math.fround(S.groupMv(wave, g, 8) + S.jitterOf(1296, k)), 1e-6))));
    const c2 = Y.currentsOf(wave, "FLAT", 8, groups, net.n, 1296);
    ok("the flat control holds the band's midpoint on every clock cell, at every hour",
        Object.keys(C.CLOCK.types).every((g) => groups[g].every((k) => near(c2.iExt[k], Math.fround(S.SHAPE.mid + S.jitterOf(1296, k)), 1e-6))));
    const c3 = Y.currentsOf(wave, "TONE", 8, groups, net.n, 1296);
    ok("the tone alone drives no clock cell at all", groups.CLOCK.every((k) => c3.iExt[k] === Math.fround(O.OUT.tone)));
    const c4 = Y.currentsOf(wave, "FULL", 8, groups, net.n, 1296);
    ok("the cut silences DN1pA and DN1pB and no other cell", groups.DN1pA.concat(groups.DN1pB).every((k) => c4.silenced[k] === 1)
        && c4.silenced.reduce((a, x) => a + x, 0) === groups.DN1pA.length + groups.DN1pB.length);
    let threw = false; try { Y.currentsOf(wave, "NOPE", 8, groups, net.n, 1296); } catch { threw = true; }
    ok("an arm the register does not name is refused rather than run", threw);
}
ok("THE PLAN'S ORDER IS PINNED -- the arms in the register's order, then the days in the run's order, then the hours 0 to 23", (() => {
    const p = Y.planOf(); let k = 0;
    for (const a of Y.armsOf()) for (const d of Y.daysOf(a)) for (let h = 0; h < C.CLOCK.hours; h++) { if (p[k].arm !== a || p[k].day !== d || p[k].h !== h) return false; k++; }
    return k === p.length;
})(), "the same job queue and the same progress log on every box");
ok("the runner refuses to run if the plan is not the registered hours over the registered pairs", /if \(planOf\(\)\.length !== DEPTH\.hours \|\| pairCount\(\) !== 276\) throw new Error/.test(runner));
ok("the runner records the days, the hours, the pair count, the arm days and the cut sizes, so a read can check them", /days: \[\.\.\.DEPTH\.days\], hours: planOf\(\)\.length, pairs: pairCount\(\)/.test(runner)
    && /armDaysList: Object\.fromEntries\(armsOf\(\)\.map\(\(a\) => \[a, daysOf\(a\)\]\)\)/.test(runner) && /cutSizes: Object\.fromEntries/.test(runner));
ok("the runner prints the practice under a line saying it scored nothing, before any hour of this round ran", /DECLARED IN 56\.2 BEFORE ANY HOUR OF THIS ROUND RAN, SCORING NOTHING/.test(runner)
    && /It scores NOTHING and no row turns on it/.test(runner) && /POOLED_SPENT/.test(runner));
ok("...and the nine declared readings in the runner are the nine in the note, value for value", (() => {
    const m = [...runner.matchAll(/set: "(stage [^"]+)", days: (\d+), rose: "([^"]+)", fell: "([^"]+)", median: ([-\d.]+), sdClock: ([-\d.]+), sdCut: ([-\d.]+)/g)];
    return m.length === 9 && m.every((x) => sec.includes(`| ${x[1].replace("20j ", "20j set ")} | ${x[2]} | ${x[3]} |`) || sec.includes(`| ${x[1].replace("20j ", "20j set ")} | ${x[2]} | **${x[3]}** |`));
})());
ok("the runner names the claim exactly as the note does", /THE CUT DOES NOT SCALE THE DAY'S DEPTH DOWN, IT REPLACES IT: \$\{s\.claim\}/.test(runner)
    && sec.includes("**The claim. THE CUT DOES NOT SCALE THE DAY'S DEPTH DOWN, IT REPLACES IT: SUPPORTED**"));
ok("...and says when the middle outcome fired", /if \(s\.middle\) console\.log\("AND IT IS THE MIDDLE OUTCOME 56\.4 NAMED/.test(runner));
ok("the runner writes the module's own sha256 beside the run, and names the module the note names", /file: "brain\/flyClockDepth\.mjs", sha256: createHash\("sha256"\)/.test(runner));

console.log("7. THE TWELVE ROWS, on made-up runs");
{   const { build, CLOCK24, CUT24 } = globalThis.__fix;
    const runOf = (arms, over = {}) => ({
        section: 56, days: [...Y.DEPTH.days], hours: 1248, pairs: 276, armDays: { ...Y.DEPTH.armDays },
        silence: JSON.parse(JSON.stringify(Y.DEPTH.silence)), cutSizes: { ...Y.DEPTH.sizes },
        cells: { ...C.CLOCK.counts }, graph: C.CLOCK.graph, readout: { ...readFile.counts }, tone: O.OUT.tone,
        band: { lo: S.SHAPE.mv.lo, hi: S.SHAPE.mv.hi, mid: S.SHAPE.mid, jitter: S.SHAPE.jitter, salt: S.SHAPE.salt },
        phases: { ...S.SHAPE.peak }, flat: [...S.SHAPE.flat], osc: { params: { ...C.OSC } }, arms, ...over,
    });
    const held = (s) => Object.fromEntries(Object.entries(s.rows).map(([k, r]) => [k, r.held]));
    const s1 = Y.score(runOf(build({ clock: CLOCK24, cut: CUT24 })));
    ok("A RUN BUILT TO THE REGISTER SCORES, AND THE CLAIM IS SUPPORTED", s1.whole === true && s1.why === "" && s1.claim === "SUPPORTED" && s1.middle === false,
        `fell ${s1.seen.fell.fell} of 24, link ${s1.seen.link.r.toFixed(3)}, sd ${s1.seen.depths.sdCut.toFixed(3)} against ${s1.seen.depths.sdClock.toFixed(3)}`);
    ok("...and all twelve rows come on it", Object.values(held(s1)).every((x) => x === true), Object.entries(held(s1)).filter(([, v]) => v !== true).map(([k]) => k).join(", ") || "twelve of twelve");
    ok("...and the Brier score is the mean over the twelve rows and the claim", near(Y.brierOf(s1), mean([...Object.values(s1.rows).map((r) => (r.forecast - 1) ** 2), (Y.DEPTH.forecast.CLAIM - 1) ** 2]), 1e-12), Y.brierOf(s1).toFixed(4));
    // THE BAND, BOTH WAYS. This is the row 55.4 got wrong, and the upper half is the only thing here that catches "universal".
    const all24 = Y.score(runOf(build({ clock: CLOCK24, cut: CLOCK24.map((x) => x - 1.2) })));
    ok("A RUN WHERE THE DEPTH FALLS ON ALL 24 DAYS MISSES THE BANDED ROW -- the upper half doing the work no floor could",
        all24.seen.fell.fell === 24 && held(all24)["THE DEPTH FALLS ON MOST DAYS BUT NOT NEARLY ALL"] === false && held(all24)["AND IS NOT SMALL"] === true);
    const few = Y.score(runOf(build({ clock: CLOCK24, cut: CLOCK24.map((x, i) => x + (i < 14 ? 1 : -2)) })));
    ok("...and a run where it falls on only 10 misses it too, from the other side", few.seen.fell.fell === 10 && held(few)["THE DEPTH FALLS ON MOST DAYS BUT NOT NEARLY ALL"] === false);
    const edgeLo = Y.score(runOf(build({ clock: CLOCK24, cut: CLOCK24.map((x, i) => x + (i < 8 ? 1 : -2)) })));
    ok("...and the band's own edges hold: 16 of 24 comes", edgeLo.seen.fell.fell === 16 && held(edgeLo)["THE DEPTH FALLS ON MOST DAYS BUT NOT NEARLY ALL"] === true);
    const edgeHi = Y.score(runOf(build({ clock: CLOCK24, cut: CLOCK24.map((x, i) => x + (i < 2 ? 1 : -2)) })));
    ok("...and 22 of 24 comes, while 23 does not", edgeHi.seen.fell.fell === 22 && held(edgeHi)["THE DEPTH FALLS ON MOST DAYS BUT NOT NEARLY ALL"] === true
        && Y.score(runOf(build({ clock: CLOCK24, cut: CLOCK24.map((x, i) => x + (i < 1 ? 1 : -2)) }))).rows["THE DEPTH FALLS ON MOST DAYS BUT NOT NEARLY ALL"].held === false);
    // THE CLAIM'S THREE LEGS.
    const ref = Y.score(runOf(build({ clock: CLOCK24, cut: CLOCK24.map((x) => x * 0.6) })));
    ok("A CUT THAT SCALES READS REFUTED: the depths correlate at 1 and the cut is the narrower arm",
        ref.claim === "REFUTED" && held(ref)["THE CLOCK DAY DOES NOT PREDICT THE CUT DAY"] === false && held(ref)["THE CUT IS THE WIDER ARM"] === false && ref.middle === false);
    const mid = Y.score(runOf(build({ clock: CLOCK24, cut: CLOCK24.map((x, i) => x * 0.45 + CUT24[i] * 0.55) })));
    ok("A CUT THAT DOES SOME OF BOTH READS UNDECIDED, and the middle outcome is reported",
        mid.claim === "UNDECIDED" && mid.middle === true && Math.abs(mid.seen.link.r) >= Y.DEPTH.bars.link, `link ${mid.seen.link.r.toFixed(3)}`);
    ok("...and a run whose basics fail cannot claim anything, whatever the depths do",
        Y.score(runOf(build({ clock: CLOCK24, cut: CUT24 }), { hours: 1247 })).claim === "UNDECIDED"
        && Y.score(runOf(build({ clock: CLOCK24, cut: CUT24 }), { hours: 1247 })).middle === false
        && Object.values(held(Y.score(runOf(build({ clock: CLOCK24, cut: CUT24 }), { hours: 1247 })))).every((x) => x === null));
    // THE NIGHT AND THE DEPTH ARE DIFFERENT READINGS, which is the thing 56.2's practice says the file has been blurring.
    const noLift = Y.score(runOf(build({ clock: CLOCK24, cut: CUT24, lift: 0 })));
    ok("NIGHT AGAIN READS THE RISE AND NOT THE LOSS: with no night lift it misses while the depth rows still come",
        held(noLift)["NIGHT AGAIN"] === false && noLift.seen.fell.rose < Y.DEPTH.bars.nightDays
        && held(noLift)["THE DEPTH FALLS ON MOST DAYS BUT NOT NEARLY ALL"] === true && held(noLift)["AND IS NOT SMALL"] === true);
    ok("...and the depth rows read the loss and not the rise: a run whose night rises on every day still misses the band when the depth falls on all 24",
        all24.seen.fell.rose === 24 && held(all24)["NIGHT AGAIN"] === true && held(all24)["THE DEPTH FALLS ON MOST DAYS BUT NOT NEARLY ALL"] === false);
    const nightEdge = Y.score(runOf(build({ clock: CLOCK24, cut: CUT24 })));
    ok("...and NIGHT AGAIN's bar of 21 of 24 is tested at its edge", nightEdge.seen.fell.rose === 24 && Y.DEPTH.bars.nightDays === 21
        && Y.score(runOf((() => { const a = build({ clock: CLOCK24, cut: CUT24 }); for (let i = 0; i < 4; i++) a.FULL[i] = a.FULL[i].map((x) => (x.h >= 18 ? { ...x, hz: { ...x.hz, DN: x.hz.DN - 1.2 } } : x)); return a; })())).rows["NIGHT AGAIN"].held === false);
    // THE POOLED REPEATABILITY.
    // B. THE SPREAD IS NOT THE SPAN. A clock arm with two far-out days has the wider SPAN while the cut has the wider SPREAD, which is the distinction the registered row turns on.
    const SPAN24 = Array.from({ length: 24 }, (_, i) => (i === 0 ? 1.2 : i === 1 ? 7.4 : 4.2));
    const ALT24 = Array.from({ length: 24 }, (_, i) => (i % 2 ? 2.0 : 4.0));
    const spanFix = Y.score(runOf(build({ clock: SPAN24, cut: ALT24 })));
    ok("THE ROW READS THE SPREAD AND NOT THE SPAN: a clock arm with the wider span still loses on spread, and the row comes",
        spanFix.seen.depths.spanClock > spanFix.seen.depths.spanCut && spanFix.seen.depths.sdCut > spanFix.seen.depths.sdClock
        && held(spanFix)["THE CUT IS THE WIDER ARM"] === true,
        `sd ${spanFix.seen.depths.sdCut.toFixed(3)} against ${spanFix.seen.depths.sdClock.toFixed(3)}, spans ${spanFix.seen.depths.spanCut.toFixed(2)} against ${spanFix.seen.depths.spanClock.toFixed(2)}`);
    // C. WIDER IS STRICT. A cut that is the clock's depth less a constant has exactly the clock's spread, and "wider" must then be false.
    ok("...and a cut shifted down by a constant has the clock's spread to the last decimal and is not the wider arm",
        near(all24.seen.depths.sdCut, all24.seen.depths.sdClock, 1e-12) && all24.seen.depths.wider === false && held(all24)["THE CUT IS THE WIDER ARM"] === false
        && all24.claim !== "SUPPORTED", `both ${all24.seen.depths.sdClock.toFixed(6)}`);
    // AND WIDER IS STRICT. Only a cut that repeats the clock's own days gives the two spreads bit for bit, which is the one reading that tells > from >=.
    {   const mir = Y.score(runOf(build({ clock: CLOCK24, cut: CUT24, mirror: true })));
        ok("...AND WIDER IS STRICT: a cut that repeats the clock's days has its spread EXACTLY and is still not the wider arm",
            mir.seen.depths.sdCut === mir.seen.depths.sdClock && mir.seen.depths.wider === false && held(mir)["THE CUT IS THE WIDER ARM"] === false,
            `both ${mir.seen.depths.sdClock}`); }
    // D. THE LINK IS AN ABSOLUTE VALUE. An anti-correlated cut is just as much a cut that tracks the clock day, and the row must miss.
    const anti = Y.score(runOf(build({ clock: CLOCK24, cut: CLOCK24.map((x) => 8.4 - x) })));
    ok("THE LINK ROW IS AN ABSOLUTE VALUE: a cut whose depth runs OPPOSITE the clock's misses it just as a cut that tracks it would",
        near(anti.seen.link.r, -1, 1e-9) && held(anti)["THE CLOCK DAY DOES NOT PREDICT THE CUT DAY"] === false && anti.claim !== "SUPPORTED",
        `link ${anti.seen.link.r.toFixed(3)}`);
    // E. THE REFUTE LEG IS NOT THE BAND. A link of 0.376 is outside the 0.30 band and under the 0.50 leg, so nothing is claimed either way.
    const between = Y.score(runOf(build({ clock: CLOCK24, cut: CLOCK24.map((x, i) => (x * 0.45 + CUT24[i] * 0.55) * 0.55) })));
    ok("THE REFUTE LEG IS NOT THE BAND: a link between the two claims nothing, even with the cut the narrower arm",
        between.seen.link.r >= Y.DEPTH.bars.link && between.seen.link.r < Y.DEPTH.bars.refuteLink && between.seen.depths.wider === false
        && between.claim === "UNDECIDED" && between.middle === true, `link ${between.seen.link.r.toFixed(3)}`);
    // L. REFUTED NEEDS BOTH LEGS. A cut that scales the depth UP correlates perfectly and is the wider arm, so it is not the scaling the claim refutes.
    const up = Y.score(runOf(build({ clock: CLOCK24, cut: CLOCK24.map((x) => x * 1.5) })));
    ok("REFUTED NEEDS BOTH ITS LEGS: a cut that scales the depth UP correlates at 1 and is the WIDER arm, and claims nothing",
        near(up.seen.link.r, 1, 1e-9) && up.seen.depths.wider === true && up.claim === "UNDECIDED" && up.middle === true,
        `link ${up.seen.link.r.toFixed(3)}, sd ${up.seen.depths.sdCut.toFixed(3)} against ${up.seen.depths.sdClock.toFixed(3)}`);
    // H. THE SEEDS ARE CHECKED HOUR BY HOUR, not only for freshness: a run whose days are shuffled carries only fresh seeds and is still refused.
    ok("A RUN WHOSE DAYS ARE SHUFFLED CARRIES ONLY FRESH SEEDS AND IS STILL REFUSED", (() => {
        const a = build({ clock: CLOCK24, cut: CUT24 }); const t = a.WHOLE[0]; a.WHOLE[0] = a.WHOLE[1]; a.WHOLE[1] = t;
        const s2 = Y.score(runOf(a));
        return s2.whole === false && Object.values(held(s2)).every((x) => x === null)
            && Object.values(a).flat(2).every((x) => x.seed > Y.DEPTH.spent.hi) && /not the registered ones/.test(s2.why);
    })(), "the freshness term alone would have let it through");
    // J. CALM IS ALSO THE FINITENESS CHECK.
    ok("CALM refuses an hour whose count is not finite, however few spikes it carries", (() => {
        const a = build({ clock: CLOCK24, cut: CUT24 }); a.WHOLE[2][9] = { ...a.WHOLE[2][9], finite: false };
        const s2 = Y.score(runOf(a)); return held(s2)["CALM"] === false && s2.claim === "UNDECIDED";
    })());
    // A. REACHES IS A MEDIAN AS WELL AS A FLOOR.
    ok("REACHES refuses an arm that fires everywhere but too faintly, which the every-hour half alone would pass", (() => {
        const a = build({ clock: CLOCK24, cut: CUT24 });
        a.WHOLE = a.WHOLE.map((d) => d.map((x) => ({ ...x, hz: { ...x.hz, DN: 0.5 } })));
        const s2 = Y.score(runOf(a)); return held(s2)["REACHES"] === false;
    })());
    // M. BRIEROF WEIGHS ONLY WHAT WAS SCORED.
    ok("brierOf weighs only the rows that were scored: on a refused run it is the claim's forecast alone", (() => {
        const s2 = Y.score(runOf(build({ clock: CLOCK24, cut: CUT24 }), { hours: 1247 }));
        return near(Y.brierOf(s2), Y.DEPTH.forecast.CLAIM ** 2, 1e-12);
    })(), `${Y.DEPTH.forecast.CLAIM ** 2}`);
    const same = Y.score(runOf(build({ clock: CLOCK24, cut: CUT24, mirror: true })));
    ok("STILL LESS REPEATABLE can fail: a cut that repeats the clock's own days exactly reads 0 of 276",
        held(same)["STILL LESS REPEATABLE"] === false && same.seen.pooled.worse < Y.DEPTH.bars.pooled && held(s1)["STILL LESS REPEATABLE"] === true,
        `${same.seen.pooled.worse} of 276 against the registered ${Y.DEPTH.bars.pooled}`);
    ok("...and the row refuses a reading that is not over all 276 pairs", /pool\.pairs === pairCount\(\) && pool\.worse >= B\.pooled/.test(mod));
    // DAY AGAIN, REACHES, CALM, SILENT TONE, FLAT UNSHAPED.
    const noisy = Y.score(runOf(build({ clock: CLOCK24, cut: CUT24, clockWig: 40, clockPerDay: true })));
    ok("DAY AGAIN can fail: a clock arm whose days do not repeat reads under the 0.40 bar",
        held(noisy)["DAY AGAIN"] === false && noisy.claim === "UNDECIDED", `agreement ${(noisy.seen.ag.WHOLE.mean ?? 0).toFixed(3)}`);
    const loud = Y.score(runOf((() => { const a = build({ clock: CLOCK24, cut: CUT24 }); a.TONE[0] = a.TONE[0].map((x) => ({ ...x, spikes: 1 })); return a; })()));
    ok("SILENT TONE can fail, and when it does nothing is claimed", held(loud)["SILENT TONE"] === false && loud.claim === "UNDECIDED");
    const busy = Y.score(runOf((() => { const a = build({ clock: CLOCK24, cut: CUT24 }); a.WHOLE[3][5] = { ...a.WHOLE[3][5], spikes: 2000001 }; return a; })()));
    ok("CALM can fail on a single hour of a single day", held(busy)["CALM"] === false && busy.claim === "UNDECIDED");
    const dead = Y.score(runOf((() => { const a = build({ clock: CLOCK24, cut: CUT24 }); a.WHOLE[7][11] = { ...a.WHOLE[7][11], hz: { DN: 0, EXR: 1, PC1: 1 } }; return a; })()));
    ok("REACHES can fail on a single silent hour of the clock arm", held(dead)["REACHES"] === false);
    const shaped = Y.score(runOf((() => { const a = build({ clock: CLOCK24, cut: CUT24 }); a.FLAT = a.WHOLE.slice(0, 3); return a; })()));
    ok("FLAT UNSHAPED can fail: a flat control that repeats like the clock's arm reads over the 0.20 bar", held(shaped)["FLAT UNSHAPED"] === false);
    // THE REGISTER'S OWN GUARDS.
    for (const [what, over] of [
        ["the hour count", { hours: 1200 }], ["the day list", { days: Y.DEPTH.days.map((d) => d + 1) }], ["the arm days", { armDays: { WHOLE: 23, FULL: 24, FLAT: 3, TONE: 1 } }],
        ["the cut's cells", { silence: { WHOLE: [], FULL: ["DN1pA"], FLAT: [], TONE: [] } }], ["the cut's size", { cutSizes: { WHOLE: 0, FULL: 8, FLAT: 0, TONE: 0 } }],
        ["the graph", { graph: "nope" }], ["the tone", { tone: 3.5 }], ["the band", { band: { lo: 7, hi: 9.75, mid: 8.5, jitter: 0.4, salt: 777 } }],
        ["a phase", { phases: { ...S.SHAPE.peak, M: 99 } }], ["the oscillator", { osc: { params: { ...C.OSC, nMax: 1 } } }], ["the section", { section: 55 }],
    ]) ok(`  a run that changes ${what} is refused, and no row is weighed`, (() => { const s = Y.score(runOf(build({ clock: CLOCK24, cut: CUT24 }), over)); return s.whole === false && s.why !== "" && Object.values(held(s)).every((x) => x === null); })());
    ok("  a run carrying a SPENT seed is refused, and the reason says so", (() => {
        const a = build({ clock: CLOCK24, cut: CUT24 }); a.WHOLE[0] = a.WHOLE[0].map((x) => ({ ...x, seed: x.seed - 24 }));
        const s = Y.score(runOf(a)); return s.whole === false && /not a run of days never run/.test(s.why);
    })());
}

console.log(`\n${n} checks, ${fails} red`);
process.exit(fails ? 1 : 0);
