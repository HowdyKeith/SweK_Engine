// WebGLEngine/tools/ship/flyClockNight-selfcheck.mjs -- STAGE 20f (brain/FLY_DAY_DEMO_WIP.md section 51): DO THE DN1p CELLS HOLD THE NIGHT QUIET? Holds brain/flyClockNight.mjs.
// THE MEASURE IS THE POINT OF THE ROUND AND SO IT IS THE POINT OF THIS GATE. Three rounds were broken by a statistic read across days: 47.5's peak count and 48.5's busiest-hour-over-quietest-hour both passed on a flat control, and 50.5's CUT UNSHAPES
// asked for a POOLED window ratio under 2.0 and got 2.30 on days where the clock arm itself read 3.89 instead of the 7.91 the bar was set from. So this stage pairs each arm's day against THE CLOCK ARM'S OWN DAY, at the same seeds, subtracts, and counts
// the sign. The gate therefore holds two things nothing before it held: that the pairing is BY DAY and by position, not pooled and not crossed; and that the measures are DIFFERENCES, so a near-empty night cannot blow a denominator up.
// The days are new again: stages 20c, 20d and 20e spent seeds 0 to 287 between them, this stage's 528 hours are 288 to 431, and the gate reads all THREE recorded runs to confirm it.
// Broken on copies, 2027-01-01, 40 ways, 39 caught: the days moved onto a spent stage's; the spent range; the freshness check; the arms' day counts; the arm or hour order; the seed rule; the shorter arms' days; the cut's groups; the matched arm's groups,
//   its size, or its being silenced alongside the cut; the silencing dropped, widened, or applied in every arm; the FLAT or TONE arm given the clock's day; the pairing crossed (an arm against itself), shifted by a day, or reversed; the night rise's sign;
//   the depth loss's sign; depth read as a ratio instead of a difference; the median on an even count; each bar (nightDays, nightSize, matchedDays, depthDays, liftDays, agrees, disagrees, reaches, calm); MATCHED IS SMALLER's direction; the run's own cut
//   sizes unchecked; the claim's REFUTED branch; the claim with the matched rows taken out; and the claim loosened.
//   ONE CHANGED NOTHING ANY FIXTURE COULD SEE, and it is the THIRD of its kind in this series, so it is worth naming as a pattern rather than a surprise: the inequality `every seed > spent.hi`. With the day list pinned to 12 to 17 and every hour's seed
//   pinned to day * 24 + h, the lowest seed a conforming run can carry IS 288, so the inequality restates the day list instead of guarding anything beyond it -- exactly as section 49's freshness row and section 50's matched-size clause do. All three are
//   kept (they say what the round means, and they would bite if the day list were ever widened) and all three are held by text rather than counted as guards. What DOES bite is the min/max pin and the per-hour seed pin, and the sweep turns both red.
// NOT MEASURED here: the recorded trials (they need his 166,700-cell graph, which is not in the tree), nor any living fly. Sections 46 to 50's code is held by their own gates and is not re-checked.
//
// Run: node tools/ship/flyClockNight-selfcheck.mjs      about 7 seconds
"use strict";
import fs from "node:fs";
import * as N from "../../brain/flyClockNight.mjs";
import * as V from "../../brain/flyClockCarve.mjs";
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

console.log("1. THE NOTE'S CHOICES AND THE DAYS NO STAGE HAS RUN");
const note = text("brain/FLY_DAY_DEMO_WIP.md"), sec = note.slice(note.indexOf("\n## 51. "), note.indexOf("\n### 51.5") > 0 ? note.indexOf("\n### 51.5") : undefined);
ok("the days are the note's and every seed is past the 0 to 287 already spent", String(N.NIGHT.days) === "12,13,14,15,16,17" && N.NIGHT.spent.hi === 287
    && N.planOf().every((x) => x.seed > 287) && Math.min(...N.planOf().map((x) => x.seed)) === 288 && Math.max(...N.planOf().map((x) => x.seed)) === 431 && sec.includes("**days 12 to 17, seeds 288 to 431**"));
{   const spent = new Set();
    for (const f of ["brain/flyDay-stage20c.run.json", "brain/flyDay-stage20d.run.json", "brain/flyDay-stage20e.run.json"]) for (const x of Object.values(JSON.parse(text(f)).arms).flat(2)) spent.add(x.seed);
    ok("...and all three recorded runs really spent 0 to 287, none of which is touched here", Math.min(...spent) === 0 && Math.max(...spent) === 287 && spent.size === 288 && N.planOf().every((x) => !spent.has(x.seed)), `${spent.size} seeds spent across stages 20c, 20d and 20e`);
}
ok("the two cuts are twelve cells each and they are section 50's same two sets", N.cutSize("CUT") === 12 && N.cutSize("OTHER") === 12 && JSON.stringify(N.NIGHT.silence) === JSON.stringify({ ...V.CARVE.silence })
    && String(N.NIGHT.silence.CUT) === "DN1pA,DN1pB" && String(N.NIGHT.silence.OTHER) === "s-LNv,LNd_b");
ok("...the cut's cells inhibit and the matched arm's do not, by the circuit's own transmitters", (() => {
    const nt = new Map(); for (const [, type, , t] of JSON.parse(text("vendor/male-cns/clock-circuit.json")).cells) nt.set(type, t);
    const sign = (x) => (x === "gaba" || x === "glutamate" ? -1 : 1);       // brain/flyDaySong.mjs's signOf, by value: flyClock does not export one
    return N.NIGHT.silence.CUT.every((g) => sign(nt.get(g)) < 0) && N.NIGHT.silence.OTHER.every((g) => sign(nt.get(g)) > 0);
})(), `${N.NIGHT.silence.CUT.join(", ")} against ${N.NIGHT.silence.OTHER.join(", ")}`);
ok("the arms, their day counts and six days for the three clock arms are the note's", JSON.stringify(N.NIGHT.armDays) === '{"WHOLE":6,"CUT":6,"OTHER":6,"FLAT":3,"TONE":1}' && sec.includes("**Five arms, 528 hours, about 110 minutes**"));
ok("the forecasts are the note's, row by row, and the claim's", Object.entries(N.NIGHT.forecast).every(([k, f]) => (k === "CLAIM" ? sec.includes(`Forecast **${f.toFixed(2)}**`) : sec.split("\n").some((l) => l.startsWith(`| **${k}**`) && l.trimEnd().endsWith(`| ${f.toFixed(2)} |`)))) && Object.keys(N.NIGHT.forecast).length === 13);
ok("the bars are the note's, including the two that count days and the one that measures size", N.NIGHT.bars.nightDays === 5 && N.NIGHT.bars.nightSize === 0.50 && N.NIGHT.bars.matchedDays === 4 && N.NIGHT.bars.depthDays === 4 && N.NIGHT.bars.liftDays === 5
    && N.NIGHT.bars.agrees === 0.40 && N.NIGHT.bars.disagrees === 0.20 && N.NIGHT.bars.reaches === 1.0 && N.NIGHT.bars.calm === 2000000
    && ["**at least 5 of 6 days**", "at least **0.50 Hz a cell**", "**at most 4 of 6 days**", "at least **0.40**", "median over 1.0 Hz a cell", "over 2,000,000 spikes"].every((x) => sec.includes(x)));
ok("the note says in so many words what a sign on six days is worth", /one in sixty-four by chance, five of six about one in nine/i.test(sec) && /not a result a single round should be believed on/i.test(sec));
ok("the day, the tone, the windows and the read-outs are sections 47 to 49's, imported rather than written again", O.OUT.tone === 4.0 && S.SHAPE.mv.lo === 7.25 && String(O.OUT.groups) === "DN,EXR,PC1"
    && N.agreementOf === D.agreementOf && N.windowsOf === D.windowsOf && N.NIGHT.run === "brain/flyDay-stage20f.run.json");

console.log("2. THE PAIRED MEASURES -- DIFFERENCES, BY DAY, AGAINST THE CLOCK ARM");
const dayOf = (f, spikes = 400, seed0 = 288) => Array.from({ length: 24 }, (_, h) => ({ h, seed: seed0 + h, spikes, fired: 9, finite: true, hz: { DN: f(h), EXR: f(h), PC1: f(h), CLOCK: 22 } }));
{   const quiet = dayOf((h) => (h >= 18 ? 0.5 : 4.0)), loud = dayOf((h) => (h >= 18 ? 3.5 : 4.2));
    ok("the night rise is the other day's night window minus the base day's, in Hz a cell", near(N.nightRise(quiet, loud), 3.0) && near(N.nightRise(loud, quiet), -3.0), `${N.nightRise(quiet, loud).toFixed(2)} one way, ${N.nightRise(loud, quiet).toFixed(2)} the other`);
    ok("the depth loss is the base day's busiest-minus-quietest span minus the other's", near(N.depthOf(quiet), 3.5) && near(N.depthOf(loud), 0.7) && near(N.depthLoss(quiet, loud), 2.8));
    const empty = dayOf((h) => (h >= 18 ? 0 : 4.0));
    ok("A DAY WITH A SILENT NIGHT GIVES A FINITE DEPTH, where section 49's ratio would give infinity", Number.isFinite(N.depthOf(empty)) && near(N.depthOf(empty), 4.0) && !Number.isFinite(D.windowsOf([empty]).ratio),
        `depth ${N.depthOf(empty).toFixed(2)}, pooled ratio ${D.windowsOf([empty]).ratio}`);
    ok("the module takes no ratio of windows anywhere, and says so", !/busiest[^\n]*\/[^\n]*quietest|w\.ratio/.test(text("brain/flyClockNight.mjs")) && /never a ratio/i.test(text("brain/flyClockNight.mjs")));
    ok("the median is the middle of an odd count and the mean of the two middles of an even one", N.medianOf([3, 1, 2]) === 2 && N.medianOf([1, 2, 3, 4]) === 2.5 && N.medianOf([]) === null && N.medianOf([7]) === 7);
    const arms = { WHOLE: [quiet, quiet, loud], CUT: [loud, loud, quiet] };
    const p = N.pairedOf(arms, "CUT");
    ok("pairedOf pairs day i against day i of the clock arm, never pooled and never crossed", p.days === 3 && p.rises.map((x) => x.toFixed(2)).join(",") === "3.00,3.00,-3.00" && p.rose === 2 && near(p.medianRise, 3.0));
    ok("...and the clock arm against itself is all noughts, which is the crossing check's own control", (() => { const q = N.pairedOf({ WHOLE: arms.WHOLE, X: arms.WHOLE }, "X"); return q.rises.every((x) => x === 0) && q.rose === 0 && q.losses.every((x) => x === 0); })());
}

console.log("3. THE CURRENTS, ARM BY ARM, on made-up wiring");
{   const types = Object.values(C.CLOCK.types).flat();
    const cells = types.flatMap((t, k) => Array.from({ length: C.CLOCK.counts[t] }, (_, j) => [10000 + k * 20 + j, t, "L", t.startsWith("DN1") ? "glutamate" : "acetylcholine"]));
    const ids = cells.map((c) => c[0]), net = L.randomNet(ids.length, 4000, { seed: 3, maxCount: 9 }); net.ids = ids;
    const g = C.groupsOf({ cells }, ids), clock = new Set(g.CLOCK), wave = C.waveOf();
    const cur = Object.fromEntries(N.armsOf().map((a) => [a, N.currentsOf(wave, a, 7, g, net.n, 300)]));
    const off = (a) => Array.from(cur[a].silenced).reduce((x, y) => x + y, 0);
    ok("the cut silences the DN1p cells and only those; the matched arm the s-LNv and LNd_b and only those", off("CUT") === 12 && off("OTHER") === 12
        && [...g.DN1pA, ...g.DN1pB].every((i) => cur.CUT.silenced[i] === 1 && cur.OTHER.silenced[i] === 0)
        && [...g["s-LNv"], ...g.LNd_b].every((i) => cur.OTHER.silenced[i] === 1 && cur.CUT.silenced[i] === 0));
    ok("no other arm silences a single cell", off("WHOLE") === 0 && off("FLAT") === 0 && off("TONE") === 0);
    ok("the three clock-driven arms carry the same currents at the same seed: only what is switched off differs", cur.CUT.iExt.every((v, i) => v === cur.WHOLE.iExt[i]) && cur.OTHER.iExt.every((v, i) => v === cur.WHOLE.iExt[i]));
    const nonClock = Array.from({ length: net.n }, (_, i) => i).filter((i) => !clock.has(i));
    ok("every cell that is not a clock cell carries the tone in every arm", N.armsOf().every((a) => nonClock.every((i) => cur[a].iExt[i] === O.OUT.tone)));
    ok("the FLAT arm holds the clock at the band's midpoint and the TONE arm gives it no drive at all",
        // iExt is a Float32Array, so the midpoint must be compared against the FLOAT32 of the sum; against the float64 the check fails on rounding alone, which is how it first went red here.
        Object.keys(C.CLOCK.types).every((name) => g[name].every((i) => cur.FLAT.iExt[i] === Math.fround(S.SHAPE.mid + S.jitterOf(300, i)))) && cur.TONE.iExt.every((x) => x === O.OUT.tone) && g.M.some((i) => cur.WHOLE.iExt[i] !== cur.FLAT.iExt[i]));
    ok("an arm that is not one of the five is refused", (() => { try { N.currentsOf(wave, "HALF", 7, g, net.n, 300); return false; } catch { return true; } })());
    const read = N.readOutOf({ cells: { DN: g.M.map((i) => ({ bodyId: ids[i] })), EXR: g.E.map((i) => ({ bodyId: ids[i] })), PC1: g.LPN.map((i) => ({ bodyId: ids[i] })) } }, ids);
    const k = taste.scale.k, t1 = N.nightTrial(net, g, read, { wave, arm: "WHOLE", h: 7, m: 1 / k }, 300);
    const p = T.paramsOf(1 / k), st = L.makeState(net.n, T.TASTE.model.slots, p); st.spikes = { push() {} };
    L.stepCpuActive(net, L.inputsOf(net.n, { iExt: cur.WHOLE.iExt, silenced: cur.WHOLE.silenced }, p), st, C.CLOCK.steps, { seed: 300, p });
    let spikes = 0; for (let i = 0; i < net.n; i++) spikes += st.counts[i];
    ok("a trial is the library's own run with those currents, to the spike, and its Hz is over one second", t1.spikes === spikes && t1.hz.DN > 0
        && near(t1.hz.DN, mean(read.DN.map((i) => st.counts[i])) / (C.CLOCK.steps * L.LIF_PARAMS.dt_ms / 1000)), `${t1.spikes} spikes, ${t1.hz.DN.toFixed(1)} Hz a cell`);
}

console.log("4. THE PLAN");
{   const plan = N.planOf();
    ok("528 hours: 6, 6, 6, 3 and 1 days of twenty-four, in the run's order", plan.length === 528 && N.armsOf().every((a) => plan.filter((x) => x.arm === a).length === N.NIGHT.armDays[a] * 24)
        && plan.every((x, i) => x.h === i % 24) && String([...new Set(plan.map((x) => x.arm))]) === "WHOLE,CUT,OTHER,FLAT,TONE");
    ok("...the three clock arms carry THE SAME six days, which is what makes them pairable", ["WHOLE", "CUT", "OTHER"].every((a) => String([...new Set(plan.filter((x) => x.arm === a).map((x) => x.day))]) === "12,13,14,15,16,17"));
    ok("...the shorter arms take the first of the registered days", String([...new Set(plan.filter((x) => x.arm === "FLAT").map((x) => x.day))]) === "12,13,14" && String([...new Set(plan.filter((x) => x.arm === "TONE").map((x) => x.day))]) === "12");
    ok("...each hour at its registered seed", plan.every((x) => x.seed === N.seedOf(x.day, x.h)) && new Set(plan.map((x) => `${x.arm}/${x.seed}`)).size === 528);
    const runner = text("tools/flyClockNightRun.mjs");
    ok("the runner's smoke path cannot write the registered run", runner.split("writeFileSync").length === 2 && runner.includes('const where = smoke ? arg("--out", "/tmp/smoke-stage20f.json") : RUN;'));
    // The reader prints the claim sentence, and THIS ROUND IT PRINTED SECTION 50's, mangled: the runner was started from section 50's by a rename that turned CARVED into NIGHTD. No row or verdict was touched -- the claim string is the module's -- but the line a
    // person reads named the wrong claim, and nothing here checked it. Now it does, against the note's own words.
    ok("the reader's claim banner is the note's claim sentence, not an earlier section's", runner.includes("THE DN1p CELLS HOLD THE NIGHT QUIET: ${s.claim}") && sec.includes("**The claim. THE DN1p CELLS HOLD THE NIGHT QUIET: SUPPORTED**")
        && !/CARV|NIGHTD/.test(runner), "the note's claim sentence appears verbatim in the reader");
}

console.log("5. THE ROWS, on a made-up run");
const armOf = (count, make, spikes = 400) => Array.from({ length: count }, (_, i) => dayOf(make(i), spikes, N.NIGHT.days[i] * 24));
const noise = (salt) => { let z = (salt * 977 + 13) * 2654435761 >>> 0; return () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; }; };   // WELL SPREAD salts: adjacent seeds of this generator make streams that correlate, and a control that agrees with itself cannot stand for one that does not
const wobble = (salt) => { const r = noise(salt), l = Array.from({ length: 24 }, () => 2.5 + r() * 1.4); return (h) => l[h]; };
const clockDay = (i) => { const r = noise(i + 40); const l = Array.from({ length: 24 }, (_, h) => (h >= 6 && h <= 11 ? 6 : h >= 12 && h <= 17 ? 4.5 : h < 6 ? 2.2 : 0.6) + r() * 0.3); return (h) => l[h]; };
const loudNight = (i) => { const f = clockDay(i); return (h) => f(h) + 2.0; };       // a cut day of the kind section 51 expects: the WHOLE day lifted by the same amount, so the night rises 2.0 Hz a cell while the day's span is untouched.
// Lifting the night MORE than the busy hours would also collapse the span, which is the case section 51 predicts does NOT happen; the `flatter` fixture below is that case, and it turns DEPTH DOESN'T red.
const made = (o = {}) => ({ section: 51, graph: C.CLOCK.graph, tone: 4.0, cells: { ...C.CLOCK.counts }, readout: { ...readFile.counts }, days: [...N.NIGHT.days], armDays: { ...N.NIGHT.armDays },
    silence: JSON.parse(JSON.stringify(N.NIGHT.silence)), cutSizes: Object.fromEntries(N.armsOf().map((a) => [a, N.cutSize(a)])),
    band: { lo: 7.25, hi: 9.75, mid: 8.5, jitter: 0.4, salt: 777 }, phases: { ...S.SHAPE.peak }, flat: [...S.SHAPE.flat], osc: { params: { ...C.OSC } },
    arms: { WHOLE: armOf(6, clockDay), CUT: armOf(6, loudNight), OTHER: armOf(6, clockDay), FLAT: armOf(3, wobble), TONE: armOf(1, () => () => 0, 0) }, ...o });
{   const s = N.score(made());
    ok("a run where the cut lifts the night and the matched twelve do not is SUPPORTED, every row coming", s.whole && s.claim === "SUPPORTED" && Object.keys(N.NIGHT.forecast).filter((k) => k !== "CLAIM").every((k) => s.rows[k].held === true),
        Object.entries(s.rows).map(([k, r]) => `${k}:${r.held}`).join(" "));
    ok("the Brier score is the mean of the weighed rows' and the claim's squares", near(N.brierOf(s), mean([...Object.values(s.rows).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2), (N.NIGHT.forecast.CLAIM - 1) ** 2])));
    const same = made(); same.arms.CUT = armOf(6, clockDay); const sv = N.score(same);
    ok("a cut whose night does not rise is REFUTED, which is the claim's own branch", sv.rows["NIGHT RISES"].held === false && sv.claim === "REFUTED", sv.rows["NIGHT RISES"].said);
    const four = made(); for (const i of [0, 1]) four.arms.CUT[i] = four.arms.WHOLE[i].map((x) => ({ ...x, hz: { ...x.hz, DN: x.hz.DN - 0.1 } }));
    ok("four days of six is one short of NIGHT RISES' bar", N.score(four).rows["NIGHT RISES"].held === false && N.score(four).rows["NIGHT RISES"].said.includes("4 of 6"));
    const small = made(); small.arms.CUT = armOf(6, (i) => { const f = clockDay(i); return (h) => (h >= 18 ? f(h) + 0.2 : f(h) + 0.8); });
    ok("a night that rises on 6 of 6 days but only by 0.20 Hz a cell misses NIGHT SIZE and nothing is SUPPORTED", small.arms.CUT.length === 6
        && N.score(small).rows["NIGHT RISES"].held === true && N.score(small).rows["NIGHT SIZE"].held === false && N.score(small).claim === "UNDECIDED", N.score(small).rows["NIGHT SIZE"].said);
    const both = made(); both.arms.OTHER = armOf(6, loudNight); const bo = N.score(both);
    ok("if the matched twelve lift the night too, MATCHED DOESN'T misses and the round is UNDECIDED, not SUPPORTED", bo.rows["MATCHED DOESN'T"].held === false && bo.rows["NIGHT RISES"].held === true && bo.claim === "UNDECIDED");
    const bigger = made(); bigger.arms.OTHER = armOf(6, (i) => { const f = clockDay(i); return (h) => (h >= 18 ? f(h) + 5.0 : f(h)); });
    ok("a matched rise larger than the cut's misses MATCHED IS SMALLER", N.score(bigger).rows["MATCHED IS SMALLER"].held === false, N.score(bigger).rows["MATCHED IS SMALLER"].said);
    const flatter = made(); flatter.arms.CUT = armOf(6, (i) => { const f = clockDay(i); return (h) => (h >= 18 ? f(h) + 2.0 : f(h) - 1.2); });   // night up AND the busy hours pulled down: the depth really does collapse
    ok("a cut that also collapses the same-day depth on 5 of 6 days MISSES depth doesn't, which is how that row can fail", N.score(flatter).rows["DEPTH DOESN'T"].held === false, N.score(flatter).rows["DEPTH DOESN'T"].said);
    const noDay = made(); noDay.arms.WHOLE = armOf(6, (i) => wobble(i + 17));
    ok("a clock arm whose days do not agree misses DAY AGAIN, and nothing is SUPPORTED", N.score(noDay).rows["DAY AGAIN"].held === false && N.score(noDay).claim !== "SUPPORTED");
    const shapedFlat = made(); shapedFlat.arms.FLAT = armOf(3, clockDay);
    ok("a flat control whose days agree misses FLAT UNSHAPED", N.score(shapedFlat).rows["FLAT UNSHAPED"].held === false);
    const loudTone = made(); loudTone.arms.TONE[0][9].spikes = 2; ok("one spike in the tone-only day misses SILENT TONE", N.score(loudTone).rows["SILENT TONE"].held === false && N.score(loudTone).claim === "UNDECIDED");
    const dead = made(); dead.arms.WHOLE[1] = dead.arms.WHOLE[1].map((x) => ({ ...x, hz: { ...x.hz, DN: 0 } })); ok("a day in which the descending cells never fire misses REACHES", N.score(dead).rows.REACHES.held === false);
    const thin = made(); thin.arms.WHOLE = armOf(6, (i) => { const f = clockDay(i); return (h) => f(h) * 0.12; });
    ok("a clock arm that fires in every hour but under 1.0 Hz a cell misses REACHES", N.score(thin).rows.REACHES.held === false && N.score(thin).rows.REACHES.said.includes("144 of 144"), N.score(thin).rows.REACHES.said);
    const hot = made(); hot.arms.OTHER[2][6].spikes = 2000001; ok("one hour over two million spikes, in any arm, misses CALM", N.score(hot).rows.CALM.held === false, N.score(hot).rows.CALM.said);
    const noLift = made(); noLift.arms.CUT = made().arms.WHOLE; ok("a cut that raises nothing over the whole day misses CUT LIFTS", N.score(noLift).rows["CUT LIFTS"].held === false);
    const spentSeeds = made(); spentSeeds.arms.TONE[0][3].seed = 100;
    ok("one seed of an earlier stage's refuses the whole run, and is the first thing it is told", !N.score(spentSeeds).whole && N.score(spentSeeds).why.startsWith("a seed is one of stage 20c's, 20d's or 20e's"));
    // The inequality inside `fresh` is belt and braces over the day list: with the days pinned to 12 to 17 and each hour's seed to day * 24 + h, no conforming run can carry a seed under 288, so no fixture can make that clause alone fail. Third of its kind
    // (49's freshness row, 50's matched-size clause), kept for what it says and held here by text. The clauses that DO bite -- the min/max pin and the per-hour seed pin -- are checked by the fixture above and by section 4's plan checks.
    ok("the verdict names freshness first and pins both ends of the seed range", /const fresh = seeds\.every\(\(s\) => s > NIGHT\.spent\.hi\) && Math\.min\(\.\.\.seeds\) === 288 && Math\.max\(\.\.\.seeds\) === 431;/.test(text("brain/flyClockNight.mjs")) && /const why = !fresh \?/.test(text("brain/flyClockNight.mjs")));
    const badSizes = made({ cutSizes: { WHOLE: 0, CUT: 12, OTHER: 8, FLAT: 0, TONE: 0 } });
    ok("a run whose own record of what each cut took out disagrees with the module weighs nothing", !N.score(badSizes).whole && N.score(badSizes).why.includes("twelve cells each"), N.score(badSizes).why);
    // The other half of that guard -- that the module's two cuts are twelve cells each -- cannot be made to fail by any run, because cutSize reads NIGHT.silence, which section 1 already holds against section 50's. Section 49's freshness row and
    // section 50's matched-size clause are the same shape. It is belt and braces, held here by the module's text and said plainly rather than counted as a guard.
    ok("the module's own matched-size clause is in the verdict, belt and braces over the note check", /cutSize\("CUT"\) === cutSize\("OTHER"\) && cutSize\("CUT"\) === 12/.test(text("brain/flyClockNight.mjs")));
    ok("a count, tone, band, phase, day list, silencing, graph, oscillator or section that is not the registered one weighs nothing",
        [{ cells: { ...C.CLOCK.counts, DN1pB: 5 } }, { readout: { ...readFile.counts, PC1: 0 } }, { tone: 3.5 }, { days: [12, 13, 14, 15, 16, 18] }, { silence: { ...N.NIGHT.silence, OTHER: ["s-LNv"] } },
         { band: { lo: 7.25, hi: 9.75, mid: 8.5, jitter: 0.4, salt: 776 } }, { phases: { ...S.SHAPE.peak, E: 9 } }, { flat: ["LPN"] }, { graph: "0".repeat(64) }, { section: 50 }, { osc: { params: { ...C.OSC, KI: 2 } } }]
        .every((o) => { const x = N.score(made(o)); return !x.whole && Object.values(x.rows).every((r) => r.held === null); }));
}
console.log(`\n${fails === 0 ? "all checks pass" : fails + " FAILED"} -- ${n} checks`);
process.exit(fails === 0 ? 0 : 1);
