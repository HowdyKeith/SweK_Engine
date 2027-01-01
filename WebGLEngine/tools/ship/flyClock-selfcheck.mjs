// WebGLEngine/tools/ship/flyClock-selfcheck.mjs -- STAGE 20 (brain/FLY_DAY_DEMO_WIP.md section 46): THE DAY'S CLOCK. Holds brain/flyClock.mjs, the names in vendor/male-cns/clock-circuit.json and the rows
// tools/flyClockRun.mjs reads: the oscillator's five slopes are what hand arithmetic gives, its period is what a known wave's is, the day's phases are the registered hours, the trial is a steady current and
// not a rate, silencing stops output and not spikes, and each row turns on its own number.
// Broken on copies, 2026-12-31, 28 ways, each caught: a slope's sign; the Hill term's exponent; the repression inverted; the transient kept; the peak rule loosened to >=; the wave unscaled or not started at its peak;
//   a group's phase moved an hour; the mV band widened; iExt put in as a rate; silencing dropped or made to stop spikes too; the seed rule; the windows moved; the peak-hour rule made non-cyclic; the ratio against the
//   higher peak; the ladder's bar; the calm rung taken as the first; and every row's bar and the claim loosened.
// NOT MEASURED here: the recorded trials themselves (they need his 166,700-cell graph, which is not in the tree), nor any living fly, nor whether Goldbeter's table is what the 1995 paper prints (46.1 says where it came from).
//
// Run: node tools/ship/flyClock-selfcheck.mjs      about 20 seconds
"use strict";
import fs from "node:fs";
import * as C from "../../brain/flyClock.mjs";
import * as L from "../../brain/lifShiuWgsl.mjs";
import * as T from "../../brain/flyTaste.mjs";
let n = 0, fails = 0; const ok = (what, c, d = "") => { n++; console.log(`${c ? "  PASS  " : "  FAIL  "}${what}${d !== "" ? "  -- " + d : ""}`); if (!c) fails++; };
const ENG = new URL("../../", import.meta.url), text = (f) => fs.readFileSync(new URL(f, ENG), "utf8"), near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));
const B = C.CLOCK.bars, file = JSON.parse(text(C.CLOCK.file)), taste = JSON.parse(text("vendor/male-cns/taste-circuit.json")), mean = (l) => l.reduce((s, x) => s + x, 0) / l.length;

console.log("1. THE CELLS AND THE NOTE");
const by = {}; for (const [, t] of file.cells) by[t] = (by[t] || 0) + 1;
ok("52 clock cells in the ten registered types, in the counts the note names", file.cells.length === 52 && Object.entries(C.CLOCK.counts).every(([t, k]) => by[t] === k) && Object.keys(by).length === 10 && new Set(file.cells.map((c) => c[0])).size === 52);
ok("...read off the release's own two tables, the ones the taste round hashed", file.sources.annotations === taste.sources.annotations.sha256 && file.sources.neurotransmitters === taste.sources.neurotransmitters.sha256 && C.CLOCK.graph === taste.graph.sha256 && C.CLOCK.bodies === taste.graph.bodies);
ok("every DN1 is glutamate (so it inhibits under 31.2's rule) and every LNd, 5th and s-LNv acetylcholine", file.cells.filter((c) => c[1].startsWith("DN1")).every((c) => T.signOf(c[3]) < 0) && file.cells.filter((c) => /^(LNd_|5thsLNv|s-LNv)/.test(c[1])).every((c) => T.signOf(c[3]) > 0) && file.cells.some((c) => c[1] === "l-LNv"));
const note = text("brain/FLY_DAY_DEMO_WIP.md"), sec = note.slice(note.indexOf("\n## 46. "), note.indexOf("\n### 46.5") > 0 ? note.indexOf("\n### 46.5") : undefined);
ok("the forecasts are the note's, row by row, and the claim's", Object.entries(C.CLOCK.forecast).every(([k, f]) => (k === "CLAIM" ? sec.includes(`forecast **${f.toFixed(2)}**. **SUPPORTED** if`) : sec.split("\n").some((l) => l.startsWith(`| **${k}**`) && l.trimEnd().endsWith(`| ${f.toFixed(2)} |`)))) && Object.keys(C.CLOCK.forecast).length === 12);
ok("so are the mV band, the phases, the ladder, the bars and the seeds", ["**lo = 6.0 mV and hi = 9.0 mV**", "M peaks at ZT 0 (dawn), E at ZT 10, DN1P at ZT 7", "×2, ×4, ×8 and ×16", "at most 0.75 of the lower", "`s * 24 + h`", "77,453"].every((x) => sec.includes(x))
    && C.CLOCK.mv.lo === 6 && C.CLOCK.mv.hi === 9 && C.CLOCK.peak.M === 0 && C.CLOCK.peak.E === 10 && C.CLOCK.peak.DN1P === 7 && String(C.CLOCK.ladder) === "2,4,8,16" && B.siesta === 0.75 && B.runaway === 77453 && C.seedOf(3, 5) === 77);
ok("the oscillator's 18 parameters and its start are the note's", Object.keys(C.OSC).length === 18 && [["vs", 0.76], ["vm", 0.65], ["Km", 0.5], ["ks", 0.38], ["vd", 0.95], ["Kd", 0.2], ["k1", 1.9], ["k2", 1.3], ["V1", 3.2], ["V2", 1.58], ["V3", 5], ["V4", 2.5], ["K1", 2], ["K2", 2], ["K3", 2], ["K4", 2], ["KI", 1], ["n", 4]].every(([k, v]) => C.OSC[k] === v)
    && String(C.OSC_START) === "0.1,0.25,0.25,0.25,0.25" && C.OSC_STEP === 0.001 && C.OSC_SETTLE === 48 && sec.includes("vs 0.76, vm 0.65"));

console.log("2. THE OSCILLATOR");
{   const y = [0.4, 0.5, 0.6, 0.7, 0.8], p = C.OSC, mm = (V, K, x) => V * x / (K + x), s = C.slopes(y, p);
    const hand = [p.vs * p.KI ** p.n / (p.KI ** p.n + y[4] ** p.n) - mm(p.vm, p.Km, y[0]), p.ks * y[0] - mm(p.V1, p.K1, y[1]) + mm(p.V2, p.K2, y[2]),
        mm(p.V1, p.K1, y[1]) - mm(p.V2, p.K2, y[2]) - mm(p.V3, p.K3, y[2]) + mm(p.V4, p.K4, y[3]),
        mm(p.V3, p.K3, y[2]) - mm(p.V4, p.K4, y[3]) - mm(p.vd, p.Kd, y[3]) - p.k1 * y[3] + p.k2 * y[4], p.k1 * y[3] - p.k2 * y[4]];
    ok("the five slopes are what the equations give by hand", s.length === 5 && s.every((x, i) => near(x, hand[i])), s.map((x) => x.toFixed(4)).join(" "));
    ok("...and more nuclear PER represses the gene", C.slopes([0.4, 0.5, 0.6, 0.7, 3], p)[0] < s[0] && C.slopes([0.4, 0.5, 0.6, 0.7, 0], p)[0] > s[0]);
    const mass = C.slopes(y, p); ok("the nuclear form's gain is the cytosolic one's loss, to the term", near(mass[4], p.k1 * y[3] - p.k2 * y[4]) && mass[4] !== 0);
}
{   const at = Array.from({ length: 1200 }, (_, i) => i * 0.1), pn = at.map((t) => 2 + Math.sin(2 * Math.PI * t / 7));
    const r = C.periodOf({ pn, at }); ok("the period of a known wave is its own, and the swing is its span", near(r.period, 7, 2e-2) && near(r.swing, 2, 1e-2) && r.peaks >= 16, `${r.period.toFixed(3)} h over ${r.peaks} peaks`);
    ok("a wave with no peak has no period", C.periodOf({ pn: at.map((t) => t), at }).period === null);
}
const wave = C.waveOf();
ok("the ported oscillator keeps a day, and its own wave is that long", wave !== null && wave.period > 20 && wave.period < 28 && Math.abs(wave.u.length * 0.01 - wave.period) < 0.02, wave && `${wave.period.toFixed(3)} h, ${wave.u.length} samples`);
ok("its wave runs 0 to 1 and starts at its peak", wave.u[0] === 1 && Math.min(...wave.u) === 0 && wave.u.every((x) => x >= 0 && x <= 1) && wave.u[1] < 1 && wave.u[wave.u.length - 1] < 1);
ok("the transient is thrown away: the kept samples start at hour 0 after it, and the 48 h before it are gone", (() => { const w = C.pnOf(C.OSC, { hours: 2, every: 1 }), none = C.pnOf(C.OSC, { hours: 2, every: 1, settle: 0 }); return w.at[0] === 0 && String(w.at) === "0,1,2" && !near(w.pn[0], none.pn[0], 1e-3); })());
{   const day = C.dayOf(wave), peakAt = (g) => day[g].indexOf(Math.max(...day[g]));
    ok("each group's depolarisation peaks at its registered hour", Object.keys(C.CLOCK.peak).every((g) => peakAt(g) === C.CLOCK.peak[g]), Object.keys(C.CLOCK.peak).map((g) => `${g} ZT${peakAt(g)}`).join(" "));
    ok("...inside the registered band, and it moves over the day", Object.values(day).every((l) => l.length === 24 && l.every((x) => x >= C.CLOCK.mv.lo - 1e-9 && x <= C.CLOCK.mv.hi + 1e-9)) && near(Math.max(...day.M), 9, 1e-9) && Math.min(...day.M) < 6.1 && Math.max(...day.E) - Math.min(...day.E) > 2.5);
    ok("...and E's day is M's, moved by the ten hours between their peaks", day.E.every((x, h) => near(x, day.M[(h - 10 + 24) % 24 + 0] === undefined ? x : day.M[((h - 10) % 24 + 24) % 24], 2e-2)), `${day.E[10].toFixed(2)} against ${day.M[0].toFixed(2)}`);
}

console.log("3. THE TRIAL, on made-up wiring");
{   const net = L.randomNet(300, 6000, { seed: 7, maxCount: 20 }); net.ids = Array.from({ length: 300 }, (_, i) => 2000 + i);
    const types = Object.entries(C.CLOCK.types).flatMap(([, l]) => l), made = { cells: types.flatMap((t, k) => [[2000 + 2 * k, t, "L", "acetylcholine"], [2001 + 2 * k, t, "R", t.startsWith("DN1") ? "glutamate" : "acetylcholine"]]) };
    const g = C.groupsOf(made, net.ids);
    ok("the groups are the registered types' cells, and CLOCK is all of them", Object.entries(C.CLOCK.types).every(([name, l]) => g[name].length === 2 * l.length) && g.CLOCK.length === 2 * types.length && g.CLOCK.every((x, i, a) => i === 0 || a[i - 1] < x));
    ok("a cell of the file that is not in the graph is refused", (() => { try { C.groupsOf({ cells: [[9, "s-LNv", "L", "acetylcholine"]] }, net.ids); return false; } catch { return true; } })());
    const k = taste.scale.k, mv = Object.fromEntries(Object.keys(C.CLOCK.peak).map((x) => [x, 9])), t1 = C.clockTrial(net, g, { mv, silence: [], m: 1 / k }, 5);
    const p = T.paramsOf(1 / k), iExt = new Float64Array(net.n); for (const x of Object.keys(C.CLOCK.peak)) for (const i of g[x]) iExt[i] = 9;
    const st = L.makeState(net.n, T.TASTE.model.slots, p); st.spikes = { push() {} }; L.stepCpuActive(net, L.inputsOf(net.n, { iExt }, p), st, C.CLOCK.steps, { seed: 5, p });
    let spikes = 0; for (let i = 0; i < net.n; i++) spikes += st.counts[i];
    ok("a trial is the library's own run with that steady current, to the spike", t1.spikes === spikes && t1.spikes > 0 && t1.counts.M.every((x, i) => x === st.counts[g.M[i]]) && t1.finite, `${t1.spikes} spikes`);
    const flat = C.clockTrial(net, g, { mv: Object.fromEntries(Object.keys(mv).map((x) => [x, 0])), silence: [], m: 1 / k }, 5);
    ok("...and without the current nothing fires, so it is the current that drives it", flat.spikes === 0);
    {   // a net built by hand so that silencing has somewhere to show: the four DN1P cells are the only ones driven, and they alone reach the LPN cells
        const cells = made.cells, who = Object.fromEntries(cells.map(([b], i) => [b, i]));
        const pre = [], post = [], cnt = []; for (const [b, t] of cells) if (t.startsWith("DN1p")) for (const [b2, t2] of cells) if (t2.startsWith("LPN")) { pre.push(who[b]); post.push(who[b2]); cnt.push(80); }
        const one = L.buildNet(cells.length, pre, post, cnt); one.ids = cells.map((c) => c[0]);
        const g2 = C.groupsOf({ cells }, one.ids), only = Object.fromEntries(Object.keys(C.CLOCK.peak).map((x) => [x, x === "DN1P" ? 9 : 0]));
        const loud = C.clockTrial(one, g2, { mv: only, silence: [], m: 4 / k }, 5), quiet = C.clockTrial(one, g2, { mv: only, silence: ["DN1P"], m: 4 / k }, 5);
        ok("silencing a group stops what it sends and not what it fires", mean(loud.counts.DN1P) > 0 && mean(quiet.counts.DN1P) === mean(loud.counts.DN1P) && mean(loud.counts.LPN) > 0 && mean(quiet.counts.LPN) === 0,
            `the LPN cells fired ${mean(loud.counts.LPN)} times a cell, and ${mean(quiet.counts.LPN)} with the DN1 cells silenced, which themselves fired ${mean(loud.counts.DN1P)} either way`);
    }
    const cut = C.clockTrial(net, g, { mv, silence: ["DN1P"], m: 1 / k }, 5);
    ok("...and a silenced group's own cells are untouched on the real-shaped net too", mean(cut.counts.DN1P) === mean(t1.counts.DN1P) && cut.counts.DN1P.length === g.DN1P.length);
    const heavy = C.clockTrial(net, g, { mv, silence: [], m: 4 / k }, 5); ok("a heavier synapse is a different run", heavy.spikes !== t1.spikes);
    const W = Array.from({ length: 300 }, () => new Float64Array(300)), IN = new Float64Array(300);
    for (let i = 0; i < 300; i++) for (let e = net.rowPtr[i]; e < net.rowPtr[i + 1]; e++) { W[i][net.col[e]] += net.cnt[e]; IN[net.col[e]] += Math.abs(net.cnt[e]); }
    let slow = 0; for (const a of g.DN1P) for (let x = 0; x < 300; x++) for (const e of g.E) slow += W[a][x] * W[x][e] / (IN[x] || 1);
    ok("the two-step sum with signs, and the straight one, are the slow sums", near(C.twoStep(net, g.DN1P, g.E), slow) && slow !== 0 && C.direct(net, g.DN1P, g.E)[0] === g.DN1P.reduce((s, a) => s + g.E.reduce((q, e) => q + W[a][e], 0), 0));
}

console.log("4. THE DAY'S SHAPE");
{   const flat = Array.from({ length: 24 }, () => 10), two = Array.from({ length: 24 }, (_, h) => (h === 2 ? 20 : h === 12 ? 18 : h >= 5 && h <= 9 ? 4 : 8));
    const s = C.shapeOf(two); ok("a day with a morning and an evening peak and a quiet middle is read as one", s.peaks && s.ratio !== null && s.ratio < B.siesta && near(s.middle, 4) && s.morning > s.middle, `ratio ${s.ratio.toFixed(3)}`);
    ok("the ratio is against the LOWER of the two peaks", near(s.ratio, s.middle / Math.min(s.morning, s.evening)) && s.morning !== s.evening);
    ok("a flat day has no peak hour and a ratio of 1", !C.shapeOf(flat).peaks && near(C.shapeOf(flat).ratio, 1));
    const edge = Array.from({ length: 24 }, (_, h) => (h === 0 ? 20 : h === 14 ? 18 : 8));
    ok("a peak at hour 0 counts, read round the clock", C.shapeOf(edge).peaks);
    const hz = C.hzOf([{ counts: { M: [100, 200] } }], "M"); ok("firing is spikes a cell a second, over the trial's own length", near(hz[0], 150));
}

console.log("5. THE ROWS, on a made-up run");
const hour = (spikes, each, e = each) => ({ spikes, fired: 1, finite: true, counts: { M: [each], E: [e], DN1P: [each], DN1A: [each], LLNV: [each], LPN: [each], CLOCK: [each] } });
const dayOfShape = (s, each, e = null) => Array.from({ length: 24 }, (_, h) => ({ h, seed: C.seedOf(s, h), ...hour(100, each(h), e === null ? each(h) : e(h)) }));
const peaky = (h) => (h === 2 ? 20 : h === 12 ? 18 : h >= 5 && h <= 9 ? 2 : 8), flatD = () => 8;
const madeRun = (o = {}) => ({ section: 46, graph: C.CLOCK.graph, cells: { ...C.CLOCK.counts }, osc: { params: { ...C.OSC }, period: 23.7, peaks: 9, swing: 1,
    vd: [0.05, 0.1, 0.2, 4, 8, 16].map((x) => ({ vd: x, period: x <= 0.2 || x >= 4 ? null : 23, peaks: 0 })),
    nudged: Array.from({ length: 36 }, (_, i) => ({ period: i < 32 ? 24 : 40, peaks: 9 })), day: {} },
    whole: Array.from({ length: 10 }, (_, s) => dayOfShape(s, peaky)), cut: Array.from({ length: 10 }, (_, s) => dayOfShape(s, flatD)),
    ladder: C.CLOCK.ladder.map((times) => ({ times, whole: [0, 1].map((s) => dayOfShape(s, () => 10, () => 4)), cut: [0, 1].map((s) => dayOfShape(s, () => 10, () => (times === 8 ? 14 : 4))) })), ...o });
{   const s = C.score(madeRun()), held = (k) => s.rows[k].held;
    ok("a run as registered, with two peaks and a midday rest, is SUPPORTED and every row comes", s.whole && s.claim === "SUPPORTED" && ["CELLS", "PERIOD", "DIES", "ROBUST", "CALM", "FIRES", "TWO PEAKS", "SIESTA", "LADDER", "HOLDS", "E-QUIET"].every(held), Object.entries(s.rows).map(([k, r]) => `${k}:${r.held}`).join(" "));
    ok("the Brier score is the mean of the weighed rows' and the claim's squares", near(C.brierOf(s), mean([...Object.values(s.rows).filter((r) => r.held !== null).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2), (C.CLOCK.forecast.CLAIM - 1) ** 2])));
    const flat2 = C.score(madeRun({ whole: Array.from({ length: 10 }, (_, k) => dayOfShape(k, flatD)) }));
    ok("a flat day is REFUTED, and the two rows that say so miss", flat2.claim === "REFUTED" && flat2.rows["TWO PEAKS"].held === false && flat2.rows.SIESTA.held === false && flat2.rows.HOLDS.held === null);
    const sick = C.score(madeRun({ cells: { ...C.CLOCK.counts, "s-LNv": 7 } })); ok("a count that is not the registered one weighs nothing: UNDECIDED", !sick.whole && sick.claim === "UNDECIDED" && sick.rows.CELLS.held === false);
    ok("...and so does a changed parameter, or another graph", !C.score(madeRun({ osc: { ...madeRun().osc, params: { ...C.OSC, vs: 1 } } })).whole && !C.score(madeRun({ graph: "0".repeat(64) })).whole);
    const short = madeRun(); short.whole[3] = short.whole[3].slice(0, 23); ok("a day missing an hour, or a seed out of the registered order, weighs nothing", !C.score(short).whole && !C.score((() => { const r = madeRun(); r.cut[0][5].seed += 1; return r; })()).whole);
    const hot = madeRun(); hot.ladder[2].whole[0][4].spikes = B.runaway + 1; ok("one runaway hour anywhere, the ladder included, misses CALM", C.score(hot).rows.CALM.held === false && C.score(madeRun()).rows.CALM.held === true);
    const quiet = madeRun(); quiet.whole = Array.from({ length: 10 }, (_, k) => dayOfShape(k, (h) => (h < 13 ? 0.1 : peaky(h)))); ok("a clock that fires under the bar for half the day misses FIRES", C.score(quiet).rows.FIRES.held === false);
    const live = madeRun(); live.osc.vd = live.osc.vd.map((x) => ({ ...x, period: 23, peaks: 9 })); ok("an oscillator that never dies misses DIES", C.score(live).rows.DIES.held === false);
    const fragile = madeRun(); fragile.osc.nudged = fragile.osc.nudged.map((x, i) => ({ ...x, period: i < 29 ? 24 : 40 })); ok("fewer than thirty nudges kept misses ROBUST", C.score(fragile).rows.ROBUST.held === false && C.score(madeRun()).rows.ROBUST.held === true);
    const slowClock = madeRun(); slowClock.osc.period = 25.5; ok("a period outside 23 to 25 h misses PERIOD", C.score(slowClock).rows.PERIOD.held === false);
    const noLift = madeRun(); noLift.ladder = noLift.ladder.map((r) => ({ ...r, cut: r.whole })); ok("a ladder where the cut lifts nothing misses LADDER", C.score(noLift).rows.LADDER.held === false);
    const oneSeed = madeRun(); oneSeed.ladder[2].cut[1] = dayOfShape(1, () => 10, () => 4); ok("...and a rung that lifts on one seed only is not a rung", C.score(oneSeed).rows.LADDER.held === false);
    const nine = madeRun(); nine.whole[9] = dayOfShape(9, flatD); ok("nine days of ten is one short of SIESTA's bar", C.score(nine).rows.SIESTA.held === true && C.score((() => { const r = madeRun(); r.whole[8] = dayOfShape(8, flatD); r.whole[9] = dayOfShape(9, flatD); r.whole[7] = dayOfShape(7, flatD); return r; })()).rows.SIESTA.held === false);
    const deeper = madeRun(); deeper.cut = Array.from({ length: 10 }, (_, s) => dayOfShape(s, (h) => (h === 2 ? 20 : h === 12 ? 18 : h >= 5 && h <= 9 ? 1 : 8)));
    ok("HOLDS misses when silencing the DN1 cells deepens the rest instead of filling it", C.score(deeper).rows.HOLDS.held === false && C.score(madeRun()).rows.HOLDS.held === true);
    const seven = madeRun(); for (const d of [0, 1, 2]) seven.cut[d] = dayOfShape(d, (h) => (h === 2 ? 20 : h === 12 ? 18 : h >= 5 && h <= 9 ? 1 : 8));
    ok("...and seven days of ten is one short of its bar", C.score(seven).rows.HOLDS.held === false && C.score((() => { const r = madeRun(); r.cut[0] = dayOfShape(0, (h) => (h === 2 ? 20 : h === 12 ? 18 : h >= 5 && h <= 9 ? 1 : 8)); r.cut[1] = dayOfShape(1, (h) => (h === 2 ? 20 : h === 12 ? 18 : h >= 5 && h <= 9 ? 1 : 8)); return r; })()).rows.HOLDS.held === true);
    const eq = madeRun(); ok("E-QUIET reads the heaviest rung that stayed calm", C.score(eq).rows["E-QUIET"].said.startsWith("at x16") && C.score((() => { const r = madeRun(); r.ladder[3].whole[0][0].spikes = B.runaway + 1; return r; })()).rows["E-QUIET"].said.startsWith("at x8"));
}
console.log(`\n${fails === 0 ? "all checks pass" : fails + " FAILED"} -- ${n} checks`);
process.exit(fails === 0 ? 0 : 1);
