// WebGLEngine/tools/ship/flyClockWide-selfcheck.mjs -- STAGE 20l (brain/FLY_DAY_DEMO_WIP.md section 57): IS THE CUT'S DEPTH DRAWN FROM A WIDER SPREAD THAN THE CLOCK'S? Holds brain/flyClockWide.mjs.
// SECTION 56.5's ONE MISSED ROW WAS UNANSWERABLE AS SET -- two sample spreads 0.037 apart where the standard error of a 24-day spread is about 0.13 -- so this round replaces it with two instruments, and the gate's job is to drive each of them
// to both sides on its own and to prove they do not restate each other.
// THE MARGIN 56.5 ASKED FOR WOULD HAVE REPEATED 56's FAULT, which section 4 below recomputes from the recorded runs: folding 20k's own 24 days in moves the pooled ratio from 1.51 over 49 days to 1.266 over 73, so a bar at 1.25 would sit ON TOP
// OF the best pooled estimate of the very quantity it measures. The registration says so and this gate checks that it says so.
// THE FIXTURE CONTROLS EVERY DAY'S TWO DEPTHS EXACTLY, as section 56's did, and adds the one thing this round needs: it lays the forty-eight days out as EIGHT GROUPS OF SIX with a per-group mean and a per-group within-group spread, so the
// sub-set signs and the overall ratio can be moved INDEPENDENTLY. That is what lets section 7 build runs where the two instruments disagree in both directions -- the band inside with the count low, and the count high with the ratio outside --
// which is the check 57.1 promised and the only way to show the two rows are not one row written twice.
// THE SIGN IS ALL THAT IS READ FROM A SUB-SET, and the gate proves the row cannot see anything else: two fixtures whose sub-set ratios differ by a factor of two, with the same eight signs, score the row identically.
// FOUR REGISTERED CLAUSES FOLLOW FROM THE FROZEN REGISTER and 57.4 says so in place, BEFORE this gate's sabotage sweep rather than after it, which is the one procedural thing this round does differently from 56: CELLS' freshness clause (the
// TWELFTH such restatement in this file -- 49's freshness row, 50's matched-size clause, 51's seed inequality, 52's three dose relations, 53's subset clause, 54's two, 55's three, 56's four), the 2,400-hour clause, the cut-size clause and the
// eight-sub-set clause. All four are kept, scored as registered, and held here by text.
// THE SABOTAGE SWEEP (2027-01-02, /tmp scratch sab12.py, on a pristine copy restored in a finally block; the module's sha256 read the same before and after each pass): 118 sabotages of brain/flyClockWide.mjs, every pattern validated to occur
// exactly once before any was applied. 115 CAUGHT BY NAME. The first run caught 103 and the seven reds it raised were all faults in THIS FILE, not in the module: a cut spread doubled past the night lift so depthOf stopped reading the designed
// depth; a case-sensitive header match; a practice-table matcher that missed stage 20g's half-bolded row; an assertion that the sub-set bar was UNDER the practice's 8-of-11 rate when 6 of 8 is 0.750 and that rate is 0.727; and three fixtures
// whose parameters did not reach the branch they were aimed at. Each was fixed and the thing it was aiming at is now driven to both sides. THE SWEEP ALSO FOUND A CRASH: an arm one day short made corrOf throw inside linkOf instead of the run
// being refused -- a crash is not a verdict -- so linkOf now truncates to the shorter arm and floors at two days, and four fixtures hold it (either arm short, down to one day and to none), each catching the throw rather than propagating it.
// THREE SABOTAGES CHANGE NO VERDICT AND ARE RESTATEMENTS, recorded in 57.4 in place after the sweep and before any hour ran: the freshness clause's maximum pin, the sub-set row's own count clause, and CELLS inside the claim's base.
// SEVEN RESTATEMENTS IN THIS SECTION THEN, NOT FOUR -- so writing the list down before the sweep narrowed it and did not close it, which is this round's one methodological finding and is the eighteenth in the file.
// THE SMOKE WRITE IS MARKED AND REFUSED FIRST, which the smoke run of the writer is what showed: a --smoke file carries the WHOLE register -- section 57, 48 days, 2,400 hours, the eight sub-sets, the cut sizes -- and four filled hours
// among 2,396 nulls, so nothing in its shape tells it from the registered run at a glance. The writer now writes `smoke: true` and score refuses any document carrying it before it looks at anything else, with a reason naming what the file is.
// TWO EDGES ARE TESTED TO THE BIT AND NOT TO A DECIMAL: scaling a list "to about 1.10" lands at 1.0999999999999988, which answers >= and > identically, so the band's edges use dyadic depths (the clock's deviations 1.25, the cut's 1.375 and
// 2.375) whose ratios come out as EXACTLY 1.10 and 1.90; and the refute leg's edge and the sign's strictness use a cut that repeats the clock's own days, the only construction whose two spreads are equal bit for bit.
// NOT MEASURED here: the recorded trials (they need his 166,700-cell graph, which is not in the tree), nor any living fly. Sections 46 to 56's code is held by their own gates and is not re-checked.
//
// Run: node tools/ship/flyClockWide-selfcheck.mjs      about 20 seconds
"use strict";
import fs from "node:fs";
import * as Y from "../../brain/flyClockWide.mjs";
import * as X from "../../brain/flyClockDepth.mjs";
import * as P from "../../brain/flyClockRepeat.mjs";
import * as N from "../../brain/flyClockNight.mjs";
import * as D from "../../brain/flyClockDay.mjs";
import * as O from "../../brain/flyClockOut.mjs";
import * as S from "../../brain/flyClockShape.mjs";
import * as C from "../../brain/flyClock.mjs";
let n = 0, fails = 0; const ok = (what, c, d = "") => { n++; console.log(`${c ? "  PASS  " : "  FAIL  "}${what}${d !== "" ? "  -- " + d : ""}`); if (!c) fails++; };
const ENG = new URL("../../", import.meta.url), text = (f) => fs.readFileSync(new URL(f, ENG), "utf8");
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));
const readFile = JSON.parse(text("vendor/male-cns/readout-cells.json"));
const mod = text("brain/flyClockWide.mjs"), runner = text("tools/flyClockWideRun.mjs");
const note = text("brain/FLY_DAY_DEMO_WIP.md"), sec = note.slice(note.indexOf("\n## 57. "), note.indexOf("\n### 57.5") > 0 ? note.indexOf("\n### 57.5") : undefined);
const mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;

console.log("1. THE REGISTER: forty-eight fresh days, 2,400 hours, eight disjoint sub-sets, and days no stage has run");
ok("the arms are exactly the four registered ones -- one clock, one twelve-cell cut, a flat control and the tone alone",
    String(Y.armsOf()) === "WHOLE,FULL,FLAT,TONE" && Object.keys(Y.WIDE.silence).length === 4
    && Y.armsOf().every((a) => Array.isArray(Y.WIDE.silence[a]) && Number.isInteger(Y.WIDE.sizes[a])));
ok("the days are the note's forty-eight, in order and with no repeat", Y.WIDE.days.length === 48 && String(Y.WIDE.days) === String(Array.from({ length: 48 }, (_, i) => 78 + i))
    && new Set(Y.WIDE.days).size === 48 && sec.includes("**days 78 to 125, seeds 1872 to 3023**"), `days ${Y.WIDE.days[0]} to ${Y.WIDE.days[47]}`);
ok("...and the clock and the cut run THE SAME days, which is what makes the loss a paired difference",
    String(Y.daysOf("WHOLE")) === String(Y.WIDE.days) && String(Y.daysOf("FULL")) === String(Y.WIDE.days) && sec.includes("**the same days at the same seeds**"));
ok("the short arms take the first days of the run, and only those", String(Y.daysOf("FLAT")) === "78,79,80" && String(Y.daysOf("TONE")) === "78"
    && sec.includes("**FLAT takes days 78 to 80 and TONE day 78.**"));
ok("THE PLAN IS EXACTLY THE REGISTERED 2,400 HOURS, and the note's own arithmetic says how", Y.planOf().length === 2400 && Y.WIDE.hours === 2400
    && Y.armsOf().reduce((a, x) => a + Y.WIDE.armDays[x], 0) === 100 && 100 * C.CLOCK.hours === 2400
    && sec.includes("**Four arms, 2,400 hours, much the longest run in this file.**") && sec.includes("is **100 arm-days**; 100 times 24 is **2,400 hours**"), `${Y.planOf().length} hours over 100 arm-days`);
ok("THE EIGHT SUB-SETS ARE DISJOINT, SIX DAYS EACH, AND COVER EVERY ONE OF THE FORTY-EIGHT DAYS", (() => {
    const s = Y.subsetsOf(), flatDays = s.flat();
    return s.length === 8 && s.every((x) => x.length === 6) && flatDays.length === 48 && new Set(flatDays).size === 48 && String(flatDays) === String(Y.WIDE.days);
})(), Y.subsetsOf().map((s) => `${s[0]}-${s[5]}`).join(" "));
ok("...and they are the note's own eight, named in the register before any hour ran and not chosen from the data",
    sec.includes("**The eight disjoint six-day sub-sets are 78 to 83, 84 to 89, 90 to 95, 96 to 101, 102 to 107, 108 to 113, 114 to 119 and 120 to 125**, fixed here and not chosen after the read")
    && Y.WIDE.subsetSize === 6 && Y.WIDE.bars.subsets === 8 && Y.subsetsOf().length === Y.WIDE.bars.subsets);
ok("the forty-eight days make exactly 1,128 day-pairs, and the note registers the three-fifths bar on them", Y.pairCount() === 1128 && (48 * 47) / 2 === 1128
    && Y.WIDE.bars.pooled === 677 && Math.ceil(1128 * 0.6) === 677 && sec.includes("over all **1,128** fresh day-pairs"), `${Y.pairCount()} pairs, bar ${Y.WIDE.bars.pooled}`);
ok("the cut is the registered twelve cells, by the circuit's own counts", Y.cutSize("FULL") === 12 && String(Y.WIDE.silence.FULL) === "DN1pA,DN1pB"
    && Y.armsOf().every((a) => Y.cutSize(a) === Y.WIDE.sizes[a]) && String(Y.cutArms()) === "FULL"
    && C.CLOCK.counts.DN1pA + C.CLOCK.counts.DN1pB === 12 && sec.includes("**The cut is the same twelve cells**"));
ok("the seeds are the note's and every one is past the 0 to 1871 already spent", Y.WIDE.spent.hi === 1871
    && Y.planOf().every((x) => x.seed > 1871) && Math.min(...Y.planOf().map((x) => x.seed)) === 1872 && Math.max(...Y.planOf().map((x) => x.seed)) === 3023
    && new Set(Y.planOf().map((x) => x.seed)).size === 1152);
{   const spent = new Set();
    for (const f of ["20c", "20d", "20e", "20f", "20g", "20h", "20i", "20j", "20k"]) for (const x of Object.values(JSON.parse(text(`brain/flyDay-stage${f}.run.json`)).arms).flat(2)) spent.add(x.seed);
    ok("...and all NINE recorded runs really spent 0 to 1871, none of which is touched here", Math.min(...spent) === 0 && Math.max(...spent) === 1871 && spent.size === 1872
        && Y.planOf().every((x) => !spent.has(x.seed)), `${spent.size} seeds spent across stages 20c to 20k`);
}
ok("the seed of an hour is the file's own rule, day times 24 plus the hour", Y.seedOf(78, 0) === 1872 && Y.seedOf(125, 23) === 3023 && Y.planOf().every((x) => x.seed === x.day * 24 + x.h));
ok("no extra arms, and the note says why", Y.armsOf().length === 4 && /\*\*No extra arms and no new controls\.\*\*/.test(sec));
ok("THE SUB-SETS ARE FOR THE SIGN COUNT ONLY, and the note says so", /\*\*The sub-sets are for the sign count only\.\*\* No row reads a sub-set's ratio, median or agreement/.test(sec)
    && !/subRatio|medianRatio|subsetMedian/.test(mod));

console.log("2. THE TWO INSTRUMENTS -- and the measures themselves must not change");
ok("NO NEW MEASURE IS DEFINED HERE: depthOf, nightRise and pairedOf are section 51's, pairDropOf section 53's, corrOf section 49's, sdOf and depthsOf section 56's -- imported and not redefined",
    /import \{ nightRise, depthLoss, depthOf, medianOf, pairedOf \} from "\.\/flyClockNight\.mjs"/.test(mod) && /import \{ pairDropOf \} from "\.\/flyClockRepeat\.mjs"/.test(mod)
    && /import \{ sdOf, depthsOf \} from "\.\/flyClockDepth\.mjs"/.test(mod)
    && !/function depthOf|const depthOf *=|function sdOf|const sdOf *=|function depthsOf|function pairDropOf|function corrOf/.test(mod)
    && Y.depthOf === N.depthOf && Y.pairedOf === N.pairedOf && Y.pairDropOf === P.pairDropOf && Y.sdOf === X.sdOf && Y.depthsOf === X.depthsOf && Y.corrOf === D.corrOf
    && sec.includes("**No new measure is defined.**"));
ok("...and the two new functions are READINGS, each built on the imported depthOf and sdOf",
    /export function ratioOf/.test(mod) && /export function signOf/.test(mod) && /The new functions are \*\*readings\*\*: the sub-set split and the ratio/.test(sec));
{   // THE FIXTURE. An hour's rate is a base plus the day's depth times a window profile whose four window means span exactly 1, plus a night lift on the cut, plus a wiggle that is MEAN-ZERO WITHIN EACH WINDOW (section 56's trick, unchanged).
    // WHAT THIS ROUND ADDS: the forty-eight depths are laid out as EIGHT GROUPS OF SIX, each group given its own mean and its own within-group spread, so the sub-set signs and the overall ratio move independently.
    const BASE = 5;
    const prof = (h) => (h >= 6 && h <= 11 ? 1 : h >= 12 && h <= 17 ? 0.5 : 0);
    const rnd = (s) => { let x = s >>> 0; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); };
    const wiggleOf = (seed, amp) => {
        const r = rnd(seed), w = new Array(C.CLOCK.hours).fill(0);
        for (let a = 0; a < 24; a += 6) { const signs = [1, 1, 1, -1, -1, -1].sort(() => r() - 0.5); for (let k = 0; k < 6; k++) w[a + k] = signs[k] * amp * (0.5 + r());
            const m = mean(w.slice(a, a + 6)); for (let k = 0; k < 6; k++) w[a + k] -= m; }
        return w;
    };
    const dayOf = (depth, lift, wig, s0) => Array.from({ length: C.CLOCK.hours }, (_, h) => ({
        h, seed: s0 + h, spikes: 9, fired: 5, finite: true,
        hz: { DN: BASE + depth * prof(h) + (h >= 18 ? lift : 0) + wig[h], EXR: 1, PC1: 1 },
    }));
    // Eight groups of six: a per-group mean and a per-group within-group spread, the six days of a group taking the same fixed offsets in a shuffled order.
    const lay = (means, spreads, seed) => {
        const r = rnd(seed), out = [];
        for (let s = 0; s < 8; s++) { const base = [-1, -0.6, -0.2, 0.2, 0.6, 1].sort(() => r() - 0.5); for (let k = 0; k < 6; k++) out.push(means[s] + base[k] * spreads[s]); }
        return out;
    };
    const flat8 = (v) => new Array(8).fill(v);
    const scaleAbout = (l, f) => { const m = mean(l); return l.map((x) => m + (x - m) * f); };   // scales every spread by exactly f and moves no mean, so the overall ratio scales by exactly f
    const build = ({ clock, cut, lift = 1.2, clockWig = 0.4, cutWig = 1.6, sameCutWig = false, clockPerDay = false, mirror = false }) => {
        const arms = { WHOLE: [], FULL: [], FLAT: [], TONE: [] };
        for (let i = 0; i < 48; i++) {
            const s0 = Y.WIDE.days[i] * 24;
            arms.WHOLE.push(dayOf(clock[i], 0, wiggleOf(clockPerDay ? 100 + i * 7 : 100, clockWig), s0));
            arms.FULL.push(mirror ? arms.WHOLE[i].map((x) => ({ ...x })) : dayOf(cut[i], lift, wiggleOf(sameCutWig ? 100 : 700 + i * 13, sameCutWig ? clockWig : cutWig), s0));
        }
        for (let i = 0; i < 3; i++) { const r = rnd(9000 + i); arms.FLAT.push(Array.from({ length: C.CLOCK.hours }, (_, h) => ({ h, seed: (78 + i) * 24 + h, spikes: 9, fired: 5, finite: true, hz: { DN: 3 + (r() - 0.5) * 6, EXR: 1, PC1: 1 } }))); }
        arms.TONE = [Array.from({ length: C.CLOCK.hours }, (_, h) => ({ h, seed: 78 * 24 + h, spikes: 0, fired: 0, finite: true, hz: { DN: 0, EXR: 0, PC1: 0 } }))];
        return arms;
    };
    // THE MAIN FIXTURE. Clock: every group mean 4.6, within-group spread 1.0. Cut: every group mean 2.6, spread 0.8, with the first two days of each group lifted 2.4 -- which widens each group's cut spread and also pulls eight days above
    // the clock's depth, so the proportion lands inside the band instead of at 48 of 48.
    const CLOCK48 = lay(flat8(4.6), flat8(1.0), 11);
    const CUT48 = (() => { const l = lay(flat8(2.6), flat8(0.8), 22).slice(); for (let s = 0; s < 8; s++) for (let k = 0; k < 2; k++) l[s * 6 + k] += 2.4; return l; })();
    globalThis.__fix = { build, lay, flat8, scaleAbout, CLOCK48, CUT48 };
    const a = build({ clock: CLOCK48, cut: CUT48 });
    const rt = Y.ratioOf(a);
    ok("THE FIXTURE READS BACK THE DESIGNED DEPTHS EXACTLY, so every row below is driven and not approximated",
        rt.clock.every((x, i) => near(x, CLOCK48[i], 1e-12)) && rt.cut.every((x, i) => near(x, CUT48[i], 1e-12)) && rt.clock.length === 48,
        `clock ${rt.clock[0].toFixed(3)}.., cut ${rt.cut[0].toFixed(3)}..`);
    ok("...and the mean-zero wiggle moves no window mean while it does move the agreement between days",
        near(D.windowsOf([a.WHOLE[0]]).morning, BASE, 1e-12) && near(D.windowsOf([a.WHOLE[0]]).middle, BASE + CLOCK48[0], 1e-12)
        && D.agreementOf(a.WHOLE).mean !== null && D.agreementOf(a.WHOLE).mean < 1, `clock agreement ${(D.agreementOf(a.WHOLE).mean ?? 0).toFixed(3)} over ${D.agreementOf(a.WHOLE).pairs} pairs`);
    ok("INSTRUMENT TWO, ratioOf, is the cut's spread over the clock's, on section 56's sdOf unchanged",
        near(rt.sdClock, X.sdOf(CLOCK48), 1e-12) && near(rt.sdCut, X.sdOf(CUT48), 1e-12) && near(rt.ratio, X.sdOf(CUT48) / X.sdOf(CLOCK48), 1e-12)
        && rt.inside === (rt.ratio >= 1.10 && rt.ratio <= 1.90) && rt.inside === true,
        `ratio ${rt.ratio.toFixed(3)} from ${rt.sdCut.toFixed(3)} over ${rt.sdClock.toFixed(3)}`);
    const sg = Y.signOf(a);
    ok("INSTRUMENT ONE, signOf, reads one SIGN from each of the eight sub-sets and counts them",
        sg.sets === 8 && sg.each.length === 8 && sg.each.every((x, i) => String(x.days) === String([Y.subsetsOf()[i][0], Y.subsetsOf()[i][5]]))
        && sg.wider === sg.each.filter((x) => x.wider).length && sg.most === (sg.wider >= 6) && sg.few === (sg.wider <= 4),
        `${sg.wider} of 8 wider, sub-ratios ${sg.each.map((x) => x.ratio.toFixed(2)).join(" ")}`);
    ok("...and each sub-set's two spreads are that sub-set's own six days and nobody else's",
        sg.each.every((x, i) => near(x.sdClock, X.sdOf(CLOCK48.slice(i * 6, i * 6 + 6)), 1e-12) && near(x.sdCut, X.sdOf(CUT48.slice(i * 6, i * 6 + 6)), 1e-12)));
    // THE SIGN IS ALL THAT IS READ. Doubling every sub-set's cut spread about its own mean keeps all eight signs and changes every sub-ratio; the row must not notice.
    {   // Half as wide again, not twice: at a factor of 2 the smallest cut depth lands at 0.200 and any night lift above it becomes that day's deepest window, so depthOf would stop reading the designed depth.
        const big = CUT48.slice();
        for (let s = 0; s < 8; s++) { const g = scaleAbout(big.slice(s * 6, s * 6 + 6), 1.5); for (let k = 0; k < 6; k++) big[s * 6 + k] = g[k]; }
        const sg2 = Y.signOf(build({ clock: CLOCK48, cut: big, lift: 0.1 }));
        ok("THE SIGN IS ALL A SUB-SET IS READ FOR: widening every sub-set's cut spread by half changes every sub-ratio and not the count",
            sg2.wider === sg.wider && sg2.most === sg.most && sg2.each.every((x, i) => Math.abs(x.ratio - sg.each[i].ratio) > 0.1)
            && sg2.each.every((x, i) => near(x.ratio, sg.each[i].ratio * 1.5, 1e-9)) && Math.min(...big) > 0.1,
            `${sg2.wider} of 8 on sub-ratios ${sg2.each.map((x) => x.ratio.toFixed(2)).join(" ")}`);
    }
    ok("sdOf is section 56's population standard deviation and still says nothing of a single day", near(Y.sdOf([1, 2, 3, 4]), Math.sqrt(1.25), 1e-12) && Y.sdOf([3]) === null && Y.sdOf([]) === null);
    const fl = Y.fellOf(a);
    ok("fellOf counts the days the depth fell and the days the night rose, from section 51's pairedOf unchanged",
        fl.days === 48 && fl.losses.every((x, i) => near(x, CLOCK48[i] - CUT48[i], 1e-12)) && fl.rises.every((x) => near(x, 1.2, 1e-12)) && fl.rose === 48,
        `fell ${fl.fell} of 48, rose ${fl.rose} of 48`);
    const lk = Y.linkOf(a);
    ok("linkOf is the THIRD reading of the one number arithmetic does not force, and no row of the claim turns on it",
        near(lk.r, D.corrOf(CLOCK48, CUT48), 1e-12) && lk.inside === (Math.abs(lk.r) < 0.30)
        && !/H\("THE CLOCK DAY STILL DOES NOT PREDICT THE CUT DAY"\)[^;]*\?[^;]*SUPPORTED/.test(mod)
        && sec.includes("**The night rise is a scored row and nothing in the claim turns on it**"), `corr(clock, cut) = ${lk.r.toFixed(3)}`);
    const pool = Y.pairDropOf(a.WHOLE, a.FULL);
    ok("the pooled repeatability is section 53's measure over all 1,128 pairs, a sign count and never a ratio",
        pool.pairs === 1128 && JSON.stringify(pool) === JSON.stringify(P.pairDropOf(a.WHOLE, a.FULL)), `${pool.worse} of ${pool.pairs} worse`);
}

console.log("3. THE FOUR RESTATEMENTS, kept as registered, held by text, and written down BEFORE the sweep");
ok("57.4 names four register-derived clauses and says they were noted before the sweep, not after",
    sec.includes("**FOUR OF THESE CLAUSES FOLLOW FROM THE FROZEN REGISTER RATHER THAN FROM THE RUN, NOTED IN PLACE BEFORE ANY OF THE CODE WAS WRITTEN AND BEFORE ANY HOUR WAS RUN, AND THE FIRST OF THEM IS THE TWELFTH TIME THIS FILE HAS FOUND ONE.**")
    && sec.includes("this time I am writing it down before the sweep rather than after"));
ok("...and it names the freshness clause as the TWELFTH, with the eleven before it",
    sec.includes("**CELLS' freshness clause has the same masking halves sections 55 and 56 found**")
    && sec.includes("**The other three are the 2,400-hour clause, the cut-size clause, and the eight-sub-set clause**")
    && sec.includes("49's freshness row, 50's matched-size clause, 51's seed inequality, 52's three dose relations, 53's subset clause, 54's two, 55's three, 56's four"));
ok("the module's own header carries the same four and the same count", /[Tt]he TWELFTH time this file has found a guard restating something already pinned/.test(mod)
    && /the 2,400-hour clause \(kept because 53\.3's hour count was wrong and had to be corrected in place\), the cut-size clause, and the eight-sub-set clause/.test(mod));
ok("the freshness clause's two halves really do mask each other in the code, and the code says so", /seeds\.every\(\(s\) => s > WIDE\.spent\.hi\) && Math\.min\(\.\.\.seeds\) === seedOf\(WIDE\.days\[0\], 0\)/.test(mod)
    && sec.includes("a spent seed is by definition below the registered minimum, so the minimum pin rejects every seed the `every` would"));
ok("the 2,400-hour, cut-size and eight-sub-set clauses are in the module's text, kept and scored as registered",
    /const shape = planOf\(\)\.length === WIDE\.hours && run\.hours === WIDE\.hours/.test(mod)
    && /subsetsOf\(\)\.length === B\.subsets && subsetsOf\(\)\.every\(\(s\) => s\.length === WIDE\.subsetSize\)/.test(mod)
    && /armsOf\(\)\.every\(\(a\) => cutSize\(a\) === WIDE\.sizes\[a\]\) && !!run\.cutSizes/.test(mod));
ok("the 2,400-hour clause is kept for 53.3's reason and says so in both places", /REGISTERED AS A NUMBER because 53\.3's hour count was wrong/.test(mod)
    && sec.includes("spelled out because 53.3's hour count was wrong and had to be corrected in place"));
ok("54.5's design fault is kept as the rule for the THIRD round running", /54\.5'S DESIGN FAULT IS THE RULE THIS FILE KEEPS FOR THE THIRD ROUND RUNNING/.test(mod)
    && sec.includes("which is 54.5's fault kept as a rule for the third round running"));
ok("AND THE TWO INSTRUMENTS WERE CHECKED FOR RESTATING EACH OTHER, which 57.1 records and section 7 below proves",
    sec.includes("**I checked whether the two instruments restate each other and they do not.**")
    && sec.includes("The gate owes a fixture in which they disagree") && /AND THE TWO INSTRUMENTS WERE CHECKED FOR RESTATING EACH OTHER AND DO NOT \(57\.1\)/.test(mod));
ok("AND THE SWEEP FOUND THREE MORE, recorded in 57.4 in place after the sweep and still before any hour ran",
    sec.includes("**AND THE SWEEP FOUND THREE MORE, WHICH MEANS WRITING THE LIST DOWN FIRST DID NOT MAKE IT COMPLETE -- ADDED IN PLACE 2027-01-02, AFTER THE SABOTAGE SWEEP AND STILL BEFORE ANY HOUR WAS RUN.**")
    && sec.includes("That makes **seven restatements in section 57** and the **eighteenth** time a guard in this file has turned out to restate something already pinned")
    && /AND THE SWEEP FOUND THREE MORE CLAUSES THAT RESTATE SOMETHING ALREADY PINNED/.test(mod));
ok("...and the first of them CORRECTS the freshness paragraph: the whole clause is subsumed by shapedRun's seed-by-seed check, and what it adds is the reason printed",
    sec.includes("**First, and it corrects the paragraph above: CELLS' freshness clause is not merely two halves masking each other -- the whole clause refuses nothing that `shapedRun`'s seed-by-seed plan check does not already refuse.**")
    && sec.includes("What the clause adds is **the reason printed**") && /What it adds is THE REASON PRINTED, which is why it stays/.test(mod));
ok("...and the habit gains the line the correction earns", sec.includes("**writing down what a guard could catch, before breaking it, narrows the list but does not close it -- only the sweep closes it.**"));
ok("...and the one row that is a second reading is named as NOT part of the claim", sec.includes("**It is not part of the claim**, and if it misses while the spread rows come, the claim stands.")
    && /ONE ROW IS DELIBERATELY A SECOND READING AND IS NOT PART OF THE CLAIM/.test(mod));

console.log("4. 57.2's PRACTICE, recomputed here from the recorded runs -- it scores nothing, and it is why the margin was dropped");
{   const per = [];
    for (const f of ["20d", "20e", "20f", "20g", "20h", "20i"]) {
        const A = JSON.parse(text(`brain/flyDay-stage${f}.run.json`)).arms, c = A.FULL ? "FULL" : "CUT";
        if (!A.WHOLE || !A[c]) continue;
        const k = Math.min(A.WHOLE.length, A[c].length);                 // 20d's two arms are not the same length; pairedOf takes the shorter, so these lists must too
        per.push({ set: f, days: k, p: N.pairedOf({ WHOLE: A.WHOLE, [c]: A[c] }, c), clock: A.WHOLE.slice(0, k).map((d) => N.depthOf(d)), cut: A[c].slice(0, k).map((d) => N.depthOf(d)) });
    }
    const J = JSON.parse(text("brain/flyDay-stage20j.run.json")).arms;
    for (const s of ["A", "B", "C"]) per.push({ set: "20j" + s, days: 6, p: N.pairedOf({ WHOLE: J[`WHOLE_${s}`], FULL: J[`FULL_${s}`] }, "FULL"), clock: J[`WHOLE_${s}`].map((d) => N.depthOf(d)), cut: J[`FULL_${s}`].map((d) => N.depthOf(d)) });
    const K = JSON.parse(text("brain/flyDay-stage20k.run.json")).arms;
    per.push({ set: "20k", days: 24, p: N.pairedOf({ WHOLE: K.WHOLE, FULL: K.FULL }, "FULL"), clock: K.WHOLE.map((d) => N.depthOf(d)), cut: K.FULL.map((d) => N.depthOf(d)) });
    const ratios = per.map((x) => X.sdOf(x.cut) / X.sdOf(x.clock));
    const allClock = per.flatMap((x) => x.clock), allCut = per.flatMap((x) => x.cut);
    ok("the cut is the wider arm on 8 of the 10 recorded day sets, as 57.2 prints it", ratios.filter((r) => r > 1).length === 8 && ratios.length === 10
        && sec.includes("**The cut is the wider arm on 8 of the 10 recorded day sets, at a median ratio of 1.434 -- and the one reading with enough days to mean anything is one of the two exceptions.**"),
        `${ratios.filter((r) => r > 1).length} of ${ratios.length} wider`);
    ok("...and the two that disagree are stage 20g and stage 20k, the second being the ONLY reading with enough days to mean anything",
        per.filter((x, i) => ratios[i] <= 1).map((x) => x.set).join(",") === "20g,20k" && near(ratios[9], 0.961, 5e-4) && per[9].days === 24
        && sec.includes("| **stage 20k** | **24** | **0.942** | **0.905** | **0.961** | **no** |"), `20g ${ratios[3].toFixed(3)}, 20k ${ratios[9].toFixed(3)}`);
    {   // 57.2 bolds some cells and not others -- stage 20g's ratio alone, stage 20k's whole row -- so the bold marks come off before the numbers are matched.
        const plain = sec.replace(/\*\*/g, "");
        ok("...and every one of the ten rows in 57.2's table is the number recomputed here, to three decimals", per.every((x, i) =>
            plain.includes(`| ${X.sdOf(x.clock).toFixed(3)} | ${X.sdOf(x.cut).toFixed(3)} | ${ratios[i].toFixed(3)} |`)),
            `ten rows: ${ratios.map((r) => r.toFixed(2)).join(", ")}`);
    }
    ok("...and the median of the ten ratios is 1.434", near(N.medianOf(ratios), 1.434, 5e-4), N.medianOf(ratios).toFixed(3));
    ok("THE POOLED RATIO OVER ALL 73 RECORDED PAIRED DAYS IS 1.266, WHICH IS WHY THE QUARTER-MARGIN WAS DROPPED",
        allClock.length === 73 && near(X.sdOf(allClock), 0.761, 5e-4) && near(X.sdOf(allCut), 0.964, 5e-4) && near(X.sdOf(allCut) / X.sdOf(allClock), 1.266, 5e-4)
        && sec.includes("| **all 73 recorded paired days pooled** | **73** | **0.761** | **0.964** | **1.266** | -- |"),
        `${(X.sdOf(allCut) / X.sdOf(allClock)).toFixed(3)} over ${allClock.length} days`);
    ok("...AND A BAR AT 1.25 WOULD HAVE SAT ON TOP OF IT, which is 56's own fault and which 57.1 records as a correction of my stated plan",
        1.25 < X.sdOf(allCut) / X.sdOf(allClock) && X.sdOf(allCut) / X.sdOf(allClock) < 1.28
        && sec.includes("**AND THE MARGIN I PROMISED YESTERDAY WOULD HAVE REPEATED 56's FAULT, WHICH RECOMPUTING THE PRACTICE SHOWED BEFORE ANY CODE WAS WRITTEN.**")
        && sec.includes("**I am correcting my own stated plan here, in the registration, before the code**")
        && !Object.values(Y.WIDE.bars).includes(1.25));
    ok("...and the night rose on 71 of those 73 and the depth fell on 59, as 57.2 prints them",
        per.reduce((x, y) => x + y.p.rose, 0) === 71 && per.reduce((x, y) => x + y.p.lost, 0) === 59 && near(N.medianOf(per.flatMap((x) => x.p.losses)), 1.402, 5e-4)
        && near(D.corrOf(allClock, allCut), -0.055, 5e-4) && sec.includes("the night rose on **71** and the depth fell on **59**, median loss **1.402**"));
    // THE ELEVEN SIX-DAY READINGS, which are the reason the sub-set row counts signs.
    const sixish = [...per.filter((x) => x.days === 6).map((x, i) => X.sdOf(x.cut) / X.sdOf(x.clock))];
    const k24 = per[9], sub = [];
    for (let i = 0; i < 4; i++) sub.push(X.sdOf(k24.cut.slice(i * 6, i * 6 + 6)) / X.sdOf(k24.clock.slice(i * 6, i * 6 + 6)));
    const all11 = [...sixish, ...sub];
    ok("AND 20k's OWN 24 DAYS, SPLIT INTO FOUR SIX-DAY SUB-SETS, SPAN A FACTOR OF SEVEN -- one run, one box, one build, one set of days",
        sub.length === 4 && sub.map((r) => r.toFixed(2)).join(", ") === "0.33, 1.73, 0.64, 2.25" && sub.filter((r) => r > 1).length === 2
        && near(ratios[9], 0.961, 5e-4) && sec.includes("gives ratios of **0.33, 1.73, 0.64 and 2.25**, a factor of seven apart, with the cut wider on 2 of 4 against that run's own 24-day reading of 0.961"),
        sub.map((r) => r.toFixed(2)).join(", "));
    ok("...which is exactly why the sub-set row counts SIGNS and no bar touches a sub-set's ratio",
        sec.includes("**A count of signs survives that; a median or a mean of six-day ratios does not, and neither is registered.**")
        && /the SIGN is read and nothing else/.test(runner));
    ok("...and the eleven six-day readings on record are 8 of 11 wider, median 1.500, range 0.33 to 2.25, as 57.2 says",
        all11.length === 11 && all11.filter((r) => r > 1).length === 8 && near(N.medianOf(all11), 1.500, 5e-4)
        && near(Math.min(...all11), 0.331, 5e-3) && near(Math.max(...all11), 2.245, 5e-3)
        && sec.includes("the count is **8 of 11 wider, median 1.500, range 0.33 to 2.25**"), `8 of 11, median ${N.medianOf(all11).toFixed(3)}`);
    ok("THE BARS ARE NOT THE PRACTICE'S OWN NUMBERS: the band contains the within-set median and the pooled reading, and equality falls below it",
        Y.WIDE.bars.ratioLo < N.medianOf(all11) && N.medianOf(all11) < Y.WIDE.bars.ratioHi
        && Y.WIDE.bars.ratioLo < X.sdOf(allCut) / X.sdOf(allClock) && Y.WIDE.bars.ratioLo > 1.0 && Y.WIDE.bars.refuteRatio === 1.0,
        `band ${Y.WIDE.bars.ratioLo} to ${Y.WIDE.bars.ratioHi} around ${N.medianOf(all11).toFixed(3)} and ${(X.sdOf(allCut) / X.sdOf(allClock)).toFixed(3)}`);
    ok("...AND THE SUB-SET BAR SITS A LITTLE ABOVE THE PRACTICE'S OWN RATE, which is why the row's forecast is 0.60 and not higher",
        Y.WIDE.bars.widerSets / 8 > all11.filter((r) => r > 1).length / all11.length && Y.WIDE.bars.widerSets / 8 > 0.5
        && Y.WIDE.bars.widerSets === 6 && Y.WIDE.bars.refuteSets === 4 && Y.WIDE.forecast["THE CUT IS THE WIDER ARM ON MOST SUB-SETS"] === 0.60
        && sec.includes("at that rate a bar of 6 of 8 has about a 0.62 chance of coming"),
        `bar ${(Y.WIDE.bars.widerSets / 8).toFixed(3)} against the practice's ${(all11.filter((r) => r > 1).length / all11.length).toFixed(3)} and a coin flip's 0.500`);
}

console.log("5. THE NOTE'S CHOICES AND FORECASTS, row by row");
ok("the section is registered before the code and says so in its heading", /## 57\. STAGE 20L -- IS THE CUT'S DEPTH DRAWN FROM A WIDER SPREAD THAN THE CLOCK'S\? \(registered 2027-01-02, before any of its code is written/.test(sec)
    && sec.includes("Keith chose it from the two rounds 56.5 left open: \"Spread with margin\""));
ok("every one of the twelve rows in the note has a forecast in the module, and the module has no row the note does not", (() => {
    const rows = Object.keys(Y.WIDE.forecast).filter((k) => k !== "CLAIM");
    return rows.length === 12 && rows.every((k) => sec.includes(`**${k}**`)) && (sec.match(/^\| \*\*[A-Z]/gm) ?? []).length === 12;
})(), `${Object.keys(Y.WIDE.forecast).length - 1} rows`);
ok("every forecast is strictly between 0 and 1 and the claim's is the note's 0.45", Object.values(Y.WIDE.forecast).every((x) => x > 0 && x < 1) && Y.WIDE.forecast.CLAIM === 0.45
    && sec.includes("Forecast **0.45** -- level with three earlier claims and above only section 52's 0.35"));
for (const [k, v] of Object.entries(Y.WIDE.forecast)) if (k !== "CLAIM") ok(`  ...and ${k}'s forecast of ${v.toFixed(2)} is the one the note registers`, sec.includes(`| ${v.toFixed(2)} |`) && new RegExp(`\\*\\*${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\*\\*[^|]*\\|[^|]*\\| ${v.toFixed(2)} \\|`).test(sec));
ok("the bars are the note's numbers", Y.WIDE.bars.reaches === 1.0 && Y.WIDE.bars.calm === 2000000 && Y.WIDE.bars.nightDays === 42 && Y.WIDE.bars.fellLo === 32 && Y.WIDE.bars.fellHi === 44
    && Y.WIDE.bars.link === 0.30 && Y.WIDE.bars.pooled === 677 && Y.WIDE.bars.agrees === 0.40 && Y.WIDE.bars.disagrees === 0.20
    && Y.WIDE.bars.widerSets === 6 && Y.WIDE.bars.ratioLo === 1.10 && Y.WIDE.bars.ratioHi === 1.90 && Y.WIDE.bars.refuteRatio === 1.00 && Y.WIDE.bars.refuteSets === 4
    && sec.includes("**at least 6 of 8**") && sec.includes("**between 1.10 and 1.90**") && sec.includes("**at least 42 of the 48 days**") && sec.includes("**between 32 and 44 of the 48 days**")
    && sec.includes("**between -0.30 and 0.30**") && sec.includes("**at least 677**"));
ok("the claim's three legs are the note's and the middle outcome is named as not a claim",
    sec.includes("**REFUTED** if those four basics come and **the ratio is at or below 1.00 while the cut is the wider arm on 4 or fewer of the 8 sub-sets**")
    && sec.includes("**AND THE MIDDLE OUTCOME IS AGAIN COMMON AND IS AGAIN NOT A CLAIM.**") && /a claim rule that resolves every possible reading has stopped being a test/.test(sec));
ok("THE NOTE STATES THE NULL PROBABILITIES OF THE SIGN BAR, which is what makes it an instrument and not a hunch",
    sec.includes("**6 of 8 has p = 0.1445 and 7 of 8 has p = 0.0352.**") && sec.includes("Its null probability is **0.1445**; it takes 7 of 8 to reach 0.0352")
    && /a coin flip gives 6 of 8 with probability 0\.1445/.test(mod));
ok("...and the band's width is stated in standard errors, not in ratio points",
    sec.includes("so the band runs from **0.66 to 4.45 standard errors above equality** and its half-width is 1.89 standard errors")
    && sec.includes("**The band's lower edge sits only 0.66 standard errors above equality.**") && /SE_LOG/.test(runner));
ok("what it cannot say is carried forward and adds this round's seven", sec.includes("Everything 48.4 to 56.4 list, unchanged. Seven things this round's own design owes")
    && sec.includes("**6 OF 8 SUB-SETS IS NOT SIGNIFICANT AGAINST EQUAL SPREADS ON ITS OWN.**") && sec.includes("**Forty-eight days still cannot measure a spread well.**")
    && sec.includes("**Nothing in this round bears on any living fly**"));
ok("the order and the file names are the note's", sec.includes("**The order:** this section, then the code, then the run (committed unread), then the read, once.")
    && sec.includes("`brain/flyClockWide.mjs`, `tools/flyClockWideRun.mjs`, `tools/ship/flyClockWide-selfcheck.mjs`, `brain/flyDay-stage20l.run.json`")
    && Y.WIDE.run === "brain/flyDay-stage20l.run.json" && Y.WIDE.section === 57);

console.log("6. THE CURRENTS, THE PLAN'S ORDER, AND THE RUNNER'S GUARDS");
{   const net = { n: 40 }, groups = {}; let i = 0;
    for (const g of Object.keys(C.CLOCK.types)) groups[g] = [i++, i++];
    for (const t of Object.keys(C.CLOCK.counts)) groups[t] = groups[t] ?? [i++];
    groups.CLOCK = Object.keys(C.CLOCK.types).flatMap((g) => groups[g]);
    const wave = C.waveOf();
    const c1 = Y.currentsOf(wave, "WHOLE", 8, groups, net.n, 1872);
    ok("every non-clock cell carries the tone and nothing else", c1.iExt[39] === Math.fround(O.OUT.tone) && c1.silenced.every((x) => x === 0));
    ok("the clock's cells carry this hour's millivolts plus the jitter, group by group",
        Object.keys(C.CLOCK.types).every((g) => groups[g].every((k) => near(c1.iExt[k], Math.fround(S.groupMv(wave, g, 8) + S.jitterOf(1872, k)), 1e-6))));
    const c2 = Y.currentsOf(wave, "FLAT", 8, groups, net.n, 1872);
    ok("the flat control holds the band's midpoint on every clock cell, at every hour",
        Object.keys(C.CLOCK.types).every((g) => groups[g].every((k) => near(c2.iExt[k], Math.fround(S.SHAPE.mid + S.jitterOf(1872, k)), 1e-6))));
    const c3 = Y.currentsOf(wave, "TONE", 8, groups, net.n, 1872);
    ok("the tone alone drives no clock cell at all", groups.CLOCK.every((k) => c3.iExt[k] === Math.fround(O.OUT.tone)));
    const c4 = Y.currentsOf(wave, "FULL", 8, groups, net.n, 1872);
    ok("the cut silences DN1pA and DN1pB and no other cell", groups.DN1pA.concat(groups.DN1pB).every((k) => c4.silenced[k] === 1)
        && c4.silenced.reduce((a, x) => a + x, 0) === groups.DN1pA.length + groups.DN1pB.length);
    let why = ""; try { Y.currentsOf(wave, "NOPE", 8, groups, net.n, 1872); } catch (e) { why = String(e.message); }
    ok("an arm the register does not name is refused BY NAME rather than run -- the message is the guard, since the silencing loop would fail on its own with a bare TypeError",
        /^flyClockWide: NOPE is not one of the registered arms$/.test(why), why || "nothing was thrown");
}
ok("THE PLAN'S ORDER IS PINNED -- the arms in the register's order, then the days in the run's order, then the hours 0 to 23", (() => {
    const p = Y.planOf(); let k = 0;
    for (const a of Y.armsOf()) for (const d of Y.daysOf(a)) for (let h = 0; h < C.CLOCK.hours; h++) { if (p[k].arm !== a || p[k].day !== d || p[k].h !== h) return false; k++; }
    return k === p.length;
})(), "the same job queue and the same progress log on every box");
ok("the runner refuses to run if the plan is not the registered hours over the registered pairs in the registered sub-sets",
    /if \(planOf\(\)\.length !== WIDE\.hours \|\| pairCount\(\) !== 1128 \|\| subsetsOf\(\)\.length !== WIDE\.bars\.subsets\)/.test(runner));
ok("the runner records the days, the hours, the pair count, the sub-sets, the arm days and the cut sizes, so a read can check them",
    /days: \[\.\.\.WIDE\.days\], hours: planOf\(\)\.length, pairs: pairCount\(\)/.test(runner)
    && /subsets: subsetsOf\(\)\.map\(\(s\) => s\[0\]\), subsetDays: subsetsOf\(\)\.map/.test(runner)
    && /armDaysList: Object\.fromEntries\(armsOf\(\)\.map\(\(a\) => \[a, daysOf\(a\)\]\)\)/.test(runner) && /cutSizes: Object\.fromEntries/.test(runner));
ok("the runner prints the practice under a line saying it scored nothing, before any hour of this round ran", /DECLARED IN 57\.2 BEFORE ANY HOUR OF THIS ROUND RAN, SCORING NOTHING/.test(runner)
    && /It scores NOTHING and no row turns on it/.test(runner) && /POOLED_SPENT/.test(runner) && /SIX_DAY_SPENT/.test(runner));
ok("...and the ten declared readings in the runner are the ten in the note, value for value", (() => {
    const m = [...runner.matchAll(/set: "(stage [^"]+)", days: (\d+), sdClock: ([-\d.]+), sdCut: ([-\d.]+), ratio: ([-\d.]+)/g)];
    return m.length === 10 && m.every((x) => sec.includes(`| ${x[1]} | ${x[2]} | ${Number(x[3]).toFixed(3)} |`) || sec.includes(`| **${x[1]}** | **${x[2]}** | **${Number(x[3]).toFixed(3)}** |`));
})());
ok("the runner names the claim exactly as the note does", /THE CUT'S SUBSTITUTED DEPTH IS DRAWN FROM A WIDER SPREAD THAN THE CLOCK'S: \$\{s\.claim\}/.test(runner)
    && sec.includes("**The claim. THE CUT'S SUBSTITUTED DEPTH IS DRAWN FROM A WIDER SPREAD THAN THE CLOCK'S: SUPPORTED**"));
ok("...and says when the middle outcome fired", /if \(s\.middle\) console\.log\("AND IT IS THE MIDDLE OUTCOME 57\.4 NAMED/.test(runner));
ok("the runner writes the module's own sha256 beside the run, and names the module the note names", /file: "brain\/flyClockWide\.mjs", sha256: createHash\("sha256"\)/.test(runner));

console.log("7. THE TWELVE ROWS, on made-up runs");
{   const { build, lay, flat8, scaleAbout, CLOCK48, CUT48 } = globalThis.__fix;
    const runOf = (arms, over = {}) => ({
        section: 57, days: [...Y.WIDE.days], hours: 2400, pairs: 1128, armDays: { ...Y.WIDE.armDays },
        subsets: Y.subsetsOf().map((s) => s[0]), subsetSize: 6,
        silence: JSON.parse(JSON.stringify(Y.WIDE.silence)), cutSizes: { ...Y.WIDE.sizes },
        cells: { ...C.CLOCK.counts }, graph: C.CLOCK.graph, readout: { ...readFile.counts }, tone: O.OUT.tone,
        band: { lo: S.SHAPE.mv.lo, hi: S.SHAPE.mv.hi, mid: S.SHAPE.mid, jitter: S.SHAPE.jitter, salt: S.SHAPE.salt },
        phases: { ...S.SHAPE.peak }, flat: [...S.SHAPE.flat], osc: { params: { ...C.OSC } }, arms, ...over,
    });
    const held = (s) => Object.fromEntries(Object.entries(s.rows).map(([k, r]) => [k, r.held]));
    const s1 = Y.score(runOf(build({ clock: CLOCK48, cut: CUT48 })));
    ok("A RUN BUILT TO THE REGISTER SCORES, AND THE CLAIM IS SUPPORTED", s1.whole === true && s1.why === "" && s1.claim === "SUPPORTED" && s1.middle === false,
        `${s1.seen.sign.wider} of 8 wider, ratio ${s1.seen.ratio.ratio.toFixed(3)}, fell ${s1.seen.fell.fell} of 48`);
    ok("...and all twelve rows come on it", Object.values(held(s1)).every((x) => x === true), Object.entries(held(s1)).filter(([, v]) => v !== true).map(([k]) => k).join(", ") || "twelve of twelve");
    ok("...and the Brier score is the mean over the twelve rows and the claim", near(Y.brierOf(s1), mean([...Object.values(s1.rows).map((r) => (r.forecast - 1) ** 2), (Y.WIDE.forecast.CLAIM - 1) ** 2]), 1e-12), Y.brierOf(s1).toFixed(4));

    // INSTRUMENT ONE, BOTH SIDES OF ITS BAR. The per-sub-set clock spread decides which sub-sets flip, and nothing else moves.
    const clockSpread = (sp) => lay(flat8(4.6), sp, 11);
    const s6 = Y.score(runOf(build({ clock: clockSpread([0.9, 0.9, 0.9, 0.9, 0.9, 0.9, 2.6, 2.6]), cut: CUT48 })));
    ok("THE SIGN ROW COMES AT EXACTLY 6 OF 8, which is its registered bar", s6.seen.sign.wider === 6 && held(s6)["THE CUT IS THE WIDER ARM ON MOST SUB-SETS"] === true,
        `${s6.seen.sign.wider} of 8, sub-ratios ${s6.seen.sign.each.map((x) => x.ratio.toFixed(2)).join(" ")}`);
    const s5 = Y.score(runOf(build({ clock: clockSpread([0.9, 0.9, 0.9, 0.9, 0.9, 2.6, 2.6, 2.6]), cut: CUT48 })));
    ok("...and MISSES at 5 of 8, one sub-set below it", s5.seen.sign.wider === 5 && held(s5)["THE CUT IS THE WIDER ARM ON MOST SUB-SETS"] === false && s5.claim !== "SUPPORTED",
        `${s5.seen.sign.wider} of 8`);
    const s0 = Y.score(runOf(build({ clock: clockSpread(flat8(2.6)), cut: CUT48 })));
    ok("...and a cut narrower than the clock inside every sub-set reads 0 of 8", s0.seen.sign.wider === 0 && held(s0)["THE CUT IS THE WIDER ARM ON MOST SUB-SETS"] === false && s0.seen.sign.few === true,
        `${s0.seen.sign.wider} of 8`);

    // INSTRUMENT TWO, BOTH SIDES OF ITS BAND -- the thing 56.5's bare inequality could not do. scaleAbout scales every spread by exactly f and moves no mean, so the ratio is set to the decimal.
    const atRatio = (r) => { const f = r / (X.sdOf(CUT48) / X.sdOf(CLOCK48)); return build({ clock: CLOCK48, cut: scaleAbout(CUT48, f), lift: 0.3 }); };
    for (const [r, want] of [[1.09, false], [1.91, false], [1.50, true], [0.95, false], [3.00, false]]) {
        const s2 = Y.score(runOf(atRatio(r)));
        ok(`  a ratio of ${r.toFixed(2)} ${want ? "comes" : "misses"}, as the registered band 1.10 to 1.90 says`,
            near(s2.seen.ratio.ratio, r, 1e-6) && held(s2)["AND THE RATIO LANDS IN A BAND, NOT ABOVE A BAR"] === want, s2.seen.ratio.ratio.toFixed(4));
    }
    // AND THE BAND'S TWO EDGES TO THE BIT, which is the only reading that tells >= from > and <= from <. Dyadic depths make every window mean and every spread exact: the clock's deviations are 1.25 and the cut's 1.375 and 2.375,
    // so the ratios come out as EXACTLY the registered 1.10 and 1.90 rather than a decimal near them. Scaling a list to "about 1.10" lands at 1.0999999999999988 and answers the same question either way.
    {   const alt = (a, b) => Array.from({ length: 48 }, (_, i) => (i % 2 ? b : a));
        const loEdge = Y.score(runOf(build({ clock: alt(3.5, 6.0), cut: alt(2.125, 4.875), lift: 0.5, clockWig: 0, cutWig: 0 })));
        const hiEdge = Y.score(runOf(build({ clock: alt(3.5, 6.0), cut: alt(1.125, 5.875), lift: 0.5, clockWig: 0, cutWig: 0 })));
        ok("  AND THE BAND INCLUDES ITS LOWER EDGE TO THE BIT: a ratio of exactly 1.10 comes",
            loEdge.seen.ratio.ratio === Y.WIDE.bars.ratioLo && held(loEdge)["AND THE RATIO LANDS IN A BAND, NOT ABOVE A BAR"] === true, `${loEdge.seen.ratio.ratio}`);
        ok("  ...AND ITS UPPER EDGE TO THE BIT: a ratio of exactly 1.90 comes",
            hiEdge.seen.ratio.ratio === Y.WIDE.bars.ratioHi && held(hiEdge)["AND THE RATIO LANDS IN A BAND, NOT ABOVE A BAR"] === true, `${hiEdge.seen.ratio.ratio}`);
    }
    // THE REFUTE LEG'S EDGE AND THE SIGN'S STRICTNESS, both to the bit. Only a cut that repeats the clock's own days gives two spreads that are equal bit for bit -- section 56's sweep found the same thing about its own "wider" row.
    {   const mir = Y.score(runOf(build({ clock: CLOCK48, cut: CUT48, mirror: true })));
        ok("THE REFUTE LEG INCLUDES ITS EDGE TO THE BIT: a cut that repeats the clock's days has a ratio of exactly 1.00 and is at or below it",
            mir.seen.ratio.ratio === 1 && mir.seen.ratio.equalOrLess === true && Y.score(runOf(atRatio(1.01))).seen.ratio.equalOrLess === false, `${mir.seen.ratio.ratio}`);
        ok("...AND THE SIGN IS STRICT: on that same run every sub-set's two spreads are equal bit for bit and NOT ONE sub-set counts as wider",
            mir.seen.sign.each.every((x) => x.sdCut === x.sdClock) && mir.seen.sign.wider === 0 && mir.seen.sign.few === true
            && held(mir)["THE CUT IS THE WIDER ARM ON MOST SUB-SETS"] === false, `${mir.seen.sign.wider} of 8 on eight identical pairs of spreads`);
    }
    ok("...and the refute leg's sub-set half includes ITS edge: exactly 4 of 8 is \"few\", and 5 is not", (() => {
        const four = Y.score(runOf(build({ clock: clockSpread([2.2, 2.2, 2.2, 2.2, 0.3, 0.3, 0.3, 0.3]), cut: lay(flat8(2.6), flat8(0.8), 22).map((x, i) => (i % 6 === 0 ? x + 1.0 : x)), lift: 0.3 })));
        const five = Y.score(runOf(build({ clock: clockSpread([1.9, 1.9, 1.9, 0.4, 0.4, 0.4, 0.4, 0.4]), cut: lay(flat8(2.6), flat8(0.8), 22).map((x, i) => (i % 6 === 0 ? x + 1.0 : x)), lift: 0.3 })));
        return four.seen.sign.wider === 4 && four.seen.sign.few === true && five.seen.sign.wider === 5 && five.seen.sign.few === false;
    })());
    ok("THE BAND'S UPPER HALF IS THE ONLY THING THAT CAN CATCH A CUT FAR WIDER THAN THE CLOCK, which a bare inequality or a floor could never do",
        held(Y.score(runOf(atRatio(3.0))))["AND THE RATIO LANDS IN A BAND, NOT ABOVE A BAR"] === false
        && Y.score(runOf(atRatio(3.0))).seen.ratio.sdCut > Y.score(runOf(atRatio(3.0))).seen.ratio.sdClock
        && Y.score(runOf(atRatio(3.0))).claim !== "SUPPORTED");

    // THE TWO INSTRUMENTS ARE NOT ONE ROW WRITTEN TWICE -- 57.1's promise, both directions.
    const bandOnly = Y.score(runOf(build({ clock: clockSpread(flat8(1.0)), cut: (() => { const l = lay(flat8(2.6), flat8(0.8), 22).slice(); for (let s = 0; s < 8; s++) l[s * 6] += 2.4; return l; })() })));
    ok("THEY DISAGREE ONE WAY: the ratio lands inside the band while the sub-set count is well under its bar",
        held(bandOnly)["AND THE RATIO LANDS IN A BAND, NOT ABOVE A BAR"] === true && held(bandOnly)["THE CUT IS THE WIDER ARM ON MOST SUB-SETS"] === false
        && bandOnly.claim === "UNDECIDED" && bandOnly.middle === true,
        `ratio ${bandOnly.seen.ratio.ratio.toFixed(3)} with ${bandOnly.seen.sign.wider} of 8`);
    const signOnly = Y.score(runOf(build({ clock: clockSpread(flat8(1.2)), cut: (() => { const l = lay(flat8(2.6), flat8(0.8), 22).slice(); for (let s = 0; s < 8; s++) for (let k = 0; k < 2; k++) l[s * 6 + k] += 1.6; return l; })() })));
    ok("...AND THE OTHER WAY: the sub-set count clears its bar while the ratio falls below the band, and STILL claims nothing",
        held(signOnly)["THE CUT IS THE WIDER ARM ON MOST SUB-SETS"] === true && held(signOnly)["AND THE RATIO LANDS IN A BAND, NOT ABOVE A BAR"] === false
        && signOnly.claim === "UNDECIDED" && signOnly.middle === true && signOnly.seen.ratio.equalOrLess === false,
        `ratio ${signOnly.seen.ratio.ratio.toFixed(3)} with ${signOnly.seen.sign.wider} of 8`);

    // THE CLAIM'S THREE LEGS.
    const ref = Y.score(runOf(build({ clock: clockSpread(flat8(1.4)), cut: (() => { const l = lay(flat8(2.6), flat8(0.8), 22).slice(); for (let s = 0; s < 8; s++) l[s * 6] += 1.6; return l; })() })));
    ok("A CUT NARROWER ON BOTH INSTRUMENTS READS REFUTED: the ratio at or under 1.00 and the cut the wider arm on 4 or fewer sub-sets",
        ref.claim === "REFUTED" && ref.seen.ratio.equalOrLess === true && ref.seen.sign.few === true && ref.middle === false,
        `ratio ${ref.seen.ratio.ratio.toFixed(3)} with ${ref.seen.sign.wider} of 8`);
    ok("REFUTED NEEDS BOTH ITS LEGS: a ratio under 1.00 with the count at or over 5 claims nothing", (() => {
        const s2 = Y.score(runOf(build({ clock: clockSpread([1.9, 1.9, 1.9, 0.4, 0.4, 0.4, 0.4, 0.4]), cut: lay(flat8(2.6), flat8(0.8), 22).map((x, i) => (i % 6 === 0 ? x + 1.0 : x)), lift: 0.3 })));
        return s2.seen.ratio.equalOrLess === true && s2.seen.sign.wider === 5 && s2.seen.sign.few === false && s2.claim === "UNDECIDED" && s2.middle === true;
    })());
    ok("...and a ratio of exactly 1.00 is the refute leg's edge, while 1.01 is not", (() => {
        const lo = Y.score(runOf(atRatio(1.00))), hi = Y.score(runOf(atRatio(1.01)));
        return lo.seen.ratio.equalOrLess === true && hi.seen.ratio.equalOrLess === false;
    })());
    ok("...and a run whose basics fail cannot claim anything, whatever the spreads do",
        Y.score(runOf(build({ clock: CLOCK48, cut: CUT48 }), { hours: 2399 })).claim === "UNDECIDED"
        && Y.score(runOf(build({ clock: CLOCK48, cut: CUT48 }), { hours: 2399 })).middle === false
        && Object.values(held(Y.score(runOf(build({ clock: CLOCK48, cut: CUT48 }), { hours: 2399 })))).every((x) => x === null));

    // THE SECOND READING, WHICH IS NOT PART OF THE CLAIM.
    const allFell = Y.score(runOf(build({ clock: CLOCK48, cut: CLOCK48.map((x) => x - 1.2) })));
    ok("THE DEPTH BAND STILL CATCHES BOTH SIDES: a run where the depth falls on all 48 days MISSES it",
        allFell.seen.fell.fell === 48 && held(allFell)["THE DEPTH STILL FALLS ON MOST DAYS BUT NOT NEARLY ALL"] === false);
    ok("...AND THAT ROW IS NOT PART OF THE CLAIM: a run that misses it while both spread rows come is still SUPPORTED", (() => {
        // Lowering every clock depth by the same constant moves no spread at all -- not the overall ratio, not one sub-set sign -- and moves only how often the cut's depth is the smaller of the two.
        const s2 = Y.score(runOf(build({ clock: CLOCK48.map((x) => x - 1.4), cut: CUT48 })));
        return held(s2)["THE DEPTH STILL FALLS ON MOST DAYS BUT NOT NEARLY ALL"] === false && s2.seen.fell.fell < Y.WIDE.bars.fellLo
            && near(s2.seen.ratio.ratio, Y.ratioOf(build({ clock: CLOCK48, cut: CUT48 })).ratio, 1e-12) && s2.seen.sign.wider === 8
            && held(s2)["THE CUT IS THE WIDER ARM ON MOST SUB-SETS"] === true && held(s2)["AND THE RATIO LANDS IN A BAND, NOT ABOVE A BAR"] === true && s2.claim === "SUPPORTED";
    })(), "the claim rests on the two spread rows alone");

    // THE NIGHT AND THE DEPTH ARE STILL DIFFERENT READINGS.
    const noLift = Y.score(runOf(build({ clock: CLOCK48, cut: CUT48, lift: 0 })));
    ok("NIGHT AGAIN READS THE RISE AND NOT THE LOSS: with no night lift it misses while the spread rows still come",
        held(noLift)["NIGHT AGAIN"] === false && noLift.seen.fell.rose < Y.WIDE.bars.nightDays
        && held(noLift)["THE CUT IS THE WIDER ARM ON MOST SUB-SETS"] === true && held(noLift)["AND THE RATIO LANDS IN A BAND, NOT ABOVE A BAR"] === true);
    ok("...and NIGHT AGAIN's bar of 42 of 48 is tested at its edge: 42 comes and 41 does not", (() => {
        const flatten = (k) => { const a = build({ clock: CLOCK48, cut: CUT48 });
            for (let i = 0; i < k; i++) a.FULL[i] = a.FULL[i].map((x) => (x.h >= 18 ? { ...x, hz: { ...x.hz, DN: x.hz.DN - 1.2 } } : x));
            return Y.score(runOf(a)); };
        const at42 = flatten(6), at41 = flatten(8);
        return at42.seen.fell.rose === 42 && at42.rows["NIGHT AGAIN"].held === true && at41.seen.fell.rose === 41 && at41.rows["NIGHT AGAIN"].held === false;
    })());

    // THE THIRD READING OF THE LINK.
    const anti = Y.score(runOf(build({ clock: CLOCK48, cut: CLOCK48.map((x) => 9.2 - x), lift: 0.3 })));
    ok("THE LINK ROW IS AN ABSOLUTE VALUE: a cut whose depth runs OPPOSITE the clock's misses it just as one that tracks would",
        near(anti.seen.link.r, -1, 1e-9) && held(anti)["THE CLOCK DAY STILL DOES NOT PREDICT THE CUT DAY"] === false, `link ${anti.seen.link.r.toFixed(3)}`);
    ok("...and a perfectly tracking cut misses it too, while NEITHER touches this round's claim", (() => {
        const s2 = Y.score(runOf(build({ clock: CLOCK48, cut: CLOCK48.map((x) => x * 0.6), lift: 0.3 })));
        return near(s2.seen.link.r, 1, 1e-9) && held(s2)["THE CLOCK DAY STILL DOES NOT PREDICT THE CUT DAY"] === false
            && !/THE CLOCK DAY STILL DOES NOT PREDICT THE CUT DAY[\s\S]{0,200}SUPPORTED/.test(mod.slice(mod.indexOf("const claim =")));
    })());

    // THE BASICS, EACH ON ITS OWN.
    ok("A RUN WHOSE DAYS ARE SHUFFLED CARRIES ONLY FRESH SEEDS AND IS STILL REFUSED", (() => {
        const a = build({ clock: CLOCK48, cut: CUT48 }); const t = a.WHOLE[0]; a.WHOLE[0] = a.WHOLE[1]; a.WHOLE[1] = t;
        const s2 = Y.score(runOf(a));
        return s2.whole === false && Object.values(held(s2)).every((x) => x === null)
            && Object.values(a).flat(2).every((x) => x.seed > Y.WIDE.spent.hi) && /not the registered ones/.test(s2.why);
    })(), "the freshness term alone would have let it through");
    ok("CALM refuses an hour whose count is not finite, however few spikes it carries", (() => {
        const a = build({ clock: CLOCK48, cut: CUT48 }); a.WHOLE[2][9] = { ...a.WHOLE[2][9], finite: false };
        return held(Y.score(runOf(a)))["CALM"] === false;
    })());
    ok("REACHES refuses an arm that fires everywhere but too faintly, which the every-hour half alone would pass", (() => {
        const a = build({ clock: CLOCK48, cut: CUT48 });
        a.WHOLE = a.WHOLE.map((d) => d.map((x) => ({ ...x, hz: { ...x.hz, DN: 0.5 } })));
        return held(Y.score(runOf(a)))["REACHES"] === false;
    })());
    ok("brierOf weighs only the rows that were scored: on a refused run it is the claim's forecast alone", (() => {
        const s2 = Y.score(runOf(build({ clock: CLOCK48, cut: CUT48 }), { hours: 2399 }));
        return near(Y.brierOf(s2), Y.WIDE.forecast.CLAIM ** 2, 1e-12);
    })(), `${Y.WIDE.forecast.CLAIM ** 2}`);
    const same = Y.score(runOf(build({ clock: CLOCK48, cut: CUT48, mirror: true })));
    ok("STILL LESS REPEATABLE can fail: a cut that repeats the clock's own days exactly reads 0 of 1,128",
        held(same)["STILL LESS REPEATABLE"] === false && same.seen.pooled.worse === 0 && held(s1)["STILL LESS REPEATABLE"] === true,
        `${same.seen.pooled.worse} of 1128 against the registered ${Y.WIDE.bars.pooled}`);
    ok("...and the row refuses a reading that is not over all 1,128 pairs", /pool\.pairs === pairCount\(\) && pool\.worse >= B\.pooled/.test(mod));
    const noisy = Y.score(runOf(build({ clock: CLOCK48, cut: CUT48, clockWig: 40, clockPerDay: true })));
    ok("DAY AGAIN can fail: a clock arm whose days do not repeat reads under the 0.40 bar", held(noisy)["DAY AGAIN"] === false, `agreement ${(noisy.seen.ag.WHOLE.mean ?? 0).toFixed(3)}`);
    ok("...AND DAY AGAIN HOLDS THE CLAIM BACK: on that same run both spread rows still come, and nothing is claimed",
        held(noisy)["THE CUT IS THE WIDER ARM ON MOST SUB-SETS"] === true && held(noisy)["AND THE RATIO LANDS IN A BAND, NOT ABOVE A BAR"] === true
        && noisy.claim === "UNDECIDED" && noisy.middle === false, "a clock arm that does not repeat cannot carry a claim about its own spread");
    const loud = Y.score(runOf((() => { const a = build({ clock: CLOCK48, cut: CUT48 }); a.TONE[0] = a.TONE[0].map((x) => ({ ...x, spikes: 1 })); return a; })()));
    ok("SILENT TONE can fail, and when it does nothing is claimed", held(loud)["SILENT TONE"] === false && loud.claim === "UNDECIDED");
    const busy = Y.score(runOf((() => { const a = build({ clock: CLOCK48, cut: CUT48 }); a.WHOLE[3][5] = { ...a.WHOLE[3][5], spikes: 2000001 }; return a; })()));
    ok("CALM can fail on a single hour of a single day", held(busy)["CALM"] === false && busy.claim === "UNDECIDED");
    const dead = Y.score(runOf((() => { const a = build({ clock: CLOCK48, cut: CUT48 }); a.WHOLE[7][11] = { ...a.WHOLE[7][11], hz: { DN: 0, EXR: 1, PC1: 1 } }; return a; })()));
    ok("REACHES can fail on a single silent hour of the clock arm", held(dead)["REACHES"] === false);
    const shaped = Y.score(runOf((() => { const a = build({ clock: CLOCK48, cut: CUT48 }); a.FLAT = a.WHOLE.slice(0, 3); return a; })()));
    ok("FLAT UNSHAPED can fail: a flat control that repeats like the clock's arm reads over the 0.20 bar", held(shaped)["FLAT UNSHAPED"] === false);
    // THE REGISTER'S OWN GUARDS.
    for (const [what, over] of [
        ["the hour count", { hours: 2376 }], ["the day list", { days: Y.WIDE.days.map((d) => d + 1) }], ["the arm days", { armDays: { WHOLE: 47, FULL: 48, FLAT: 3, TONE: 1 } }],
        ["the sub-set list", { subsets: Y.subsetsOf().map((s) => s[0] + 1) }],
        ["the cut's cells", { silence: { WHOLE: [], FULL: ["DN1pA"], FLAT: [], TONE: [] } }], ["the cut's size", { cutSizes: { WHOLE: 0, FULL: 8, FLAT: 0, TONE: 0 } }],
        ["the graph", { graph: "nope" }], ["the tone", { tone: 3.5 }], ["the band", { band: { lo: 7, hi: 9.75, mid: 8.5, jitter: 0.4, salt: 777 } }],
        ["a phase", { phases: { ...S.SHAPE.peak, M: 99 } }], ["the oscillator", { osc: { params: { ...C.OSC, n: 99 } } }], ["an extra oscillator key", { osc: { params: { ...C.OSC, nMax: 1 } } }], ["the section", { section: 56 }],
    ]) ok(`  a run that changes ${what} is refused, and no row is weighed`, (() => { const s = Y.score(runOf(build({ clock: CLOCK48, cut: CUT48 }), over)); return s.whole === false && s.why !== "" && Object.values(held(s)).every((x) => x === null); })());
    // AN ARM SHORT OF A DAY, on either side and down to one day. Each must be REFUSED, never thrown: score computes every reading before it looks at whether the run is whole, so a short arm reaches corrOf,
    // which throws on two lists of different lengths and on a list under two long. A crash is not a verdict, and a gate that lets the module crash reports nothing at all -- so each of these is caught, not propagated.
    for (const [what, cut] of [["the clock arm", null], ["the cut arm", 47], ["the cut arm down to one day", 1], ["the cut arm down to none", 0]]) {
        ok(`  AN ARM SHORT OF A DAY is refused and NOT thrown -- ${what} -- even though run.armDays still says 48, which the armDays check alone would pass`, (() => {
            try {
                const a = build({ clock: CLOCK48, cut: CUT48 });
                if (cut === null) a.WHOLE = a.WHOLE.slice(0, 47); else a.FULL = a.FULL.slice(0, cut);
                const s = Y.score(runOf(a));
                return s.whole === false && Object.values(held(s)).every((x) => x === null) && /not the registered ones/.test(s.why);
            } catch (e) { return `threw instead of refusing: ${e.message}`; }
        })() === true);
    }
    ok("  A SMOKE WRITE IS REFUSED BY THE FIELD THE WRITER PUTS IN IT, since its shape is the registered one and only four of its 2,400 hours are filled", (() => {
        const s = Y.score({ ...runOf(build({ clock: CLOCK48, cut: CUT48 })), smoke: true });
        return s.whole === false && Object.values(held(s)).every((x) => x === null) && /this is a smoke write, not the registered run/.test(s.why);
    })());
    ok("  ...and the writer really does write that field, and only when smoking",
        /\.\.\.\(smoke \? \{ smoke: true \} : \{\}\)/.test(fs.readFileSync("tools/flyClockWideRun.mjs", "utf8")));
    ok("  a run carrying a SPENT seed is refused, and the reason says so", (() => {
        const a = build({ clock: CLOCK48, cut: CUT48 }); a.WHOLE[0] = a.WHOLE[0].map((x) => ({ ...x, seed: x.seed - 24 }));
        const s = Y.score(runOf(a)); return s.whole === false && /not a run of days never run/.test(s.why);
    })());
}

console.log(`\n${n} checks, ${fails} red`);
process.exit(fails ? 1 : 0);
