// WebGLEngine/tools/ship/flyClockShape-selfcheck.mjs -- STAGE 20b (brain/FLY_DAY_DEMO_WIP.md section 47): THE DAY'S SHAPE. Holds brain/flyClockShape.mjs: the three mends section 46.5 asked for are each in place and each does its work
// -- the jitter is the library's own hash and makes two seeds differ, the band is the registered one and its floor is above the firing threshold 47.2 measured, and only the groups a paper names carry a phase -- and each row of 47.4
// turns on its own number.
// Broken on copies, 2026-12-31, 24 ways, each caught: the jitter dropped, doubled, made the same for every cell or the same for every seed; the salt; the band's floor or ceiling; the midpoint; a flat group given a phase; a phased
//   group flattened; a phase moved an hour; the FLAT arm given the clock's day; the cut's silencing dropped; the arms' day or hour order; the seed rule; EVENING read against the morning; GRADED counting cells and not groups;
//   CLOCKED's bar; E-HELD's bar and its direction; and every row's day count and the claim loosened.
// NOT MEASURED here: the recorded trials themselves (they need his 166,700-cell graph, which is not in the tree), nor any living fly. Section 46's own code is held by tools/ship/flyClock-selfcheck.mjs and is not re-checked here.
//
// Run: node tools/ship/flyClockShape-selfcheck.mjs      about 20 seconds
"use strict";
import fs from "node:fs";
import * as S from "../../brain/flyClockShape.mjs";
import * as C from "../../brain/flyClock.mjs";
import * as L from "../../brain/lifShiuWgsl.mjs";
import * as T from "../../brain/flyTaste.mjs";
let n = 0, fails = 0; const ok = (what, c, d = "") => { n++; console.log(`${c ? "  PASS  " : "  FAIL  "}${what}${d !== "" ? "  -- " + d : ""}`); if (!c) fails++; };
const ENG = new URL("../../", import.meta.url), text = (f) => fs.readFileSync(new URL(f, ENG), "utf8"), near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));
const mean = (l) => l.reduce((s, x) => s + x, 0) / l.length, taste = JSON.parse(text("vendor/male-cns/taste-circuit.json")), wave = C.waveOf();

console.log("1. THE NOTE'S CHOICES");
const note = text("brain/FLY_DAY_DEMO_WIP.md"), sec = note.slice(note.indexOf("\n## 47. "), note.indexOf("\n### 47.5") > 0 ? note.indexOf("\n### 47.5") : undefined);
ok("the forecasts are the note's, row by row, and the claim's", Object.entries(S.SHAPE.forecast).every(([k, f]) => (k === "CLAIM" ? sec.includes(`forecast **${f.toFixed(2)}**. **SUPPORTED** if`) : sec.split("\n").some((l) => l.startsWith(`| **${k}**`) && l.trimEnd().endsWith(`| ${f.toFixed(2)} |`)))) && Object.keys(S.SHAPE.forecast).length === 11);
ok("the band, the jitter, the midpoint and the phases are the note's", ["**The band is 7.25 to 9.75 mV**", "`0.4 * (2 * hash3(seed, 777, i) / 2^32 - 1)`", "held flat at the band's midpoint, 8.5 mV", "M at ZT 0 and DN1A at ZT 0", "DN1P at ZT 7, E at ZT 10"].every((x) => sec.includes(x))
    && S.SHAPE.mv.lo === 7.25 && S.SHAPE.mv.hi === 9.75 && S.SHAPE.mid === 8.5 && S.SHAPE.jitter === 0.4 && S.SHAPE.salt === 777 && S.SHAPE.peak.M === 0 && S.SHAPE.peak.DN1A === 0 && S.SHAPE.peak.DN1P === 7 && S.SHAPE.peak.E === 10 && String(S.SHAPE.flat) === "LLNV,LPN");
ok("the arms and the days are the note's, and the weight ladder is gone", String(S.SHAPE.arms) === "WHOLE,CUT,FLAT" && S.SHAPE.days === 10 && sec.includes("**FLAT**, ten days") && sec.includes("The weight ladder is **dropped**") && !("ladder" in S.SHAPE));
ok("the cells, hours, steps, bars and oscillator are section 46's, not copies", S.SHAPE.stageRun === C.CLOCK.run && C.CLOCK.hours === 24 && C.CLOCK.steps === 10000 && C.CLOCK.bars.siesta === 0.75 && C.CLOCK.bars.runaway === 77453 && C.CLOCK.graph === taste.graph.sha256);

console.log("2. THE THREE MENDS");
ok("the jitter is the library's own hash, in the registered band", [0, 7, 99].every((s) => [3, 1000, 166699].every((i) => near(S.jitterOf(s, i), 0.4 * (2 * (L.hash3(s, 777, i) / 4294967296) - 1)))) && Math.abs(S.jitterOf(5, 11)) <= 0.4);
{   const a = Array.from({ length: 400 }, (_, i) => S.jitterOf(1, i)), b = Array.from({ length: 400 }, (_, i) => S.jitterOf(2, i));
    ok("...it differs cell by cell and seed by seed, and averages near nothing", new Set(a).size > 390 && a.every((x, i) => x !== b[i]) && Math.abs(mean(a)) < 0.05 && Math.max(...a) > 0.3 && Math.min(...a) < -0.3, `mean ${mean(a).toFixed(4)}, span ${Math.min(...a).toFixed(3)} to ${Math.max(...a).toFixed(3)}`);
}
{   const day = S.dayOf(wave), all = Object.values(day).flat();
    ok("every depolarisation sits in the registered band, whose floor is above 47.2's firing threshold", all.every((x) => x >= S.SHAPE.mv.lo - 1e-9 && x <= S.SHAPE.mv.hi + 1e-9) && S.SHAPE.mv.lo > 7.0 && sec.includes("7.00 is silent, 7.25 gives 14 Hz"));
    ok("...the phased groups move and peak at their registered hours", Object.keys(S.SHAPE.peak).every((g) => day[g].indexOf(Math.max(...day[g])) === S.SHAPE.peak[g] && near(Math.max(...day[g]), S.SHAPE.mv.hi, 1e-9) && Math.min(...day[g]) < S.SHAPE.mv.lo + 0.1), Object.keys(S.SHAPE.peak).map((g) => `${g} ZT${day[g].indexOf(Math.max(...day[g]))}`).join(" "));
    ok("...and the two groups no paper phases are flat at the midpoint all day", S.SHAPE.flat.every((g) => day[g].every((x) => x === S.SHAPE.mid)) && day.M.some((x) => x !== S.SHAPE.mid));
    ok("a group with neither a phase nor a place in the flat list is refused", (() => { try { S.groupMv(wave, "DN2", 0); return false; } catch { return true; } })());
    const flat = S.dayOf(wave, { flat: true }); ok("the FLAT arm holds every group at the midpoint, all day", Object.values(flat).every((l) => l.length === 24 && l.every((x) => x === S.SHAPE.mid)));
}

console.log("3. THE PLAN");
{   const plan = S.planOf(wave);
    ok("720 hours: three arms of ten days of twenty-four, in the run's order", plan.length === 720 && plan.every((x, i) => x.h === i % 24 && x.day === Math.floor(i / 24) % 10 && x.arm === S.SHAPE.arms[Math.floor(i / 240)]));
    ok("...each at its registered seed, and only the cut silences the DN1p cells", plan.every((x) => x.seed === x.day * 24 + x.h) && plan.filter((x) => String(x.silence) === "DN1P").length === 240 && plan.filter((x) => x.arm === "CUT").every((x) => String(x.silence) === "DN1P") && plan.filter((x) => x.arm !== "CUT").every((x) => x.silence.length === 0));
    const w = plan.filter((x) => x.arm === "WHOLE" && x.day === 0), c = plan.filter((x) => x.arm === "CUT" && x.day === 3), f = plan.filter((x) => x.arm === "FLAT" && x.day === 0);
    ok("the cut's day is the whole's to the millivolt, and the flat day is not", w.every((x, i) => Object.keys(x.mv).every((g) => x.mv[g] === c[i].mv[g])) && f.every((x) => Object.values(x.mv).every((v) => v === S.SHAPE.mid)) && w.some((x) => x.mv.M !== S.SHAPE.mid));
}

console.log("4. THE TRIAL, on made-up wiring");
{   const net = L.randomNet(300, 6000, { seed: 7, maxCount: 20 }); net.ids = Array.from({ length: 300 }, (_, i) => 2000 + i);
    const types = Object.values(C.CLOCK.types).flat(), cells = types.flatMap((t, k) => [[2000 + 2 * k, t, "L", "acetylcholine"], [2001 + 2 * k, t, "R", t.startsWith("DN1") ? "glutamate" : "acetylcholine"]]);
    const g = C.groupsOf({ cells }, net.ids), k = taste.scale.k, mv = Object.fromEntries(Object.keys(C.CLOCK.types).map((x) => [x, 9]));
    const t1 = S.shapeTrial(net, g, { mv, silence: [], m: 1 / k }, 5), p = T.paramsOf(1 / k), iExt = new Float64Array(net.n);
    for (const x of Object.keys(C.CLOCK.types)) for (const i of g[x]) iExt[i] = 9 + S.jitterOf(5, i);
    const st = L.makeState(net.n, T.TASTE.model.slots, p); st.spikes = { push() {} }; L.stepCpuActive(net, L.inputsOf(net.n, { iExt }, p), st, C.CLOCK.steps, { seed: 5, p });
    let spikes = 0; for (let i = 0; i < net.n; i++) spikes += st.counts[i];
    ok("a trial is the library's own run with that jittered current, to the spike", t1.spikes === spikes && t1.spikes > 0 && t1.finite);
    const edge = Object.fromEntries(Object.keys(C.CLOCK.types).map((x) => [x, S.SHAPE.mv.lo]));   // at the band's floor, where a draw of a few tenths flips a cell on or off
    const onEdge = S.shapeTrial(net, g, { mv: edge, silence: [], m: 1 / k }, 5), noJit = S.shapeTrial(net, g, { mv: edge, silence: [], m: 1 / k }, 5, { jitter: false });
    ok("...and the jitter is really in it: the same hour without it is a different run", noJit.spikes !== onEdge.spikes, `${onEdge.spikes} with, ${noJit.spikes} without, at the band's floor`);
    const other = S.shapeTrial(net, g, { mv: edge, silence: [], m: 1 / k }, 6);
    ok("...so two seeds of the same hour differ, which is the whole point of the mend", other.spikes !== onEdge.spikes, `${onEdge.spikes} against ${other.spikes}`);
    const cut = S.shapeTrial(net, g, { mv, silence: ["DN1P"], m: 1 / k }, 5);
    ok("silencing the DN1p cells leaves their own firing alone", mean(cut.counts.DN1P) === mean(t1.counts.DN1P) && cut.counts.DN1P.length === g.DN1P.length);
}

console.log("5. THE ROWS, on a made-up run");
const hour = (spikes, each, e = each) => ({ spikes, fired: 1, finite: true, counts: Object.fromEntries([...Object.keys(C.CLOCK.types), "CLOCK"].map((g) => [g, [g === "E" ? e : each]])) });
const dayOf = (s, each, e = null, spikes = 100 + s) => Array.from({ length: 24 }, (_, h) => ({ h, seed: s * 24 + h, ...hour(spikes + h, each(h), e === null ? each(h) : e(h)) }));
const peaky = (h) => (h === 2 ? 20 : h === 12 ? 18 : h >= 5 && h <= 9 ? 2 : 8), filled = (h) => (h >= 5 && h <= 9 ? 6 : peaky(h)), deeper = (h) => (h >= 5 && h <= 9 ? 1 : peaky(h)), flatD = () => 8;
const made = (o = {}) => ({ section: 47, graph: C.CLOCK.graph, cells: { ...C.CLOCK.counts }, band: { lo: 7.25, hi: 9.75, mid: 8.5, jitter: 0.4, salt: 777 }, phases: { ...S.SHAPE.peak }, flat: [...S.SHAPE.flat],
    osc: { params: { ...C.OSC } }, mv: {}, arms: { WHOLE: Array.from({ length: 10 }, (_, s) => dayOf(s, peaky, () => 4)), CUT: Array.from({ length: 10 }, (_, s) => dayOf(s, filled, () => 9)), FLAT: Array.from({ length: 10 }, (_, s) => dayOf(s, flatD)) }, ...o });
{   const s = S.score(made()), held = (k) => s.rows[k].held;
    ok("a mended run with two peaks, a midday rest and a flat control is SUPPORTED, every row coming", s.whole && s.claim === "SUPPORTED" && Object.keys(S.SHAPE.forecast).filter((k) => k !== "CLAIM").every(held), Object.entries(s.rows).map(([k, r]) => `${k}:${r.held}`).join(" "));
    ok("the Brier score is the mean of the weighed rows' and the claim's squares", near(S.brierOf(s), mean([...Object.values(s.rows).filter((r) => r.held !== null).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2), (S.SHAPE.forecast.CLAIM - 1) ** 2])));
    const same = made(); same.arms.WHOLE = Array.from({ length: 10 }, (_, s2) => dayOf(s2, peaky, () => 4, 100)); ok("ten identical days miss DIFFER, which is what stage 20 could not see", S.score(same).rows.DIFFER.held === false && S.score(same).claim === "UNDECIDED");
    const dark = made(); dark.arms.WHOLE[4] = dayOf(4, (h) => (h === 6 ? 0 : peaky(h)), () => 4); ok("a group silent for one hour of one day misses GRADED", S.score(dark).rows.GRADED.held === false && S.score(dark).rows.GRADED.said.includes("ZT6"));
    const hot = made(); hot.arms.FLAT[2][3].spikes = C.CLOCK.bars.runaway + 1; ok("one runaway hour in any arm misses CALM", S.score(hot).rows.CALM.held === false);
    const noon = made(); noon.arms.WHOLE = Array.from({ length: 10 }, (_, s2) => dayOf(s2, (h) => (h >= 5 && h <= 9 ? 20 : 8), () => 4)); const sn = S.score(noon);
    ok("a day that is busiest at midday misses SIESTA, EVENING and TWO PEAKS, and is REFUTED", sn.rows.SIESTA.held === false && sn.rows.EVENING.held === false && sn.rows["TWO PEAKS"].held === false && sn.claim === "REFUTED" && sn.rows.HOLDS.held === null);
    const shaped = made(); shaped.arms.FLAT = Array.from({ length: 10 }, (_, s2) => dayOf(s2, peaky)); ok("a flat control that has the same shape misses CLOCKED, and the claim is UNDECIDED", S.score(shaped).rows.CLOCKED.held === false && S.score(shaped).claim === "UNDECIDED");
    const noLift = made(); noLift.arms.CUT = made().arms.WHOLE; ok("a cut that frees the E cells no more than the whole misses E-HELD", S.score(noLift).rows["E-HELD"].held === false && S.score(made()).rows["E-HELD"].held === true);
    const shallow = made(); shallow.arms.CUT = shallow.arms.CUT.map((d, i) => (i < 3 ? dayOf(i, deeper, () => 9) : d));
    ok("HOLDS needs eight days of ten in which the cut's rest is shallower", S.score(shallow).rows.HOLDS.held === false && S.score(made()).rows.HOLDS.held === true);
    const seven = made(); for (const i of [0, 1, 2]) seven.arms.WHOLE[i] = dayOf(i, flatD, () => 4); ok("seven days of ten is one short of every day-counting bar", S.score(seven).rows.SIESTA.held === false && S.score(seven).rows["TWO PEAKS"].held === false);
    ok("a count, band, phase, flat list, graph or section that is not the registered one weighs nothing", [{ cells: { ...C.CLOCK.counts, LNd_b: 3 } }, { band: { lo: 6, hi: 9.75, mid: 8.5, jitter: 0.4, salt: 777 } }, { phases: { ...S.SHAPE.peak, E: 9 } }, { flat: ["LLNV"] }, { graph: "0".repeat(64) }, { section: 46 }, { osc: { params: { ...C.OSC, vs: 1 } } }].every((o) => !S.score(made(o)).whole));
    const wrongSeed = made(); wrongSeed.arms.CUT[2][7].seed += 1; const shortDay = made(); shortDay.arms.FLAT[1] = shortDay.arms.FLAT[1].slice(0, 23);
    ok("...and so does an hour out of the registered seed order, or a day missing an hour", !S.score(wrongSeed).whole && !S.score(shortDay).whole);
}
console.log(`\n${fails === 0 ? "all checks pass" : fails + " FAILED"} -- ${n} checks`);
process.exit(fails === 0 ? 0 : 1);
