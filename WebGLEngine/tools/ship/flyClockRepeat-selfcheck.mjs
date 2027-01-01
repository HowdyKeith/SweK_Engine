// WebGLEngine/tools/ship/flyClockRepeat-selfcheck.mjs -- STAGE 20h (brain/FLY_DAY_DEMO_WIP.md section 53): DOES SILENCING THE DN1p CELLS MAKE THE DAY LESS REPEATABLE? Holds brain/flyClockRepeat.mjs.
// THE MEASURE IS THE ROUND, SO THE MEASURE IS THE GATE. pairDropOf is new here, and section 2 below holds it to what the note says it is: for each day-pair (i, j), the base arm's correlation of ITS OWN days i and j minus the other arm's
// correlation of THE SAME two days at the same seeds. An arm against itself must give exactly fifteen zeros; swapping the arms must negate every value; a pair either arm cannot correlate must be DROPPED and counted out; and crossing the day
// indices must change the answer, because "the same two days" is the whole point.
// AND 53.2's DECLARED PRACTICE IS CHECKED AGAINST THE RECORDED RUNS. The note says the practice on spent days read 11 of 15 and 13 of 15 with medians 0.221 and 0.278, and every control at 2, 5, 5 and 6 of 15 with negative medians. Section 3
// recomputes all of it from stage 20f's and 20g's committed runs, so a figure in the registration cannot drift from what the data says. IT ALSO HOLDS THAT THE BAR IS THE WEAKER OF THE TWO (11, not 13) -- a bar set at the stronger would be a bar
// set from the luckier day set, which is exactly what section 50.5's CUT UNSHAPES was.
// The days are new again: stages 20c to 20g spent 0 to 575 between them, this stage's 528 hours are 576 to 719, and the gate reads all FIVE recorded runs to confirm it.
// Broken on copies, 2027-01-01, 54 ways, 51 caught at the first sweep's end: the days moved onto a spent stage's; the spent range; the arms' day counts; a sixth arm; the FULL arm emptied; the single-type control made DN1pB, made a type outside
//   the cut, or given both types; the sizes table; the arm or hour order; the shorter arms' days; the seed rule; NINE breaks of pairDropOf itself (the other arm's days crossed, the subtraction reversed, each arm compared against itself, ordered
//   instead of unordered pairs, an uncorrelatable pair kept, the sign count flipped, the median made a mean, a fixed group read); each bar (cutPairs moved to the LUCKIER day set's 13 and down to chance, cutDrop, keepPairs, nightDays, agrees,
//   disagrees, reaches, calm); every row's direction and the arm it reads; the drops measured against the cut instead of the clock arm; the night pairing's baseline; the freshness check; the subset check; the run's own sizes; the silencing
//   dropped, widened or applied in every arm; the FLAT or TONE arm given the clock's day; the claim's REFUTED branch; the claim with BY HOW MUCH, A IS NOT THE WHOLE or CUT AGREES LESS taken out; and the claim loosened.
//   ONE WAS A REAL GAP AND IT WAS THE MOST IMPORTANT ONE HERE: nothing had CUT AGREES LESS missing while BY HOW MUCH still held, so the claim could drop the count row unnoticed. A median of fifteen values can clear 0.15 on as few as eight
//   positive pairs, so a cut far worse on a few pairs and BETTER on the rest passes the size bar and fails the count -- which is the whole reason the count row sits beside the median. The fixture for it now reads REFUTED, not UNDECIDED, because
//   53.4's REFUTED branch turns on CUT AGREES LESS alone. That is harsh beside a median of 0.344, and it is the point: a median carried by outliers is the pooled-statistic failure this file has been bitten by three times.
//   ONE WAS A FAULT IN MY SWEEP DRIVER, NOT A MISS: a sixth arm made cutSize throw on a silencing table with no entry for it, the gate died with a stack trace, and the driver -- which only flagged an exit status outside 0 and 1 -- read zero FAIL
//   lines as "nothing went red". A crash is a catch but not a catch by name, and this series asks for the name, so section 1 now names the arm set before anything calls cutSize. The driver now flags a run with no PASS line at all.
//   ONE CHANGED NOTHING ANY FIXTURE COULD SEE and is recorded rather than papered over -- `score`'s restatement that A's type is one of FULL's and A's cut the smaller. It is the FOURTH of this shape in the file, after section 49's freshness row,
//   50's matched-size clause and 51's seed inequality. Section 1 already holds it against the module's table, the circuit's counts and the note, so with `silence` pinned no run can make it fail; it is kept for what it says and held by text.
// NOT MEASURED here: the recorded trials (they need his 166,700-cell graph, which is not in the tree), nor any living fly. Sections 46 to 52's code is held by their own gates and is not re-checked.
//
// Run: node tools/ship/flyClockRepeat-selfcheck.mjs      about 9 seconds
"use strict";
import fs from "node:fs";
import * as Y from "../../brain/flyClockRepeat.mjs";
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
const sign = (x) => (x === "gaba" || x === "glutamate" ? -1 : 1);       // brain/flyDaySong.mjs's signOf, by value: flyClock does not export one
const note = text("brain/FLY_DAY_DEMO_WIP.md"), sec = note.slice(note.indexOf("\n## 53. "), note.indexOf("\n### 53.5") > 0 ? note.indexOf("\n### 53.5") : undefined);

console.log("1. THE DOSES AND THE DAYS NO STAGE HAS RUN");
// FIRST, and before anything calls cutSize: the arms are exactly these five. A sixth arm makes cutSize throw on a silencing table that has no entry for it, and the gate then dies with a stack trace instead of a named row -- which the first sweep
// read as "nothing went red". A crash is a catch, but not a catch by name, and this series asks for the name.
ok("the arms are exactly the five registered ones, and every one of them has a silencing entry", String(Y.armsOf()) === "WHOLE,FULL,A,FLAT,TONE"
    && Y.armsOf().every((a) => Array.isArray(Y.REPEAT.silence[a]) && Number.isInteger(Y.REPEAT.sizes[a])) && Object.keys(Y.REPEAT.silence).length === 5 && Object.keys(Y.REPEAT.sizes).length === 5);
ok("the cuts are 12, 8 and 0 cells, by the circuit's own counts and by the note", Y.armsOf().map((a) => Y.cutSize(a)).join(",") === "0,12,8,0,0"
    && Y.armsOf().every((a) => Y.cutSize(a) === Y.REPEAT.sizes[a]) && sec.includes("the cuts take 12, 8 and 0 cells"));
ok("the single-type control is a PART of the full cut, not a different set of cells", Y.REPEAT.silence.FULL.includes(Y.REPEAT.silence.A[0]) && String(Y.REPEAT.silence.A) === "DN1pA"
    && String(Y.REPEAT.silence.FULL) === "DN1pA,DN1pB" && Y.cutSize("A") < Y.cutSize("FULL"));
ok("...and it is the LARGER of the two parts, which is the harder control", Y.cutSize("A") === 8 && C.CLOCK.counts.DN1pB === 4 && Y.cutSize("A") > C.CLOCK.counts.DN1pB && sec.includes("being the larger"));
ok("both silenced types inhibit, by the circuit's own transmitters", ["DN1pA", "DN1pB"].every((g) => sign(nt.get(g)) < 0), `DN1pA ${nt.get("DN1pA")}, DN1pB ${nt.get("DN1pB")}`);
ok("no arm but the two cuts silences anything, and WHOLE silences nothing", String(Y.cutArms()) === "FULL,A" && Y.REPEAT.silence.WHOLE.length === 0 && Y.REPEAT.silence.FLAT.length === 0 && Y.REPEAT.silence.TONE.length === 0);
ok("the days are the note's and every seed is past the 0 to 575 already spent", String(Y.REPEAT.days) === "24,25,26,27,28,29" && Y.REPEAT.spent.hi === 575
    && Y.planOf().every((x) => x.seed > 575) && Math.min(...Y.planOf().map((x) => x.seed)) === 576 && Math.max(...Y.planOf().map((x) => x.seed)) === 719 && sec.includes("**days 24 to 29, seeds 576 to 719**"));
{   const spent = new Set();
    for (const f of ["20c", "20d", "20e", "20f", "20g"]) for (const x of Object.values(JSON.parse(text(`brain/flyDay-stage${f}.run.json`)).arms).flat(2)) spent.add(x.seed);
    ok("...and all five recorded runs really spent 0 to 575, none of which is touched here", Math.min(...spent) === 0 && Math.max(...spent) === 575 && spent.size === 576 && Y.planOf().every((x) => !spent.has(x.seed)), `${spent.size} seeds spent across stages 20c to 20g`);
}

console.log("2. THE NEW MEASURE -- pairDropOf, which is what this round is");
{   const day = (f, s0 = 0) => Array.from({ length: 24 }, (_, h) => ({ h, seed: s0 + h, spikes: 9, finite: true, hz: { DN: f(h), EXR: f(h) } }));
    const six = (f) => [0, 1, 2, 3, 4, 5].map((i) => day((h) => f(i, h), 576 + i * 24));
    const tidy = six((i, h) => Math.sin(h / 3.8) + i * 0.01);                                        // six days that all look alike
    const messy = six((i, h) => Math.sin(h / 3.8) + ((h * 97 + i * 131) % 11) / 4);                  // six days that do not
    const self = Y.pairDropOf(tidy, tidy);
    ok("an arm against ITSELF gives fifteen zeros and no pair worse", self.pairs === 15 && self.worse === 0 && self.drops.every((x) => x === 0) && self.median === 0);
    const a = Y.pairDropOf(tidy, messy), b = Y.pairDropOf(messy, tidy);
    ok("swapping the two arms negates every one of the fifteen values, so the measure is a difference and nothing else", a.pairs === 15 && b.pairs === 15 && a.drops.every((x, i) => near(x, -b.drops[i])) && near(a.median, -b.median)
        && a.worse + b.worse === 15, `${a.worse} of 15 one way, ${b.worse} the other, medians ${a.median.toFixed(3)} and ${b.median.toFixed(3)}`);
    ok("...and the tidy arm is the more repeatable of the two on every pair, which is the direction the rows read", a.worse === 15 && a.median > 0);
    // "THE SAME TWO DAYS" IS THE WHOLE POINT, so crossing the day indices must change the answer.
    const crossed = Y.pairDropOf(tidy, [...messy.slice(3), ...messy.slice(0, 3)]);
    ok("crossing the other arm's days gives a DIFFERENT answer: the measure really is paired day-index to day-index", crossed.drops.some((x, i) => !near(x, a.drops[i])), `median ${crossed.median.toFixed(3)} against ${a.median.toFixed(3)}`);
    // corrOf is section 49's and returns null for a day that does not vary, so such a pair is DROPPED and `pairs` says so.
    const flatDay = six((i, h) => (i === 2 ? 3 : Math.sin(h / 3.8) + i * 0.01));
    const gap = Y.pairDropOf(flatDay, messy);
    ok("a pair either arm cannot correlate is DROPPED and the count says how many were weighed", gap.pairs === 10 && gap.drops.length === 10 && D.corrOf([3, 3, 3], [1, 2, 3]) === null, `${gap.pairs} of 15 pairs weighed once one day never varies`);
    ok("the fifteen pairs are every unordered pair of the six days, each once", a.pairs === (6 * 5) / 2);
    ok("it reads the group it is asked for, and DN by default", near(Y.pairDropOf(tidy, messy, "EXR").median, a.median) && Y.pairDropOf(tidy, messy, "DN").pairs === 15);
    ok("the measure is built on section 49's corrOf and 51's medianOf, imported rather than written again", Y.corrOf === D.corrOf && Y.medianOf === N.medianOf && Y.pairedOf === N.pairedOf
        && Y.agreementOf === D.agreementOf && !/Math\.sqrt|\breduce\(\(a, x\) => a \+ x, 0\) \/ \w+\.length \/\//.test(text("brain/flyClockRepeat.mjs").split("export function pairDropOf")[1].split("\n}")[0]));
}

console.log("3. 53.2's DECLARED PRACTICE, RECOMPUTED FROM THE RECORDED RUNS");
{   const f = JSON.parse(text("brain/flyDay-stage20f.run.json")), g = JSON.parse(text("brain/flyDay-stage20g.run.json"));
    const r = (run, arm) => Y.pairDropOf(run.arms.WHOLE, run.arms[arm]);
    const cf = r(f, "CUT"), cg = r(g, "FULL");
    ok("the full cut really read 11 of 15 on stage 20f and 13 of 15 on stage 20g, as 53.2 says", cf.worse === 11 && cg.worse === 13 && cf.pairs === 15 && cg.pairs === 15
        && sec.includes("stage 20f **11 of 15** pairs positive") && sec.includes("stage 20g **13 of 15**"), `20f ${cf.worse} of 15, 20g ${cg.worse} of 15`);
    ok("...with the medians 53.2 prints, to three places", near(Number(cf.median.toFixed(3)), 0.221) && near(Number(cg.median.toFixed(3)), 0.278)
        && sec.includes("median drop **0.221**") && sec.includes("median **0.278**"), `${cf.median.toFixed(3)} and ${cg.median.toFixed(3)}`);
    const ctl = [["20f OTHER", r(f, "OTHER")], ["20g A", r(g, "A")], ["20g B", r(g, "B")], ["20g DN1A", r(g, "DN1A")]];
    ok("EVERY control really sat at or below chance with a negative median, as 53.2 says -- which is what makes the effect the full twelve's", ctl.every(([, x]) => x.worse <= 7 && x.median < 0)
        && String(ctl.map(([, x]) => x.worse)) === "2,6,5,5", ctl.map(([k, x]) => `${k} ${x.worse} of 15, median ${x.median.toFixed(3)}`).join("; "));
    ok("THE BAR IS THE WEAKER OF THE TWO READINGS, NOT THE STRONGER, and the note says so in those words", Y.REPEAT.bars.cutPairs === 11 && cf.worse === Y.REPEAT.bars.cutPairs && cg.worse > Y.REPEAT.bars.cutPairs
        && /set at the WEAKER of the two observations, not the stronger/.test(sec) && sec.includes("exactly what 50.5's CUT UNSHAPES was"));
    ok("...and the size bar is under BOTH practice medians, so it is not fitted to either day set", Y.REPEAT.bars.cutDrop === 0.15 && Y.REPEAT.bars.cutDrop < cf.median && Y.REPEAT.bars.cutDrop < cg.median && sec.includes("at least **0.15**"));
    ok("the practice is declared as scoring nothing, and says which seeds it used", /The practice, which scores nothing/.test(sec) && sec.includes("seeds 288 to 575") && /weighs nothing/.test(sec));
}

console.log("4. THE NOTE'S OTHER CHOICES");
ok("the arms and their day counts are the note's, and the hour total is the CORRECTED one", JSON.stringify(Y.REPEAT.armDays) === '{"WHOLE":6,"FULL":6,"A":6,"FLAT":3,"TONE":1}'
    && Y.planOf().length === 528 && sec.includes("**Five arms, 528 hours, about 1 hour 50 minutes**") && /CORRECTED 2027-01-01/.test(sec) && !/Five arms, 672 hours/.test(sec));
ok("the forecasts are the note's, row by row, and the claim's", Object.entries(Y.REPEAT.forecast).every(([k, f]) => (k === "CLAIM" ? sec.includes(`Forecast **${f.toFixed(2)}**`) : sec.split("\n").some((l) => l.startsWith(`| **${k}**`) && l.trimEnd().endsWith(`| ${f.toFixed(2)} |`)))) && Object.keys(Y.REPEAT.forecast).length === 13);
ok("the bars are the note's, the two counted over pairs and the two over days", Y.REPEAT.bars.cutPairs === 11 && Y.REPEAT.bars.keepPairs === 9 && Y.REPEAT.bars.nightDays === 5 && Y.REPEAT.bars.cutDrop === 0.15
    && Y.REPEAT.bars.agrees === 0.40 && Y.REPEAT.bars.disagrees === 0.20 && Y.REPEAT.bars.reaches === 1.0 && Y.REPEAT.bars.calm === 2000000
    && ["**at least 11 of 15 day-pairs**", "**at most 9 of 15 pairs**", "**at least 5 of 6 days**", "at least **0.40**"].every((x) => sec.includes(x)));
ok("the note says what the measure owes, including that the fifteen are not fifteen independent trials", /each day appears in five pairs/.test(sec) && /no exact probability is claimed for it/i.test(sec)
    && /the hourly profile of 1,314 descending neurons/.test(sec) && /Nothing here says why/.test(sec));
ok("the note says which arms are left out and why", /DN1pB and DN1a are left out on purpose/.test(sec) && /stay that way/.test(sec));
ok("the day, the tone and the read-outs are sections 47 and 48's", O.OUT.tone === 4.0 && S.SHAPE.mv.lo === 7.25 && String(O.OUT.groups) === "DN,EXR,PC1" && Y.REPEAT.run === "brain/flyDay-stage20h.run.json" && Y.REPEAT.section === 53);
ok("no measured value of an earlier round's is a bar here", !/0\.243|0\.235|0\.508|0\.478|3\.11|2\.89|0\.545|0\.589|0\.637/.test(text("brain/flyClockRepeat.mjs").split("export function")[0].split("REPEAT = Object.freeze")[1]));

console.log("5. THE CURRENTS AND THE PLAN, on made-up wiring");
{   const types = Object.values(C.CLOCK.types).flat();
    const cells = types.flatMap((t, k) => Array.from({ length: C.CLOCK.counts[t] }, (_, j) => [10000 + k * 20 + j, t, "L", nt.get(t)]));
    const ids = cells.map((c) => c[0]), net = L.randomNet(ids.length, 4000, { seed: 3, maxCount: 9 }); net.ids = ids;
    const g = C.groupsOf({ cells }, ids), clock = new Set(g.CLOCK), wave = C.waveOf();
    const cur = Object.fromEntries(Y.armsOf().map((a) => [a, Y.currentsOf(wave, a, 7, g, net.n, 600)]));
    const off = (a) => Array.from(cur[a].silenced).reduce((x, y) => x + y, 0);
    ok("each arm switches off exactly its registered cells and no others", Y.armsOf().every((a) => off(a) === Y.REPEAT.sizes[a])
        && g.DN1pA.every((i) => cur.A.silenced[i] === 1 && cur.FULL.silenced[i] === 1 && cur.WHOLE.silenced[i] === 0)
        && g.DN1pB.every((i) => cur.FULL.silenced[i] === 1 && cur.A.silenced[i] === 0));
    ok("...so A's silenced cells are a strict SUBSET of FULL's", Array.from({ length: net.n }, (_, i) => i).every((i) => !cur.A.silenced[i] || cur.FULL.silenced[i]) && off("A") < off("FULL"));
    ok("the three clock-driven arms carry the same currents at the same seed: only what is switched off differs", ["FULL", "A"].every((a) => cur[a].iExt.every((v, i) => v === cur.WHOLE.iExt[i])));
    const nonClock = Array.from({ length: net.n }, (_, i) => i).filter((i) => !clock.has(i));
    ok("every cell that is not a clock cell carries the tone in every arm", Y.armsOf().every((a) => nonClock.every((i) => cur[a].iExt[i] === O.OUT.tone)));
    // iExt is a Float32Array, so the midpoint is compared against the FLOAT32 of the sum; against the float64 it fails on rounding alone, as section 51's gate first did.
    ok("the FLAT arm holds the clock at the band's midpoint and the TONE arm gives it no drive at all",
        Object.keys(C.CLOCK.types).every((name) => g[name].every((i) => cur.FLAT.iExt[i] === Math.fround(S.SHAPE.mid + S.jitterOf(600, i)))) && cur.TONE.iExt.every((x) => x === O.OUT.tone) && g.M.some((i) => cur.WHOLE.iExt[i] !== cur.FLAT.iExt[i]));
    ok("an arm that is not one of the five is refused", (() => { try { Y.currentsOf(wave, "HALF", 7, g, net.n, 600); return false; } catch { return true; } })());
    const plan = Y.planOf();
    ok("528 hours: 6, 6, 6, 3 and 1 days of twenty-four, in the run's order", plan.length === 528 && Y.armsOf().every((a) => plan.filter((x) => x.arm === a).length === Y.REPEAT.armDays[a] * 24)
        && plan.every((x, i) => x.h === i % 24) && String([...new Set(plan.map((x) => x.arm))]) === "WHOLE,FULL,A,FLAT,TONE");
    ok("...the three clock arms carry THE SAME six days, which is what makes the fifteen pairs pairable at all", ["WHOLE", "FULL", "A"].every((a) => String([...new Set(plan.filter((x) => x.arm === a).map((x) => x.day))]) === "24,25,26,27,28,29"));
    ok("...the shorter arms take the first of the registered days, and each hour sits at its registered seed", String([...new Set(plan.filter((x) => x.arm === "FLAT").map((x) => x.day))]) === "24,25,26"
        && String([...new Set(plan.filter((x) => x.arm === "TONE").map((x) => x.day))]) === "24" && plan.every((x) => x.seed === Y.seedOf(x.day, x.h)) && new Set(plan.map((x) => `${x.arm}/${x.seed}`)).size === 528);
    const read = Y.readOutOf({ cells: { DN: g.M.map((i) => ({ bodyId: ids[i] })), EXR: g.E.map((i) => ({ bodyId: ids[i] })), PC1: g.LPN.map((i) => ({ bodyId: ids[i] })) } }, ids);
    const k = taste.scale.k, t1 = Y.repeatTrial(net, g, read, { wave, arm: "WHOLE", h: 7, m: 1 / k }, 600);
    const p = T.paramsOf(1 / k), st = L.makeState(net.n, T.TASTE.model.slots, p); st.spikes = { push() {} };
    L.stepCpuActive(net, L.inputsOf(net.n, { iExt: cur.WHOLE.iExt, silenced: cur.WHOLE.silenced }, p), st, C.CLOCK.steps, { seed: 600, p });
    let spikes = 0; for (let i = 0; i < net.n; i++) spikes += st.counts[i];
    ok("a trial is the library's own run with those currents, to the spike, and its Hz is over one second", t1.spikes === spikes && t1.hz.DN > 0
        && near(t1.hz.DN, mean(read.DN.map((i) => st.counts[i])) / (C.CLOCK.steps * L.LIF_PARAMS.dt_ms / 1000)), `${t1.spikes} spikes, ${t1.hz.DN.toFixed(1)} Hz a cell`);
    const runner = text("tools/flyClockRepeatRun.mjs");
    ok("the runner's smoke path cannot write the registered run", runner.split("writeFileSync").length === 2 && runner.includes('const where = smoke ? arg("--out", "/tmp/smoke-stage20h.json") : RUN;'));
    ok("the reader's claim banner is THIS section's claim sentence, not an earlier one's mangled by a rename", runner.includes("SILENCING THE DN1p CELLS MAKES THE DAY LESS REPEATABLE, AND ITS LARGER PART ALONE DOES NOT: ${s.claim}")
        && sec.includes("**The claim. SILENCING THE DN1p CELLS MAKES THE DAY LESS REPEATABLE, AND ITS LARGER PART ALONE DOES NOT: SUPPORTED**") && !/CARV|NIGHTD|REPEATD|TYPES/.test(runner));
    ok("...and the reader prints the fifteen drops themselves, not only their count", runner.includes("pairDropOf(run.arms.WHOLE, run.arms[a])") && runner.includes("d.drops.map") && /PAIRED BY DAY-PAIR/.test(runner));
}

console.log("6. THE ROWS, on a made-up run");
const dayOf = (f, spikes = 400, seed0 = 576) => Array.from({ length: 24 }, (_, h) => ({ h, seed: seed0 + h, spikes, fired: 9, finite: true, hz: { DN: f(h), EXR: f(h), PC1: f(h), CLOCK: 22 } }));
const armOf = (count, make, spikes = 400) => Array.from({ length: count }, (_, i) => dayOf(make(i), spikes, Y.REPEAT.days[i] * 24));
const noise = (salt) => { let z = (salt * 977 + 13) * 2654435761 >>> 0; return () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; }; };   // WELL SPREAD salts: adjacent seeds of this generator make streams that correlate
const wobble = (salt) => { const r = noise(salt), l = Array.from({ length: 24 }, () => 2.5 + r() * 1.4); return (h) => l[h]; };
const clockDay = (i) => { const r = noise(i + 40); const l = Array.from({ length: 24 }, (_, h) => (h >= 6 && h <= 11 ? 6 : h >= 12 && h <= 17 ? 4.5 : h < 6 ? 2.2 : 0.6) + r() * 0.3); return (h) => l[h]; };
// A LESS REPEATABLE DAY: the clock's day, lifted evenly, plus noise of its own that differs day to day -- which is what lowers the correlation between two of its days.
// THE NOISE IS ZERO-MEAN ON PURPOSE. My first fixture used r() * amp, whose mean is amp/2, so every "rough" arm also lifted the night by half the amplitude and a fixture meant to miss NIGHT AGAIN could not.
const rough = (i, night, amp = 3.0) => { const f = clockDay(i), r = noise(i + 300), l = Array.from({ length: 24 }, () => (r() - 0.5) * amp); return (h) => f(h) + night + l[h]; };
// AND THE LIFT IS EVEN ACROSS THE WHOLE DAY, for the same reason section 51's gate needed it to be: a NIGHT-ONLY lift flattens the day's profile, so the clock arm's own hour-to-hour noise weighs more against a smaller shape and the correlation
// between two days falls however tidy the arm is. An even lift leaves every correlation exactly as the clock arm's, which is what "raises the night and is just as repeatable" has to mean.
const lift = (i, night) => { const f = clockDay(i); return (h) => f(h) + night; };
const made = (o = {}) => ({ section: 53, graph: C.CLOCK.graph, tone: 4.0, cells: { ...C.CLOCK.counts }, readout: { ...readFile.counts }, days: [...Y.REPEAT.days], armDays: { ...Y.REPEAT.armDays },
    silence: JSON.parse(JSON.stringify(Y.REPEAT.silence)), cutSizes: { ...Y.REPEAT.sizes },
    band: { lo: 7.25, hi: 9.75, mid: 8.5, jitter: 0.4, salt: 777 }, phases: { ...S.SHAPE.peak }, flat: [...S.SHAPE.flat], osc: { params: { ...C.OSC } },
    arms: { WHOLE: armOf(6, clockDay), FULL: armOf(6, (i) => rough(i, 3.0, 5.0)), A: armOf(6, (i) => lift(i, 0.5)), FLAT: armOf(3, wobble), TONE: armOf(1, () => () => 0, 0) }, ...o });
{   const s = Y.score(made());
    ok("a run where the full cut is rough and its larger part is not is SUPPORTED, every row coming", s.whole && s.claim === "SUPPORTED" && Object.keys(Y.REPEAT.forecast).filter((k) => k !== "CLAIM").every((k) => s.rows[k].held === true),
        Object.entries(s.rows).filter(([, r]) => r.held !== true).map(([k]) => k).join(" ") || "all eleven weighed rows came");
    ok("the Brier score is the mean of the weighed rows' and the claim's squares", near(Y.brierOf(s), mean([...Object.values(s.rows).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2), (Y.REPEAT.forecast.CLAIM - 1) ** 2])));
    // THE REFUTED BRANCH: the cut raises the night exactly as every earlier round found, and is JUST AS REPEATABLE. That is the result that would make two rounds of unweighed arithmetic wrong, and the claim names it.
    const tidyCut = made(); tidyCut.arms.FULL = armOf(6, (i) => lift(i, 3.0)); const tv = Y.score(tidyCut);   // an EVEN lift: the night rises by 3.0 and every correlation is the clock arm's own
    ok("a cut that raises the night and stays just as repeatable is REFUTED, which is the claim's own branch", tv.rows["NIGHT AGAIN"].held === true && tv.rows["CUT AGREES LESS"].held === false && tv.claim === "REFUTED", tv.rows["CUT AGREES LESS"].said);
    const someCut = made(); someCut.arms.FULL = armOf(6, (i) => rough(i, 3.0, 0.5)); const sv = Y.score(someCut);
    ok("a cut that loses on enough pairs but by too little misses BY HOW MUCH alone, and nothing is SUPPORTED", sv.rows["CUT AGREES LESS"].held === true && sv.rows["BY HOW MUCH"].held === false && sv.claim === "UNDECIDED", sv.rows["BY HOW MUCH"].said);
    // A IS NOT THE WHOLE is the claim's second clause, and it must be readable on its own: if the eight lose as much as the twelve, the effect is SILENCING's, not the twelve's.
    const aRough = made(); aRough.arms.A = made().arms.FULL; const av = Y.score(aRough);
    ok("if DN1pA's eight lose as much as the full twelve, A IS NOT THE WHOLE misses and the round is UNDECIDED, not SUPPORTED", av.rows["A IS NOT THE WHOLE"].held === false && av.rows["CUT AGREES LESS"].held === true && av.claim === "UNDECIDED", av.rows["A IS NOT THE WHOLE"].said);
    const aRougher = made(); aRougher.arms.A = armOf(6, (i) => rough(i, 1.2, 5.0)); const arv = Y.score(aRougher);
    ok("...and an A rougher still misses A KEEPS as well, with both rows reading it", arv.rows["A KEEPS"].held === false && arv.rows["A IS NOT THE WHOLE"].held === false && arv.claim === "UNDECIDED", arv.rows["A KEEPS"].said);
    // THE SWEEP FOUND THIS ONE MISSING, AND IT IS THE MOST IMPORTANT FIXTURE HERE: nothing had CUT AGREES LESS missing while BY HOW MUCH still held, so the claim could drop the count row unnoticed. A median of fifteen values can clear 0.15 on as
    // few as eight positive pairs, so a cut that is far worse on some pairs and BETTER on others passes the size bar and fails the count -- which is the whole reason the count row exists beside the median.
    const lumpy = made();
    lumpy.arms.FULL = [0, 1, 2, 3].map((i) => dayOf(clockDay(i), 400, Y.REPEAT.days[i] * 24))                    // four days MORE repeatable than the clock arm's own: these pairs read negative
        .concat([4, 5].map((i) => dayOf(rough(i, 3.0, 9.0), 400, Y.REPEAT.days[i] * 24)));                        // two very rough days: their pairs read large and positive
    const lv = Y.score(lumpy);
    // AND THE VERDICT IS REFUTED, NOT UNDECIDED, WHICH IS THE REGISTRATION WORKING AS WRITTEN. 53.4's REFUTED branch turns on CUT AGREES LESS alone, so a cut whose drop is large on a few pairs and negative on the rest is refused outright. That
    // reads harsh beside a median of 0.344 -- and it is the point: a median carried by outliers is the pooled-statistic failure this file has been bitten by three times, and the count row is what the round registered to decide instead of it.
    ok("a cut whose median clears the size bar on TOO FEW pairs misses CUT AGREES LESS and is REFUTED -- which is why the count row, not the median, decides the claim",
        lv.rows["BY HOW MUCH"].held === true && lv.rows["CUT AGREES LESS"].held === false && lv.claim === "REFUTED", `${lv.rows["CUT AGREES LESS"].said}; ${lv.rows["BY HOW MUCH"].said}`);
    const level = made(); level.arms.FULL = made().arms.FULL.map((d, i) => made().arms.WHOLE[(i + 3) % 6].map((x, h) => ({ ...x, seed: Y.REPEAT.days[i] * 24 + h })));
    ok("a cut whose pooled agreement is NOT below the clock arm's misses CUT'S LEVEL IS LOWER", Y.score(level).rows["CUT'S LEVEL IS LOWER"].held === false, Y.score(level).rows["CUT'S LEVEL IS LOWER"].said);
    const quietNight = made(); quietNight.arms.FULL = armOf(6, (i) => rough(i, 0, 5.0));   // rough, with ZERO-MEAN noise, so the night is not lifted at all
    ok("a cut that is rough but does NOT raise the night misses NIGHT AGAIN while the repeatability rows still come", Y.score(quietNight).rows["NIGHT AGAIN"].held === false && Y.score(quietNight).rows["CUT AGREES LESS"].held === true, Y.score(quietNight).rows["NIGHT AGAIN"].said);
    const noDay = made(); noDay.arms.WHOLE = armOf(6, (i) => wobble(i + 17));
    ok("a clock arm whose days do not agree misses DAY AGAIN", Y.score(noDay).rows["DAY AGAIN"].held === false && Y.score(noDay).claim !== "SUPPORTED");
    const shapedFlat = made(); shapedFlat.arms.FLAT = armOf(3, clockDay); ok("a flat control whose days agree misses FLAT UNSHAPED", Y.score(shapedFlat).rows["FLAT UNSHAPED"].held === false);
    const loudTone = made(); loudTone.arms.TONE[0][9].spikes = 2; ok("one spike in the tone-only day misses SILENT TONE", Y.score(loudTone).rows["SILENT TONE"].held === false && Y.score(loudTone).claim === "UNDECIDED");
    const dead = made(); dead.arms.WHOLE[1] = dead.arms.WHOLE[1].map((x) => ({ ...x, hz: { ...x.hz, DN: 0 } })); ok("a day in which the descending cells never fire misses REACHES", Y.score(dead).rows.REACHES.held === false);
    const thin = made(); thin.arms.WHOLE = armOf(6, (i) => { const f = clockDay(i); return (h) => f(h) * 0.12; });
    ok("a clock arm that fires in every hour but under 1.0 Hz a cell misses REACHES", Y.score(thin).rows.REACHES.held === false && Y.score(thin).rows.REACHES.said.includes("144 of 144"), Y.score(thin).rows.REACHES.said);
    const hot = made(); hot.arms.A[2][6].spikes = 2000001; ok("one hour over two million spikes, in any arm, misses CALM", Y.score(hot).rows.CALM.held === false, Y.score(hot).rows.CALM.said);
    const spentSeeds = made(); spentSeeds.arms.TONE[0][3].seed = 300;
    ok("one seed of an earlier stage's refuses the whole run, and is the first thing it is told", !Y.score(spentSeeds).whole && Y.score(spentSeeds).why.startsWith("a seed is one of stage 20c's, 20d's, 20e's, 20f's or 20g's"));
    const badSizes = made({ cutSizes: { ...Y.REPEAT.sizes, A: 5 } });
    ok("a run whose own record of the doses disagrees with the module weighs nothing, and the doses are named first", !Y.score(badSizes).whole && Y.score(badSizes).why.includes("12, 8 and 0"), Y.score(badSizes).why);
    // ONE CLAUSE CHANGED NOTHING ANY FIXTURE COULD SEE, and it is the FOURTH of this shape in the file -- after section 49's freshness row, 50's matched-size clause and 51's seed inequality. `score`'s dose term restates that A's type is one of
    // FULL's and that A's cut is the smaller; section 1 already holds both against the module's own table, the circuit's counts and the note, so with `silence` pinned no run can make it fail. It is kept because it says what "a part, not a
    // different set of cells" MEANS and would bite if the table were ever widened, and it is held here by text rather than counted as a guard. What does bite is the run's OWN record of the doses, and the sweep turns that red.
    ok("the module's subset relation is in the verdict, belt and braces over the note check", /cutSize\("A"\) < cutSize\("FULL"\) && REPEAT\.silence\.FULL\.includes\(REPEAT\.silence\.A\[0\]\)/.test(text("brain/flyClockRepeat.mjs")));
    ok("a count, tone, band, phase, day list, silencing, graph, oscillator or section that is not the registered one weighs nothing",
        [{ cells: { ...C.CLOCK.counts, DN1pB: 5 } }, { readout: { ...readFile.counts, PC1: 0 } }, { tone: 3.5 }, { days: [24, 25, 26, 27, 28, 30] }, { silence: { ...Y.REPEAT.silence, A: ["LNd_c"] } },
         { band: { lo: 7.25, hi: 9.75, mid: 8.5, jitter: 0.4, salt: 776 } }, { phases: { ...S.SHAPE.peak, E: 9 } }, { flat: ["LPN"] }, { graph: "0".repeat(64) }, { section: 52 }, { osc: { params: { ...C.OSC, KI: 2 } } }]
        .every((o) => { const x = Y.score(made(o)); return !x.whole && Object.values(x.rows).every((r) => r.held === null); }));
}
console.log(`\n${fails === 0 ? "all checks pass" : fails + " FAILED"} -- ${n} checks`);
process.exit(fails === 0 ? 0 : 1);
