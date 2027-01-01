// WebGLEngine/tools/ship/flyClockDay-selfcheck.mjs -- STAGE 20d (brain/FLY_DAY_DEMO_WIP.md section 49): THE CLOCK'S DAY, MEASURED PROPERLY. Holds brain/flyClockDay.mjs:
// the two measures section 48.5 found after its read are now rows and each does its work -- the agreement is a real correlation over every pair of days, and the window ratio is taken over pooled six-hour means and never over single hours --
// and the thing that makes the stage honest is checked as a row: EVERY SEED IS ONE NO STAGE HAS RUN. Stage 20c spent 0 to 71; this stage's 336 hours are seeds 72 to 191, and a run carrying any of the spent ones weighs nothing.
// Broken on copies, 2027-01-01, 32 ways, 31 caught: the days moved back onto stage 20c's; the spent range narrowed or dropped; the freshness check dropped; the arms' day counts; the hour or arm order; the seed rule; the windows renamed,
//   re-houred, or reduced to three; the agreement made to compare a day with itself, to take one pair only, or to drop its sign; the window ratio taken over single hours instead of pooled means; each of the bars (agrees, disagrees, shaped,
//   unshaped, reaches, calm) and each day count (shaped, night, middle, cut); CUT LIFTS' direction; the integrity check; the claim's REFUTED branch; and the claim loosened.
//   ONE SABOTAGE CHANGED NOTHING ANY FIXTURE COULD SEE, and it is recorded rather than papered over: taking `fresh` out of the verdict. Days 3 to 7 cannot make a seed under 72, so freshness is a restatement of the registered day list and
//   not a second guard; the check below holds it by the module's text and by the order of the reason it gives, and section 49.5 says the same.
// NOT MEASURED here: the recorded trials (they need his 166,700-cell graph, which is not in the tree), nor any living fly. Sections 46, 47 and 48's code is held by their own gates and is not re-checked.
//
// Run: node tools/ship/flyClockDay-selfcheck.mjs      about 5 seconds
"use strict";
import fs from "node:fs";
import * as D from "../../brain/flyClockDay.mjs";
import * as O from "../../brain/flyClockOut.mjs";
import * as S from "../../brain/flyClockShape.mjs";
import * as C from "../../brain/flyClock.mjs";
let n = 0, fails = 0; const ok = (what, c, d = "") => { n++; console.log(`${c ? "  PASS  " : "  FAIL  "}${what}${d !== "" ? "  -- " + d : ""}`); if (!c) fails++; };
const ENG = new URL("../../", import.meta.url), text = (f) => fs.readFileSync(new URL(f, ENG), "utf8");
const mean = (l) => l.reduce((a, x) => a + x, 0) / l.length, near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));
const readFile = JSON.parse(text("vendor/male-cns/readout-cells.json"));

console.log("1. THE NOTE'S CHOICES, AND THE DAYS NO STAGE HAS RUN");
const note = text("brain/FLY_DAY_DEMO_WIP.md"), sec = note.slice(note.indexOf("\n## 49. "), note.indexOf("\n### 49.5") > 0 ? note.indexOf("\n### 49.5") : undefined);
ok("the days are the note's, and every one of their seeds is past the ones stage 20c spent", String(D.DAY.days) === "3,4,5,6,7" && sec.includes("**The days are 3, 4, 5, 6 and 7. The seed of an hour is `day * 24 + h`, so the seeds are 72 to 191.**")
    && D.DAY.spent.hi === 71 && D.planOf().every((x) => x.seed > D.DAY.spent.hi) && Math.min(...D.planOf().map((x) => x.seed)) === 72 && Math.max(...D.planOf().map((x) => x.seed)) === 191);
{   const c = JSON.parse(text("brain/flyDay-stage20c.run.json").slice(0, 1 << 22).replace(/\n$/, "")) ?? null;
    const spent = new Set(Object.values(c.arms).flat(2).map((x) => x.seed));
    ok("...and the recorded stage 20c run really is the 0 to 71 this stage calls spent", Math.max(...spent) === D.DAY.spent.hi && Math.min(...spent) === D.DAY.spent.lo && D.planOf().every((x) => !spent.has(x.seed)), `${spent.size} seeds spent there, none of them here`);
}
ok("the note says in its own words why that matters", sec.includes("**It is a replication, and the measures were chosen after seeing them work.**") && sec.includes("**So this stage runs days 3 to 7, seeds 72 to 191, which no stage has run.**"));
ok("the forecasts are the note's, row by row, and the claim's", Object.entries(D.DAY.forecast).every(([k, f]) => (k === "CLAIM" ? sec.includes(`Forecast **${f.toFixed(2)}**`) : sec.split("\n").some((l) => l.startsWith(`| **${k}**`) && l.trimEnd().endsWith(`| ${f.toFixed(2)} |`)))) && Object.keys(D.DAY.forecast).length === 12);
ok("the arms and their day counts are the note's budget choice", String(D.armsOf()) === "WHOLE,FLAT,CUT,TONE" && JSON.stringify(D.DAY.armDays) === '{"WHOLE":5,"FLAT":5,"CUT":3,"TONE":1}'
    && sec.includes("**WHOLE** all five days, **FLAT** all five days, **CUT** the first three (days 3, 4, 5), **TONE** the first one (day 3). 336 hours"));
ok("the four windows are six hours each, named as the note names them, and cover the day once", String(Object.keys(D.DAY.windows)) === "morning,middle,evening,night"
    && Object.values(D.DAY.windows).every(([a, b]) => b - a === 5) && String(Object.values(D.DAY.windows).flat()) === "0,5,6,11,12,17,18,23" && sec.includes("**night ZT 18 to 23**"));
ok("the bars are the note's", D.DAY.bars.agrees === 0.40 && D.DAY.bars.disagrees === 0.20 && D.DAY.bars.shaped === 3.0 && D.DAY.bars.unshaped === 2.0 && D.DAY.bars.reaches === 1.0 && D.DAY.bars.calm === 2000000
    && D.DAY.bars.shapedDays === 4 && D.DAY.bars.nightDays === 4 && D.DAY.bars.middleDays === 4 && D.DAY.bars.cutDays === 3
    && ["at least **0.40**", "under **0.20**", "at least **3.0**", "under **2.0**"].every((x) => sec.includes(x)));
ok("the tone, band, phases and read-outs are section 48's and 47's, not copies", O.OUT.tone === 4.0 && S.SHAPE.mv.lo === 7.25 && S.SHAPE.mid === 8.5 && String(O.OUT.groups) === "DN,EXR,PC1" && D.DAY.run === "brain/flyDay-stage20d.run.json");
ok("no row counts peaks or divides by a single hour, and the note says why", !text("brain/flyClockDay.mjs").includes("isPeak")
    && sec.includes("a ratio with a tiny denominator amplifies noise exactly as a peak count does") && /no row counts peaks and no row divides by a single hour/i.test(text("brain/flyClockDay.mjs")));

console.log("2. THE TWO MEASURES");
ok("a correlation is Pearson's: one with itself, minus one with its reverse, nought with a flat line", near(D.corrOf([1, 2, 3, 4], [1, 2, 3, 4]), 1, 1e-9) && near(D.corrOf([1, 2, 3, 4], [4, 3, 2, 1]), -1, 1e-9) && D.corrOf([1, 2, 3, 4], [2, 2, 2, 2]) === null);
ok("...and it is the textbook number on a known pair", near(D.corrOf([1, 2, 3, 4, 5], [2, 4, 5, 4, 5]), 0.7745966692414834, 1e-9), D.corrOf([1, 2, 3, 4, 5], [2, 4, 5, 4, 5]).toFixed(6));
ok("two days of different lengths are refused", (() => { try { D.corrOf([1, 2, 3], [1, 2]); return false; } catch { return true; } })());
const dayOf = (f, spikes = 400) => Array.from({ length: 24 }, (_, h) => ({ h, spikes, fired: 9, finite: true, hz: { DN: f(h), EXR: f(h), PC1: f(h), CLOCK: 22 } }));
{   const rise = (h) => h, fall = (h) => 24 - h;
    const ag = D.agreementOf([dayOf(rise), dayOf(rise), dayOf(fall)]);
    ok("an arm's agreement is the mean over every pair of its days, with its sign", ag.pairs === 3 && near(ag.mean, (1 - 1 - 1) / 3, 1e-9) && ag.each.length === 3, `pairs ${ag.pairs}, mean ${ag.mean.toFixed(3)}`);
    ok("...and five days make ten pairs, three make three, one makes none", D.agreementOf([1, 2, 3, 4, 5].map(() => dayOf(rise))).pairs === 10 && D.agreementOf([dayOf(rise)]).pairs === 0 && D.agreementOf([dayOf(rise)]).mean === null);
    const w = D.windowsOf([dayOf((h) => (h >= 6 && h <= 11 ? 9 : h >= 18 ? 1 : 3))]);
    ok("a window mean is taken over every hour of the window, pooled over the days", near(w.morning, 3) && near(w.middle, 9) && near(w.evening, 3) && near(w.night, 1) && near(w.ratio, 9) && w.busiest === "middle" && w.quietest === "night");
    ok("...and pooling really pools: one loud hour cannot carry a window the way a single-hour ratio would", near(D.windowsOf([dayOf((h) => (h === 7 ? 60 : 3))]).middle, 3 + 57 / 6) && near(D.windowsOf([dayOf((h) => (h === 7 ? 60 : 3))]).ratio, (3 + 57 / 6) / 3),
        `one hour at 60 lifts its window to ${D.windowsOf([dayOf((h) => (h === 7 ? 60 : 3))]).middle.toFixed(2)}, not to 60`);
}

console.log("3. THE PLAN");
{   const plan = D.planOf();
    ok("336 hours: five, five, three and one days of twenty-four, in the run's order", plan.length === 336 && plan.filter((x) => x.arm === "WHOLE").length === 120 && plan.filter((x) => x.arm === "CUT").length === 72 && plan.filter((x) => x.arm === "TONE").length === 24
        && plan.every((x, i) => x.h === i % 24) && String([...new Set(plan.map((x) => x.arm))]) === "WHOLE,FLAT,CUT,TONE");
    ok("...the cut's and the tone's days are the first of the clock's, so they can be compared", String([...new Set(plan.filter((x) => x.arm === "CUT").map((x) => x.day))]) === "3,4,5" && String([...new Set(plan.filter((x) => x.arm === "TONE").map((x) => x.day))]) === "3");
    ok("...each hour at its registered seed, and no seed of an arm run twice", plan.every((x) => x.seed === x.day * 24 + x.h) && new Set(plan.map((x) => `${x.arm}/${x.seed}`)).size === 336);
    const runner = text("tools/flyClockDayRun.mjs");
    ok("the runner's smoke path cannot write the registered run", runner.split("writeFileSync").length === 2 && runner.includes('const where = smoke ? arg("--out", "/tmp/smoke-stage20d.json") : RUN;') && runner.includes("planOf().filter((x) => !smoke || (x.day === DAY.days[0] && x.h === 0))"));
}

console.log("4. THE ROWS, on a made-up run");
const clockDay = (h) => (h >= 6 && h <= 11 ? 6 : h >= 12 && h <= 17 ? 4.5 : h >= 18 ? 0.7 : 2.2);
const armOf = (count, make, spikes = 400) => Array.from({ length: count }, (_, i) => dayOf(make(i), spikes).map((x, h) => ({ ...x, seed: D.DAY.days[i] * 24 + h })));
const noise = (salt) => { let z = (salt + 1) * 2654435761 >>> 0; return () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; }; };
const wobble = (salt) => { const r = noise(salt), l = Array.from({ length: 24 }, () => 2.5 + r() * 1.4); return (h) => l[h]; };   // a flat control: no day in it, and each day's wobble its own, so the days cannot agree
const made = (o = {}) => ({ section: 49, graph: C.CLOCK.graph, tone: 4.0, cells: { ...C.CLOCK.counts }, readout: { ...readFile.counts }, days: [...D.DAY.days], armDays: { ...D.DAY.armDays },
    band: { lo: 7.25, hi: 9.75, mid: 8.5, jitter: 0.4, salt: 777 }, phases: { ...S.SHAPE.peak }, flat: [...S.SHAPE.flat], osc: { params: { ...C.OSC } },
    arms: { WHOLE: armOf(5, () => clockDay), FLAT: armOf(5, (i) => wobble(i)), CUT: armOf(3, () => (h) => clockDay(h) * 1.4), TONE: armOf(1, () => () => 0, 0) }, ...o });
{   const s = D.score(made());
    ok("a run whose days agree and whose windows have a shape, against a control with neither, is SUPPORTED", s.whole && s.claim === "SUPPORTED" && Object.keys(D.DAY.forecast).filter((k) => k !== "CLAIM").every((k) => s.rows[k].held === true),
        Object.entries(s.rows).map(([k, r]) => `${k}:${r.held}`).join(" "));
    ok("the Brier score is the mean of the weighed rows' and the claim's squares", near(D.brierOf(s), mean([...Object.values(s.rows).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2), (D.DAY.forecast.CLAIM - 1) ** 2])));
    const spent = made(); spent.arms.WHOLE = spent.arms.WHOLE.map((d, i) => d.map((x, h) => ({ ...x, seed: i * 24 + h })));
    ok("a run carrying stage 20c's own seeds weighs nothing, and that is the first thing it is told", !D.score(spent).whole && D.score(spent).why.includes("stage 20c's") && Object.values(D.score(spent).rows).every((r) => r.held === null), D.score(spent).why);
    const spentOne = made(); spentOne.arms.TONE[0][7].seed = 7;      // one hour of one arm, out of the 336
    ok("...and one spent seed in one hour of one arm is enough to refuse it", !D.score(spentOne).whole && D.score(spentOne).why.includes("stage 20c's"));
    // The freshness row is a RESTATEMENT of the registered day list, not a second guard: days 3 to 7 cannot produce a seed under 72, so a run that fails freshness fails the day and seed checks as well. The sweep found that taking
    // `fresh` out of the verdict changes nothing any fixture can see, and that is true of the module rather than a hole in it. So the gate holds the check by its text and by the order of the reason it gives, and says here that it is belt
    // and braces: what actually forbids stage 20c's seeds is that the days are 3 to 7 and every seed is day * 24 + h.
    ok("the freshness check is in the verdict and named first in the reason, belt and braces over the day list", /const whole = shapedRun && fresh && counts && choices;/.test(text("brain/flyClockDay.mjs"))
        && /const why = !fresh \?/.test(text("brain/flyClockDay.mjs")) && D.score(spent).why.startsWith("a seed is one of stage 20c's"));
    const noAgree = made(); noAgree.arms.WHOLE = armOf(5, (i) => wobble(i + 31));
    ok("a clock arm whose days do not agree misses AGREES and SHAPED, and is REFUTED", D.score(noAgree).rows.AGREES.held === false && D.score(noAgree).rows.SHAPED.held === false && D.score(noAgree).claim === "REFUTED");
    const flatAgrees = made(); flatAgrees.arms.FLAT = armOf(5, () => clockDay);
    ok("a flat control whose days agree misses FLAT DISAGREES and FLAT UNSHAPED, and nothing is SUPPORTED", D.score(flatAgrees).rows["FLAT DISAGREES"].held === false && D.score(flatAgrees).rows["FLAT UNSHAPED"].held === false && D.score(flatAgrees).claim === "UNDECIDED");
    const shallow = made(); shallow.arms.WHOLE = armOf(5, () => (h) => (h >= 6 && h <= 11 ? 3.6 : 2.0));         // agrees day to day, but a ratio of 1.8
    ok("a day that agrees with itself but barely moves misses SHAPED and is REFUTED", D.score(shallow).rows.AGREES.held === true && D.score(shallow).rows.SHAPED.held === false && D.score(shallow).claim === "REFUTED");
    const loudNight = made(); loudNight.arms.WHOLE = armOf(5, () => (h) => (h >= 18 ? 9 : h >= 6 && h <= 11 ? 2.5 : 1));
    ok("a day that is busiest at night misses QUIET NIGHT and PEAK MIDDLE, SHAPED standing", D.score(loudNight).rows["QUIET NIGHT"].held === false && D.score(loudNight).rows["PEAK MIDDLE"].held === false && D.score(loudNight).rows.SHAPED.held === true);
    const upside = (h) => (h >= 18 ? 7 : h >= 6 && h <= 11 ? 1 : 3);        // busiest at night, quietest at midday: the opposite of the clock's day
    const three = made(); three.arms.WHOLE = [...armOf(3, () => clockDay), ...armOf(5, () => upside).slice(3)];
    ok("three days of five is one short of every day-counting bar", D.score(three).rows.SHAPED.held === false && D.score(three).rows["QUIET NIGHT"].held === false && D.score(three).rows["PEAK MIDDLE"].held === false,
        `${D.score(three).rows["QUIET NIGHT"].said}; ${D.score(three).rows["PEAK MIDDLE"].said}`);
    const loudTone = made(); loudTone.arms.TONE[0][5].spikes = 3; ok("one spike in the tone-only day misses SILENT TONE and nothing can be SUPPORTED", D.score(loudTone).rows["SILENT TONE"].held === false && D.score(loudTone).claim === "UNDECIDED");
    const dead = made(); dead.arms.WHOLE[2] = dead.arms.WHOLE[2].map((x) => ({ ...x, hz: { ...x.hz, DN: 0 } })); ok("a day in which the descending cells never fire misses REACHES", D.score(dead).rows.REACHES.held === false);
    const hot = made(); hot.arms.FLAT[1][4].spikes = D.DAY.bars.calm + 1; ok("one hour over two million spikes, in any arm, misses CALM", D.score(hot).rows.CALM.held === false);
    const noLift = made(); noLift.arms.CUT = made().arms.WHOLE.slice(0, 3); ok("a cut that raises nothing misses CUT LIFTS", D.score(noLift).rows["CUT LIFTS"].held === false);
    ok("a count, tone, band, phase, day list, graph or section that is not the registered one weighs nothing", [{ cells: { ...C.CLOCK.counts, [Object.keys(C.CLOCK.counts)[0]]: 99 } }, { readout: { ...readFile.counts, EXR: 0 } }, { tone: 4.5 }, { days: [3, 4, 5, 6, 8] },
        { band: { lo: 7.25, hi: 9.75, mid: 8.5, jitter: 0.4, salt: 778 } }, { phases: { ...S.SHAPE.peak, DN1P: 8 } }, { flat: [] }, { graph: "0".repeat(64) }, { section: 48 }, { osc: { params: { ...C.OSC, n: 3 } } }].every((o) => !D.score(made(o)).whole));
    const wrongSeed = made(); wrongSeed.arms.CUT[1][3].seed += 1; const shortArm = made(); shortArm.arms.FLAT = shortArm.arms.FLAT.slice(0, 4);
    ok("...and so does a wrong seed or an arm short of its registered days", !D.score(wrongSeed).whole && !D.score(shortArm).whole);
}
console.log(`\n${fails === 0 ? "all checks pass" : fails + " FAILED"} -- ${n} checks`);
process.exit(fails === 0 ? 0 : 1);
