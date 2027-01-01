// WebGLEngine/tools/ship/flyClockOut-selfcheck.mjs -- STAGE 20c (brain/FLY_DAY_DEMO_WIP.md section 48): THE CLOCK'S READ-OUT. Holds brain/flyClockOut.mjs and vendor/male-cns/readout-cells.json:
// the read-out cells are the annotation table's own, from the same file the clock cells came from; the tone is on every cell that is not a clock cell and on nothing else; the TONE arm really has no clock drive; the FLAT arm really is flat;
// the cut silences only the DN1p cells; and each of 48.4's nine rows turns on its own number, with no row counting peaks (47.5 showed a peak-counting rule is passed by a flat day).
// Broken on copies, 2027-01-01, 29 ways, each caught: the tone dropped, changed, or put on the clock's cells too; the TONE arm given the clock's day; the FLAT arm given it; the cut's silencing dropped or widened; a read-out group dropped
//   or renamed; the seed rule; the arm or hour order; the day count; the windows; REACHES' bar and its every-hour part; CALM's bar; MOVES' bar; EVENING's window; NOT FLAT's bar and its second half; CUT LIFTS' direction; SHAPED's groups;
//   the integrity check; the claim's REFUTED branch and the claim loosened; a row made to count peaks; and the second a trial counts in.
//   Three of those went unnoticed on the first sweep and the gate was mended for them: dropping or renaming a read-out moved the gate's own fixtures with it (the three are now named and ordered against the note and the extract), and the trial's
//   second was checked on read-out cells that fired no spikes, where any divisor gives nought (it now reads cells that fire).
// NOT MEASURED here: the recorded trials (they need his 166,700-cell graph, which is not in the tree), nor any living fly. Sections 46 and 47's code is held by their own gates and is not re-checked.
//
// Run: node tools/ship/flyClockOut-selfcheck.mjs      about 25 seconds
"use strict";
import fs from "node:fs";
import * as O from "../../brain/flyClockOut.mjs";
import * as S from "../../brain/flyClockShape.mjs";
import * as C from "../../brain/flyClock.mjs";
import * as L from "../../brain/lifShiuWgsl.mjs";
import * as T from "../../brain/flyTaste.mjs";
let n = 0, fails = 0; const ok = (what, c, d = "") => { n++; console.log(`${c ? "  PASS  " : "  FAIL  "}${what}${d !== "" ? "  -- " + d : ""}`); if (!c) fails++; };
const ENG = new URL("../../", import.meta.url), text = (f) => fs.readFileSync(new URL(f, ENG), "utf8"), mean = (l) => l.reduce((s, x) => s + x, 0) / l.length;
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));
const taste = JSON.parse(text("vendor/male-cns/taste-circuit.json")), clockFile = JSON.parse(text("vendor/male-cns/clock-circuit.json")), readFile = JSON.parse(text("vendor/male-cns/readout-cells.json"));
const wave = C.waveOf();

console.log("1. THE CELLS AND THE NOTE'S CHOICES");
const note = text("brain/FLY_DAY_DEMO_WIP.md"), sec = note.slice(note.indexOf("\n## 48. "), note.indexOf("\n### 48.5") > 0 ? note.indexOf("\n### 48.5") : undefined);
ok("the read-outs are the three the note names, by name and in order", String(O.OUT.groups) === "DN,EXR,PC1" && sec.includes("**DN** the descending neurons, **EXR** the ExR cells, **PC1** the pC1 cells")
    && String(Object.keys(readFile.cells)) === "DN,EXR,PC1" && String(readFile.rules.map((r) => r.group)) === "DN,EXR,PC1");
ok("the read-out cells come from the same annotation file the clock cells came from", readFile.sources.annotations === clockFile.sources.annotations && /^[0-9a-f]{64}$/.test(readFile.sources.annotations));
ok("...by the table's own fields, as the extract's rules say, and every cell belongs to one read-out", String(readFile.rules.map((r) => `${r.group}:${r.field}:${r.value}`)) === "DN:superclass:descending_neuron,EXR:type:ExR,PC1:type:pC1"
    && new Set(O.OUT.groups.flatMap((g) => readFile.cells[g].map((c) => c.bodyId))).size === O.OUT.groups.reduce((a, g) => a + readFile.cells[g].length, 0));
ok("...and each group's count is the file's own count, with every row carrying a body id", O.OUT.groups.every((g) => readFile.counts[g] === readFile.cells[g].length && readFile.cells[g].every((c) => Number.isInteger(c.bodyId))),
    O.OUT.groups.map((g) => `${g} ${readFile.counts[g]}`).join(", "));
ok("the descending cells are all of that superclass and nothing else is", readFile.cells.DN.every((c) => c.superclass === "descending_neuron") && readFile.cells.EXR.every((c) => c.type.startsWith("ExR")) && readFile.cells.PC1.every((c) => c.type.startsWith("pC1")));
ok("the forecasts are the note's, row by row, and the claim's", Object.entries(O.OUT.forecast).every(([k, f]) => (k === "CLAIM" ? sec.includes(`Forecast **${f.toFixed(2)}**`) : sec.split("\n").some((l) => l.startsWith(`| **${k}**`) && l.trimEnd().endsWith(`| ${f.toFixed(2)} |`)))) && Object.keys(O.OUT.forecast).length === 10);
ok("the tone, the arms, the days and the bars are the note's", sec.includes("**The tone is 4.0 mV on every cell that is not a clock cell**") && sec.includes("**Four arms, three days each, 24 hours each: 288 hours.**")
    && O.OUT.tone === 4.0 && O.OUT.days === 3 && String(O.OUT.arms) === "WHOLE,CUT,FLAT,TONE" && O.OUT.bars.calm === 2000000 && O.OUT.bars.moves === 1.5 && O.OUT.bars.flatSwing === 1.25 && O.OUT.bars.reaches === 1.0 && O.OUT.bars.days === 3);
ok("the windows are the note's hours, and they name every hour of a day once", sec.includes("**morning** is ZT 0 to 5, its **middle** ZT 6 to 11, its **evening** ZT 12 to 17")
    && String(Object.values(O.OUT.windows).flat()) === "0,5,6,11,12,17" && Array.from({ length: 18 }, (_, h) => O.windowOf(h)).filter((w) => w === "night").length === 0 && O.windowOf(20) === "night");
ok("the clock's day, band, jitter and weight are sections 46 and 47's, not copies", S.SHAPE.mv.lo === 7.25 && S.SHAPE.mv.hi === 9.75 && S.SHAPE.mid === 8.5 && S.SHAPE.jitter === 0.4 && C.CLOCK.steps === 10000 && C.CLOCK.hours === 24 && O.OUT.run === "brain/flyDay-stage20c.run.json");
ok("no row of this section counts peaks, and the note says why", !sec.includes("a peak hour in both windows") && sec.includes("**no row here counts peaks**") && !text("brain/flyClockOut.mjs").includes("isPeak"));

console.log("2. THE CURRENTS, ARM BY ARM");
{   const net = L.randomNet(400, 9000, { seed: 11, maxCount: 12 }); net.ids = Array.from({ length: 400 }, (_, i) => 5000 + i);
    const types = Object.values(C.CLOCK.types).flat(), cells = types.flatMap((t, k) => [[5000 + 2 * k, t, "L", "acetylcholine"], [5001 + 2 * k, t, "R", t.startsWith("DN1") ? "glutamate" : "acetylcholine"]]);
    const g = C.groupsOf({ cells }, net.ids), clock = new Set(g.CLOCK);
    const read = O.readOutOf({ cells: { DN: [{ bodyId: 5300 }, { bodyId: 5301 }], EXR: [{ bodyId: 5310 }], PC1: [{ bodyId: 5320 }, { bodyId: 99999 }] } }, net.ids);
    ok("a read-out cell the graph does not hold is dropped and counted", read.DN.length === 2 && read.PC1.length === 1 && read.missing.PC1 === 1 && read.missing.DN === 0);
    const W = O.currentsOf(wave, "WHOLE", 3, g, net.n, 5), F = O.currentsOf(wave, "FLAT", 3, g, net.n, 5), Tn = O.currentsOf(wave, "TONE", 3, g, net.n, 5), Cu = O.currentsOf(wave, "CUT", 3, g, net.n, 5);
    const nonClock = Array.from({ length: net.n }, (_, i) => i).filter((i) => !clock.has(i));
    ok("every cell that is not a clock cell carries the tone, in every arm", [W, F, Tn, Cu].every((x) => nonClock.every((i) => x.iExt[i] === O.OUT.tone)));
    ok("...and in the WHOLE arm every clock cell carries its group's day plus its jitter, and no tone", Object.keys(C.CLOCK.types).every((name) => g[name].every((i) => near(W.iExt[i], S.groupMv(wave, name, 3) + S.jitterOf(5, i)))) && g.CLOCK.every((i) => W.iExt[i] !== O.OUT.tone));
    ok("the TONE arm gives the clock's cells the tone and nothing else: no clock drive at all", g.CLOCK.every((i) => Tn.iExt[i] === O.OUT.tone) && Tn.iExt.every((x) => x === O.OUT.tone));
    ok("the FLAT arm holds every clock group at the band's midpoint, jitter and all", Object.keys(C.CLOCK.types).every((name) => g[name].every((i) => near(F.iExt[i], S.SHAPE.mid + S.jitterOf(5, i)))) && g.M.some((i) => F.iExt[i] !== W.iExt[i]));
    ok("only the cut silences, and only the DN1p cells", Cu.silenced.reduce((a, x) => a + x, 0) === g.DN1P.length && g.DN1P.every((i) => Cu.silenced[i] === 1) && [W, F, Tn].every((x) => x.silenced.every((v) => v === 0)));
    ok("the cut's currents are the whole's to the millivolt", Cu.iExt.every((v, i) => v === W.iExt[i]));
    ok("an arm that is not one of the four registered is refused", (() => { try { O.currentsOf(wave, "HALF", 3, g, net.n, 5); return false; } catch { return true; } })());
    const k = taste.scale.k, t1 = O.outTrial(net, g, read, { wave, arm: "WHOLE", h: 3, m: 1 / k }, 5);
    const p = T.paramsOf(1 / k), st = L.makeState(net.n, T.TASTE.model.slots, p); st.spikes = { push() {} };
    L.stepCpuActive(net, L.inputsOf(net.n, { iExt: W.iExt, silenced: W.silenced }, p), st, C.CLOCK.steps, { seed: 5, p });
    let spikes = 0; for (let i = 0; i < net.n; i++) spikes += st.counts[i];
    ok("a trial is the library's own run with those currents, to the spike", t1.spikes === spikes && t1.finite && t1.spikes > 0);
    const readFire = O.readOutOf({ cells: { DN: g.M.map((i) => ({ bodyId: net.ids[i] })), EXR: g.E.map((i) => ({ bodyId: net.ids[i] })), PC1: g.DN1P.map((i) => ({ bodyId: net.ids[i] })) } }, net.ids);
    const t2 = O.outTrial(net, g, readFire, { wave, arm: "WHOLE", h: 3, m: 1 / k }, 5);      // read-out cells that really fire, so a wrong second cannot hide
    ok("...and a read-out's Hz is its cells' mean over the second the steps make", t2.hz.DN > 0 && near(t2.hz.DN, mean(readFire.DN.map((i) => st.counts[i])) / (C.CLOCK.steps * L.LIF_PARAMS.dt_ms / 1000)) && near(C.CLOCK.steps * L.LIF_PARAMS.dt_ms / 1000, 1),
        `${t2.hz.DN.toFixed(1)} Hz a cell over ${(C.CLOCK.steps * L.LIF_PARAMS.dt_ms / 1000).toFixed(1)} s`);
}

console.log("3. THE PLAN, AND WHAT THE RUNNER MAY WRITE");
{   const runner = text("tools/flyClockOutRun.mjs");
    ok("the runner's smoke path cannot write the registered run: it writes where --out says", runner.includes('const where = smoke ? arg("--out", "/tmp/smoke-stage20c.json") : RUN;') && runner.split("writeFileSync").length === 2
        && runner.includes('const smoke = process.argv.includes("--smoke");'));
    ok("...and it is only ever one hour of each arm, never a day of them", runner.includes("planOf().filter((x) => !smoke || (x.day === 0 && x.h === 0))"));
}
{   const plan = O.planOf();
    ok("288 hours: four arms of three days of twenty-four, in the run's order", plan.length === 288 && plan.every((x, i) => x.h === i % 24 && x.day === Math.floor(i / 24) % 3 && x.arm === O.OUT.arms[Math.floor(i / 72)]));
    ok("...each at its registered seed", plan.every((x) => x.seed === x.day * 24 + x.h) && new Set(plan.map((x) => `${x.arm}/${x.seed}`)).size === 288);
}

console.log("4. THE ROWS, on a made-up run");
const hour = (h, seed, spikes, dn, exr = dn, pc1 = dn) => ({ h, seed, spikes, fired: 9, finite: true, hz: { DN: dn, EXR: exr, PC1: pc1, CLOCK: 24 } });
const dayOf = (s, f, spikes = 500) => Array.from({ length: 24 }, (_, h) => hour(h, s * 24 + h, spikes === 0 ? 0 : spikes + h, ...[f(h)].flat()));   // spikes 0 means a silent hour, which is what the tone-only arm must be
const eve = (h) => (h >= 12 && h <= 17 ? 4 + h / 100 : 2), flat = () => 2.5, zero = () => 0;
const made = (o = {}) => ({ section: 48, graph: C.CLOCK.graph, tone: 4.0, cells: { ...C.CLOCK.counts }, readout: { ...readFile.counts }, readoutMissing: { DN: 0, EXR: 0, PC1: 0 },
    band: { lo: 7.25, hi: 9.75, mid: 8.5, jitter: 0.4, salt: 777 }, phases: { ...S.SHAPE.peak }, flat: [...S.SHAPE.flat], osc: { params: { ...C.OSC } },
    arms: { WHOLE: [0, 1, 2].map((s) => dayOf(s, eve)), CUT: [0, 1, 2].map((s) => dayOf(s, (h) => eve(h) * 1.3)), FLAT: [0, 1, 2].map((s) => dayOf(s, flat)), TONE: [0, 1, 2].map((s) => dayOf(s, zero, 0)) }, ...o });
{   const s = O.score(made());
    ok("a run whose output peaks in the evening, over a silent tone, is SUPPORTED, every row coming", s.whole && s.claim === "SUPPORTED" && Object.keys(O.OUT.forecast).filter((k) => k !== "CLAIM").every((k) => s.rows[k].held === true),
        Object.entries(s.rows).map(([k, r]) => `${k}:${r.held}`).join(" "));
    ok("the Brier score is the mean of the weighed rows' and the claim's squares", near(O.brierOf(s), mean([...Object.values(s.rows).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2), (O.OUT.forecast.CLAIM - 1) ** 2])));
    const loudTone = made(); loudTone.arms.TONE[1][5].spikes = 7; const st = O.score(loudTone);
    ok("one spike in the tone-only arm misses SILENT TONE, and nothing can be SUPPORTED", st.rows["SILENT TONE"].held === false && st.claim !== "SUPPORTED" && st.rows["SILENT TONE"].said.includes("7"));
    const dead = made(); dead.arms.WHOLE = [0, 1, 2].map((s2) => dayOf(s2, (h) => (h === 8 ? 0 : eve(h)))); const sd = O.score(dead);
    ok("a single hour in which the descending cells are silent misses REACHES, and the claim is REFUTED", sd.rows.REACHES.held === false && sd.claim === "REFUTED");
    const thin = made(); thin.arms.WHOLE = [0, 1, 2].map((s2) => dayOf(s2, (h) => (h >= 12 && h <= 17 ? 0.9 : 0.5)));
    ok("...and so does a median under 1.0 Hz a cell, even with every hour firing", O.score(thin).rows.REACHES.held === false && O.score(thin).rows.REACHES.said.includes("Hz a cell"));
    const hot = made(); hot.arms.CUT[2][3].spikes = O.OUT.bars.calm + 1; ok("one hour over two million spikes, in any arm, misses CALM", O.score(hot).rows.CALM.held === false);
    const still = made(); still.arms.WHOLE = [0, 1, 2].map((s2) => dayOf(s2, (h) => (h >= 12 && h <= 17 ? 2.6 : 2.5))); const ss = O.score(still);
    ok("a day that barely moves misses MOVES and NOT FLAT, and is REFUTED", ss.rows.MOVES.held === false && ss.rows["NOT FLAT"].held === false && ss.claim === "REFUTED");
    const morn = made(); morn.arms.WHOLE = [0, 1, 2].map((s2) => dayOf(s2, (h) => (h <= 5 ? 4 : 2)));
    ok("a day whose output peaks in the morning misses EVENING but keeps MOVES", O.score(morn).rows.EVENING.held === false && O.score(morn).rows.MOVES.held === true && O.score(morn).claim === "UNDECIDED");
    const alsoFlat = made(); alsoFlat.arms.FLAT = [0, 1, 2].map((s2) => dayOf(s2, eve));
    ok("a flat control with the same shape misses NOT FLAT, which is 47.5's lesson", O.score(alsoFlat).rows["NOT FLAT"].held === false && O.score(alsoFlat).claim === "UNDECIDED");
    const noLift = made(); noLift.arms.CUT = made().arms.WHOLE; ok("a cut that raises nothing misses CUT LIFTS", O.score(noLift).rows["CUT LIFTS"].held === false);
    const apart = made(); apart.arms.WHOLE = [0, 1, 2].map((s2) => dayOf(s2, (h) => [eve(h), h <= 5 ? 9 : 1, eve(h)]));
    ok("a read-out that peaks in another window misses SHAPED, the rest standing", O.score(apart).rows.SHAPED.held === false && O.score(apart).rows.EVENING.held === true);
    const two = made(); two.arms.WHOLE[2] = dayOf(2, flat); ok("two days of three is one short of every day-counting bar", O.score(two).rows.MOVES.held === false && O.score(two).rows.EVENING.held === false);
    ok("a count, tone, band, phase, graph or section that is not the registered one weighs nothing", [{ cells: { ...C.CLOCK.counts, LNd_c: 5 } }, { readout: { ...readFile.counts, DN: 0 } }, { tone: 5 }, { band: { lo: 7.25, hi: 9.75, mid: 8.5, jitter: 0.5, salt: 777 } },
        { phases: { ...S.SHAPE.peak, M: 1 } }, { flat: ["LPN"] }, { graph: "0".repeat(64) }, { section: 47 }, { osc: { params: { ...C.OSC, ks: 1 } } }].every((o) => { const x = O.score(made(o)); return !x.whole && x.claim === "UNDECIDED" && Object.values(x.rows).every((r) => r.held === null); }));
    const wrongSeed = made(); wrongSeed.arms.FLAT[0][9].seed += 1; const shortArm = made(); shortArm.arms.CUT = shortArm.arms.CUT.slice(0, 2); const gone = made(); delete gone.arms.TONE;
    ok("...and so does a wrong seed, a missing day or a missing arm", [wrongSeed, shortArm, gone].every((r) => !O.score(r).whole));
}
console.log(`\n${fails === 0 ? "all checks pass" : fails + " FAILED"} -- ${n} checks`);
process.exit(fails === 0 ? 0 : 1);
