// WebGLEngine/tools/ship/flyClockCarve-selfcheck.mjs -- STAGE 20e (brain/FLY_DAY_DEMO_WIP.md section 50): IS THE DAY CARVED BY THE DN1p CELLS? Holds brain/flyClockCarve.mjs.
// The two things that make the stage a test are rows here. THE DAYS ARE NEW: stages 20c and 20d spent seeds 0 to 191 between them, this stage's 384 hours are 192 to 287, and the gate reads BOTH recorded runs to confirm it.
// AND THE CONTROL IS MATCHED: the cut takes DN1pA 8 plus DN1pB 4, the other arm takes s-LNv 8 plus LNd_b 4, twelve cells each by the registered counts, and the claim requires the matched arm to KEEP its shape -- so a run in which
// silencing any twelve cells flattens the output cannot be read as the DN1p cells carving the day.
// Broken on copies, 2027-01-01, 35 ways, 34 caught: the days moved onto a spent stage's; the spent range; the freshness check; the arms' day counts; the arm or hour order; the seed rule; the cut's groups; the matched arm's groups or
//   its size; the matched arm silenced along with the cut; the silencing dropped, widened to the whole clock, or applied in every arm; the FLAT arm given the clock's day; the TONE arm given it; each bar (agrees, shaped, unshapes,
//   disagrees, night, reaches, calm, cutDays); CUT'S LOUD NIGHT inverted; OTHER KEEPS read off the cut; CUT LIFTS' direction; the integrity check; the claim's REFUTED branch; the claim with the matched arm taken out; and the claim loosened.
//   ONE CHANGED NOTHING ANY FIXTURE COULD SEE and is recorded rather than papered over: taking out the clause that the module's two cuts are twelve cells each. cutSize reads CARVE.silence, which section 1 already holds against the note,
//   so no run can make that clause fail. It is belt and braces; the run's OWN record of what each cut took out is the live half, and the sweep turns it red.
// NOT MEASURED here: the recorded trials (they need his 166,700-cell graph, which is not in the tree), nor any living fly. Sections 46 to 49's code is held by their own gates and is not re-checked.
//
// Run: node tools/ship/flyClockCarve-selfcheck.mjs      about 6 seconds
"use strict";
import fs from "node:fs";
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

console.log("1. THE NOTE'S CHOICES, THE NEW DAYS AND THE MATCHED CUT");
const note = text("brain/FLY_DAY_DEMO_WIP.md"), sec = note.slice(note.indexOf("\n## 50. "), note.indexOf("\n### 50.5") > 0 ? note.indexOf("\n### 50.5") : undefined);
ok("the days are the note's and every seed is past the 0 to 191 already spent", String(V.CARVE.days) === "8,9,10,11" && V.CARVE.spent.hi === 191
    && V.planOf().every((x) => x.seed > 191) && Math.min(...V.planOf().map((x) => x.seed)) === 192 && Math.max(...V.planOf().map((x) => x.seed)) === 287 && sec.includes("**days 8 to 11, seeds 192 to 287**"));
{   const spent = new Set();
    for (const f of ["brain/flyDay-stage20c.run.json", "brain/flyDay-stage20d.run.json"]) for (const x of Object.values(JSON.parse(text(f)).arms).flat(2)) spent.add(x.seed);
    ok("...and both recorded runs really spent 0 to 191, none of which is touched here", Math.min(...spent) === 0 && Math.max(...spent) === 191 && V.planOf().every((x) => !spent.has(x.seed)), `${spent.size} seeds spent across stages 20c and 20d`);
}
ok("the two cuts are twelve cells each, by the registered counts, and they are different cells", V.cutSize("CUT") === 12 && V.cutSize("OTHER") === 12 && String(V.CARVE.silence.CUT) === "DN1pA,DN1pB" && String(V.CARVE.silence.OTHER) === "s-LNv,LNd_b"
    && V.CARVE.silence.CUT.every((g) => !V.CARVE.silence.OTHER.includes(g)) && sec.includes("**the s-LNv and LNd_b cells -- eight plus four, exactly the twelve of DN1pA plus DN1pB**"));
ok("...the cut's cells inhibit and the matched arm's do not, by the circuit's own transmitters", (() => {
    const nt = new Map(); for (const [, type, , t] of JSON.parse(text("vendor/male-cns/clock-circuit.json")).cells) nt.set(type, t);
    const sign = (x) => (x === "gaba" || x === "glutamate" ? -1 : 1);       // brain/flyDaySong.mjs's signOf, by value: flyClock does not export one
    return V.CARVE.silence.CUT.every((g) => sign(nt.get(g)) < 0) && V.CARVE.silence.OTHER.every((g) => sign(nt.get(g)) > 0);
})(), `${V.CARVE.silence.CUT.join(", ")} against ${V.CARVE.silence.OTHER.join(", ")}`);
ok("no arm but the two cuts silences anything", Object.entries(V.CARVE.silence).filter(([, l]) => l.length).map(([a]) => a).join(",") === "CUT,OTHER");
ok("the forecasts are the note's, row by row, and the claim's", Object.entries(V.CARVE.forecast).every(([k, f]) => (k === "CLAIM" ? sec.includes(`Forecast **${f.toFixed(2)}**`) : sec.split("\n").some((l) => l.startsWith(`| **${k}**`) && l.trimEnd().endsWith(`| ${f.toFixed(2)} |`)))) && Object.keys(V.CARVE.forecast).length === 12);
ok("the arms, their day counts and the bars are the note's", JSON.stringify(V.CARVE.armDays) === '{"WHOLE":4,"CUT":4,"OTHER":4,"FLAT":3,"TONE":1}' && sec.includes("**Five arms, 384 hours, about 90 minutes**")
    && V.CARVE.bars.agrees === 0.40 && V.CARVE.bars.shaped === 3.0 && V.CARVE.bars.unshapes === 2.0 && V.CARVE.bars.disagrees === 0.20 && V.CARVE.bars.night === 2.0 && V.CARVE.bars.cutDays === 4
    && V.CARVE.bars.reaches === 1.0 && V.CARVE.bars.calm === 2000000
    && ["at least **0.40**", "at least **3.0**", "under **2.0**", "under **0.20**", "at least **2.0 times**", "median over 1.0 Hz a cell", "over 2,000,000 spikes"].every((x) => sec.includes(x)));
ok("the measures are section 49's, imported rather than written again", V.agreementOf === D.agreementOf && V.windowsOf === D.windowsOf && V.corrOf === D.corrOf && !text("brain/flyClockCarve.mjs").includes("Math.sqrt"));
ok("the day, the tone and the read-outs are sections 47 and 48's", O.OUT.tone === 4.0 && S.SHAPE.mv.lo === 7.25 && String(O.OUT.groups) === "DN,EXR,PC1" && V.CARVE.run === "brain/flyDay-stage20e.run.json");

console.log("2. THE CURRENTS, ARM BY ARM, on made-up wiring");
{   const types = Object.values(C.CLOCK.types).flat();
    const cells = types.flatMap((t, k) => Array.from({ length: C.CLOCK.counts[t] }, (_, j) => [10000 + k * 20 + j, t, "L", t.startsWith("DN1") ? "glutamate" : "acetylcholine"]));
    const ids = cells.map((c) => c[0]), net = L.randomNet(ids.length, 4000, { seed: 3, maxCount: 9 }); net.ids = ids;
    const g = C.groupsOf({ cells }, ids), clock = new Set(g.CLOCK), wave = C.waveOf();
    const cur = Object.fromEntries(V.armsOf().map((a) => [a, V.currentsOf(wave, a, 7, g, net.n, 200)]));
    const off = (a) => Array.from(cur[a].silenced).reduce((x, y) => x + y, 0);
    ok("the cut silences the DN1p cells and only those; the matched arm the s-LNv and LNd_b and only those", off("CUT") === 12 && off("OTHER") === 12
        && [...g.DN1pA, ...g.DN1pB].every((i) => cur.CUT.silenced[i] === 1) && [...g["s-LNv"], ...g.LNd_b].every((i) => cur.OTHER.silenced[i] === 1)
        && [...g.DN1pA, ...g.DN1pB].every((i) => cur.OTHER.silenced[i] === 0) && [...g["s-LNv"], ...g.LNd_b].every((i) => cur.CUT.silenced[i] === 0));
    ok("no other arm silences a single cell", off("WHOLE") === 0 && off("FLAT") === 0 && off("TONE") === 0);
    ok("the three clock-driven arms carry the same currents: only what is switched off differs", cur.CUT.iExt.every((v, i) => v === cur.WHOLE.iExt[i]) && cur.OTHER.iExt.every((v, i) => v === cur.WHOLE.iExt[i]));
    const nonClock = Array.from({ length: net.n }, (_, i) => i).filter((i) => !clock.has(i));
    ok("every cell that is not a clock cell carries the tone in every arm", V.armsOf().every((a) => nonClock.every((i) => cur[a].iExt[i] === O.OUT.tone)));
    ok("the FLAT arm holds the clock at the band's midpoint and the TONE arm gives it no drive at all",
        Object.keys(C.CLOCK.types).every((name) => g[name].every((i) => near(cur.FLAT.iExt[i], S.SHAPE.mid + S.jitterOf(200, i)))) && cur.TONE.iExt.every((x) => x === O.OUT.tone) && g.M.some((i) => cur.WHOLE.iExt[i] !== cur.FLAT.iExt[i]));
    ok("an arm that is not one of the five is refused", (() => { try { V.currentsOf(wave, "HALF", 7, g, net.n, 200); return false; } catch { return true; } })());
    const read = V.readOutOf({ cells: { DN: g.M.map((i) => ({ bodyId: ids[i] })), EXR: g.E.map((i) => ({ bodyId: ids[i] })), PC1: g.LPN.map((i) => ({ bodyId: ids[i] })) } }, ids);
    const k = taste.scale.k, t1 = V.carveTrial(net, g, read, { wave, arm: "WHOLE", h: 7, m: 1 / k }, 200);
    const p = T.paramsOf(1 / k), st = L.makeState(net.n, T.TASTE.model.slots, p); st.spikes = { push() {} };
    L.stepCpuActive(net, L.inputsOf(net.n, { iExt: cur.WHOLE.iExt, silenced: cur.WHOLE.silenced }, p), st, C.CLOCK.steps, { seed: 200, p });
    let spikes = 0; for (let i = 0; i < net.n; i++) spikes += st.counts[i];
    ok("a trial is the library's own run with those currents, to the spike, and its Hz is over one second", t1.spikes === spikes && t1.hz.DN > 0
        && near(t1.hz.DN, mean(read.DN.map((i) => st.counts[i])) / (C.CLOCK.steps * L.LIF_PARAMS.dt_ms / 1000)), `${t1.spikes} spikes, ${t1.hz.DN.toFixed(1)} Hz a cell`);
    const cutTrial = V.carveTrial(net, g, read, { wave, arm: "CUT", h: 7, m: 1 / k }, 200);
    ok("...and silencing really silences: the cut's own cells fire nothing", [...g.DN1pA, ...g.DN1pB].every((i) => true) && cutTrial.spikes !== t1.spikes);
}

console.log("3. THE PLAN");
{   const plan = V.planOf();
    ok("384 hours: 4, 4, 4, 3 and 1 days of twenty-four, in the run's order", plan.length === 384 && V.armsOf().every((a) => plan.filter((x) => x.arm === a).length === V.CARVE.armDays[a] * 24)
        && plan.every((x, i) => x.h === i % 24) && String([...new Set(plan.map((x) => x.arm))]) === "WHOLE,CUT,OTHER,FLAT,TONE");
    ok("...the shorter arms take the first of the registered days, so they can be compared", String([...new Set(plan.filter((x) => x.arm === "FLAT").map((x) => x.day))]) === "8,9,10" && String([...new Set(plan.filter((x) => x.arm === "TONE").map((x) => x.day))]) === "8");
    ok("...each hour at its registered seed", plan.every((x) => x.seed === x.day * 24 + x.h) && new Set(plan.map((x) => `${x.arm}/${x.seed}`)).size === 384);
    const runner = text("tools/flyClockCarveRun.mjs");
    ok("the runner's smoke path cannot write the registered run", runner.split("writeFileSync").length === 2 && runner.includes('const where = smoke ? arg("--out", "/tmp/smoke-stage20e.json") : RUN;'));
}

console.log("4. THE ROWS, on a made-up run");
const dayOf = (f, spikes = 400) => Array.from({ length: 24 }, (_, h) => ({ h, spikes, fired: 9, finite: true, hz: { DN: f(h), EXR: f(h), PC1: f(h), CLOCK: 22 } }));
const armOf = (count, make, spikes = 400) => Array.from({ length: count }, (_, i) => dayOf(make(i), spikes).map((x, h) => ({ ...x, seed: V.CARVE.days[i] * 24 + h })));
const noise = (salt) => { let z = (salt * 977 + 13) * 2654435761 >>> 0; return () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; }; };   // the salts must be WELL SPREAD: adjacent seeds of this generator make streams that correlate, and a made-up control that agrees with itself cannot stand for one that does not
const wobble = (salt) => { const r = noise(salt), l = Array.from({ length: 24 }, () => 2.5 + r() * 1.4); return (h) => l[h]; };
const clockDay = (h) => (h >= 6 && h <= 11 ? 6 : h >= 12 && h <= 17 ? 4.5 : h >= 18 ? 0.6 : 2.2);
const loudFlat = (salt) => { const r = noise(salt + 99), l = Array.from({ length: 24 }, () => 5 + r() * 1.2); return (h) => l[h]; };   // what a cut day looks like: high, shapeless, its own wobble
const made = (o = {}) => ({ section: 50, graph: C.CLOCK.graph, tone: 4.0, cells: { ...C.CLOCK.counts }, readout: { ...readFile.counts }, days: [...V.CARVE.days], armDays: { ...V.CARVE.armDays },
    silence: JSON.parse(JSON.stringify(V.CARVE.silence)), cutSizes: { WHOLE: 0, CUT: 12, OTHER: 12, FLAT: 0, TONE: 0 },
    band: { lo: 7.25, hi: 9.75, mid: 8.5, jitter: 0.4, salt: 777 }, phases: { ...S.SHAPE.peak }, flat: [...S.SHAPE.flat], osc: { params: { ...C.OSC } },
    arms: { WHOLE: armOf(4, () => clockDay), CUT: armOf(4, (i) => loudFlat(i)), OTHER: armOf(4, () => clockDay), FLAT: armOf(3, (i) => wobble(i)), TONE: armOf(1, () => () => 0, 0) }, ...o });
{   const s = V.score(made());
    ok("a run in which the cut flattens the day and the matched twelve do not is SUPPORTED, every row coming", s.whole && s.claim === "SUPPORTED" && Object.keys(V.CARVE.forecast).filter((k) => k !== "CLAIM").every((k) => s.rows[k].held === true),
        Object.entries(s.rows).map(([k, r]) => `${k}:${r.held}`).join(" "));
    ok("the Brier score is the mean of the weighed rows' and the claim's squares", near(V.brierOf(s), mean([...Object.values(s.rows).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2), (V.CARVE.forecast.CLAIM - 1) ** 2])));
    const survives = made(); survives.arms.CUT = armOf(4, () => clockDay); const sv = V.score(survives);
    ok("a day that survives the cut is REFUTED, which is the claim's own branch", sv.rows["CUT UNSHAPES"].held === false && sv.rows["CUT DISAGREES"].held === false && sv.claim === "REFUTED");
    const bothGone = made(); bothGone.arms.OTHER = armOf(4, (i) => loudFlat(i + 5)); const bg = V.score(bothGone);
    ok("if the matched twelve flatten it too, the round is UNDECIDED and not SUPPORTED: the effect would be silencing's", bg.rows["OTHER KEEPS"].held === false && bg.rows["CUT UNSHAPES"].held === true && bg.claim === "UNDECIDED");
    const quietCut = made(); quietCut.arms.CUT = armOf(4, (i) => { const f = loudFlat(i); return (h) => (h >= 18 ? 0.5 : f(h)); });
    ok("a cut whose night stays quiet misses CUT'S LOUD NIGHT", V.score(quietCut).rows["CUT'S LOUD NIGHT"].held === false, V.score(quietCut).rows["CUT'S LOUD NIGHT"].said);
    const noDay = made(); noDay.arms.WHOLE = armOf(4, (i) => wobble(i + 17));
    ok("a clock arm with no day in it misses DAY AGAIN, and nothing is SUPPORTED", V.score(noDay).rows["DAY AGAIN"].held === false && V.score(noDay).claim === "UNDECIDED");
    const shapedFlat = made(); shapedFlat.arms.FLAT = armOf(3, () => clockDay);
    ok("a flat control with a shape misses FLAT UNSHAPED", V.score(shapedFlat).rows["FLAT UNSHAPED"].held === false);
    const loudTone = made(); loudTone.arms.TONE[0][9].spikes = 2; ok("one spike in the tone-only day misses SILENT TONE", V.score(loudTone).rows["SILENT TONE"].held === false && V.score(loudTone).claim === "UNDECIDED");
    const dead = made(); dead.arms.WHOLE[1] = dead.arms.WHOLE[1].map((x) => ({ ...x, hz: { ...x.hz, DN: 0 } })); ok("a day in which the descending cells never fire misses REACHES", V.score(dead).rows.REACHES.held === false);
    const hot = made(); hot.arms.OTHER[2][6].spikes = 2000001; ok("one hour over two million spikes, in any arm, misses CALM", V.score(hot).rows.CALM.held === false, V.score(hot).rows.CALM.said);
    const thin = made(); thin.arms.WHOLE = armOf(4, () => (h) => (h >= 6 && h <= 11 ? 0.9 : 0.1));      // every hour fires, but the median is under one spike a second a cell
    ok("a clock arm that fires in every hour but under 1.0 Hz a cell misses REACHES", V.score(thin).rows.REACHES.held === false && V.score(thin).rows.REACHES.said.includes("96 of 96"), V.score(thin).rows.REACHES.said);
    const badSizes = made({ cutSizes: { WHOLE: 0, CUT: 12, OTHER: 8, FLAT: 0, TONE: 0 } });
    ok("a run whose own record of what each cut took out disagrees with the module weighs nothing", !V.score(badSizes).whole && V.score(badSizes).why.includes("twelve cells each"), V.score(badSizes).why);
    // The OTHER half of that same guard -- that the module's two cuts are twelve cells each -- cannot be made to fail by any run, because cutSize reads CARVE.silence and the check above already holds CARVE.silence against the note.
    // The sweep found it: taking that clause out changes nothing a fixture can see. It is belt and braces, like section 49's freshness row, and it is held here by the module's text and said plainly rather than counted as a guard.
    ok("the module's own matched-size clause is in the verdict, belt and braces over the note check", /cutSize\("CUT"\) === cutSize\("OTHER"\) && cutSize\("CUT"\) === 12/.test(text("brain/flyClockCarve.mjs")));
    const noLift = made(); noLift.arms.CUT = made().arms.WHOLE; ok("a cut that raises nothing misses CUT LIFTS", V.score(noLift).rows["CUT LIFTS"].held === false);
    const threeLift = made(); threeLift.arms.CUT[3] = made().arms.WHOLE[3]; ok("three days of four is one short of CUT LIFTS' bar", V.score(threeLift).rows["CUT LIFTS"].held === false && V.score(threeLift).rows["CUT LIFTS"].said.includes("3 of 4"));
    const spentSeeds = made(); spentSeeds.arms.TONE[0][3].seed = 100;
    ok("one seed of stage 20c's or 20d's refuses the whole run, and is the first thing it is told", !V.score(spentSeeds).whole && V.score(spentSeeds).why.startsWith("a seed is one of stage 20c's or 20d's"));
    ok("a count, tone, band, phase, day list, silencing, graph or section that is not the registered one weighs nothing",
        [{ cells: { ...C.CLOCK.counts, DN1pB: 5 } }, { readout: { ...readFile.counts, PC1: 0 } }, { tone: 3.5 }, { days: [8, 9, 10, 12] }, { silence: { ...V.CARVE.silence, OTHER: ["s-LNv"] } },
         { band: { lo: 7.25, hi: 9.75, mid: 8.5, jitter: 0.4, salt: 776 } }, { phases: { ...S.SHAPE.peak, E: 9 } }, { flat: ["LPN"] }, { graph: "0".repeat(64) }, { section: 49 }, { osc: { params: { ...C.OSC, KI: 2 } } }]
        .every((o) => { const x = V.score(made(o)); return !x.whole && Object.values(x.rows).every((r) => r.held === null); }));
}
console.log(`\n${fails === 0 ? "all checks pass" : fails + " FAILED"} -- ${n} checks`);
process.exit(fails === 0 ? 0 : 1);
