// WebGLEngine/tools/ship/flyClockTypes-selfcheck.mjs -- STAGE 20g (brain/FLY_DAY_DEMO_WIP.md section 52): WHICH DN1p CELLS HOLD THE NIGHT? Holds brain/flyClockTypes.mjs.
// THE DOSES ARE THE ROUND, SO THE DOSES ARE THE GATE. Five cuts of 12, 8, 4, 4 and 0 cells, and three relations between them that the note rests on: DN1pA's eight PLUS DN1pB's four ARE the full twelve (so A and B really do partition FULL), and
// DN1a's four EQUAL DN1pB's four (so the one matched comparison is matched). The gate checks all three against CLOCK.counts and against the run's own record, and checks from the circuit's transmitters that DN1a, DN1pA and DN1pB all inhibit --
// which is what makes DN1a a control for INHIBITION and not merely for silencing, the gap section 51's cholinergic control left open.
// AND EVERY COMPARISON IS INSIDE ONE RUN. Sections 50.5 and 51.5 were each caught by a number read across day sets, so the full twelve-cell cut is an ARM here, not a constant carried over from 51.5; the gate refuses a module that holds any of
// section 51's measured numbers as a bar. The days are new again: stages 20c to 20f spent 0 to 431 between them, this stage's 816 hours are 432 to 575, and the gate reads all FOUR recorded runs to confirm it.
// Broken on copies, 2027-01-01, 44 ways, 41 caught: the days moved onto a spent stage's; the spent range; the arms' day counts; the arm or hour order; the shorter arms' days; the seed rule; each arm's silenced types (five ways); A and B swapped;
//   DN1a replaced by a cholinergic type; the partition A + B = FULL; the match DN1a = B; the sizes table; the run's own sizes unchecked; the silencing dropped, widened or applied in every arm; the FLAT or TONE arm given the clock's day; each bar
//   (fullDays, aDays, bDays, dn1aDays, agrees, disagrees, reaches, calm); NEITHER IS THE WHOLE read on one arm only or with its comparison reversed; A OVER B's direction; DN1a IS SMALLER's direction; DEPTH FOLLOWS' direction; the claim's REFUTED
//   branch; the claim with B RISES or NEITHER IS THE WHOLE taken out; and the claim loosened.
//   TWO OF THOSE WERE REAL GAPS THE SWEEP FOUND: nothing had DN1pB alone matching the full twelve, so NEITHER IS THE WHOLE could be read on A alone; and nothing had B RISES missing on its own, so the claim could drop it unnoticed. Both now have
//   fixtures. THREE CHANGED NOTHING ANY FIXTURE COULD SEE and are recorded rather than papered over -- the partition A + B = FULL, the match DN1a = B, and the sizes-against-counts check. All three restate the silencing table that section 1 holds
//   against the circuit's own counts, so no run can make them fail; they are the same shape as section 49's freshness row, 50's matched-size clause and 51's seed inequality, and like those they are kept for what they say and held by text.
// NOT MEASURED here: the recorded trials (they need his 166,700-cell graph, which is not in the tree), nor any living fly. Sections 46 to 51's code is held by their own gates and is not re-checked.
//
// Run: node tools/ship/flyClockTypes-selfcheck.mjs      about 8 seconds
"use strict";
import fs from "node:fs";
import * as Y from "../../brain/flyClockTypes.mjs";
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

console.log("1. THE DOSES -- the three relations the note rests on");
const note = text("brain/FLY_DAY_DEMO_WIP.md"), sec = note.slice(note.indexOf("\n## 52. "), note.indexOf("\n### 52.5") > 0 ? note.indexOf("\n### 52.5") : undefined);
ok("the five cuts are 12, 8, 4, 4 and 0 cells, by the circuit's own counts and by the note", Y.armsOf().map((a) => Y.cutSize(a)).join(",") === "0,12,8,4,4,0,0"
    && Y.armsOf().every((a) => Y.cutSize(a) === Y.TYPES.sizes[a]) && sec.includes("the five cuts take 12, 8, 4, 4 and 0 cells"));
ok("DN1pA's eight PLUS DN1pB's four ARE the full twelve: A and B partition FULL, type for type", Y.cutSize("A") + Y.cutSize("B") === Y.cutSize("FULL")
    && [...Y.TYPES.silence.A, ...Y.TYPES.silence.B].sort().join(",") === [...Y.TYPES.silence.FULL].sort().join(",") && String(Y.TYPES.silence.FULL) === "DN1pA,DN1pB");
ok("DN1a's four EQUAL DN1pB's four, so the one matched comparison really is matched", Y.cutSize("DN1A") === Y.cutSize("B") && Y.cutSize("DN1A") === 4
    && String(Y.TYPES.silence.DN1A) === "DN1a" && !Y.TYPES.silence.FULL.includes("DN1a"));
ok("ALL THREE silenced types inhibit, which is what makes DN1a a control for inhibition and not for silencing", ["DN1a", "DN1pA", "DN1pB"].every((g) => sign(nt.get(g)) < 0)
    && sec.includes("**DN1a is glutamatergic and has exactly four cells, the same count as DN1pB.**"), `DN1a ${nt.get("DN1a")}, DN1pA ${nt.get("DN1pA")}, DN1pB ${nt.get("DN1pB")}`);
ok("...and section 51's control was NOT one of those, which is the gap this round fills", ["s-LNv", "LNd_b"].every((g) => sign(nt.get(g)) > 0) && String(N.NIGHT.silence.OTHER) === "s-LNv,LNd_b");
ok("no arm but the five cuts silences anything, and WHOLE silences nothing", String(Y.cutArms()) === "FULL,A,B,DN1A" && Y.TYPES.silence.WHOLE.length === 0 && Y.TYPES.silence.FLAT.length === 0 && Y.TYPES.silence.TONE.length === 0);

console.log("2. THE NOTE'S CHOICES AND THE DAYS NO STAGE HAS RUN");
ok("the days are the note's and every seed is past the 0 to 431 already spent", String(Y.TYPES.days) === "18,19,20,21,22,23" && Y.TYPES.spent.hi === 431
    && Y.planOf().every((x) => x.seed > 431) && Math.min(...Y.planOf().map((x) => x.seed)) === 432 && Math.max(...Y.planOf().map((x) => x.seed)) === 575 && sec.includes("**days 18 to 23, seeds 432 to 575**"));
{   const spent = new Set();
    for (const f of ["brain/flyDay-stage20c.run.json", "brain/flyDay-stage20d.run.json", "brain/flyDay-stage20e.run.json", "brain/flyDay-stage20f.run.json"]) for (const x of Object.values(JSON.parse(text(f)).arms).flat(2)) spent.add(x.seed);
    ok("...and all four recorded runs really spent 0 to 431, none of which is touched here", Math.min(...spent) === 0 && Math.max(...spent) === 431 && spent.size === 432 && Y.planOf().every((x) => !spent.has(x.seed)), `${spent.size} seeds spent across stages 20c to 20f`);
}
ok("THE FULL CUT IS AN ARM, not a number carried over from 51.5: no measured value of section 51's is a bar here",
    Object.keys(Y.TYPES.armDays).includes("FULL") && Y.TYPES.armDays.FULL === 6 && !/3\.11|1\.76|0\.235|0\.495|0\.478/.test(text("brain/flyClockTypes.mjs")) && sec.includes("**Every comparison is inside one run and one day set.**"));
ok("the arms and their day counts are the note's", JSON.stringify(Y.TYPES.armDays) === '{"WHOLE":6,"FULL":6,"A":6,"B":6,"DN1A":6,"FLAT":3,"TONE":1}' && sec.includes("**Seven arms, 816 hours, about 2 hours 45 minutes**"));
ok("the forecasts are the note's, row by row, and the claim's", Object.entries(Y.TYPES.forecast).every(([k, f]) => (k === "CLAIM" ? sec.includes(`Forecast **${f.toFixed(2)}**`) : sec.split("\n").some((l) => l.startsWith(`| **${k}**`) && l.trimEnd().endsWith(`| ${f.toFixed(2)} |`)))) && Object.keys(Y.TYPES.forecast).length === 15);
ok("the bars are the note's, including the three that count days up and the one that counts them down", Y.TYPES.bars.fullDays === 5 && Y.TYPES.bars.aDays === 5 && Y.TYPES.bars.bDays === 4 && Y.TYPES.bars.dn1aDays === 3
    && Y.TYPES.bars.agrees === 0.40 && Y.TYPES.bars.disagrees === 0.20 && Y.TYPES.bars.reaches === 1.0 && Y.TYPES.bars.calm === 2000000
    && ["**at least 5 of 6 days** -- section 51's headline", "**at least 4 of 6 days**", "**at most 3 of 6 days**", "at least **0.40**"].every((x) => sec.includes(x)));
ok("the note names its own weakest row and says why", /A OVER B is therefore the weakest row in the table/i.test(sec) && /may be the count and not the type/i.test(sec) && /9 edges onto the evening cells where the DN1p cells make 92/.test(sec));
ok("the measures are sections 49's and 51's, imported rather than written again", Y.nightRise === N.nightRise && Y.depthLoss === N.depthLoss && Y.pairedOf === N.pairedOf && Y.medianOf === N.medianOf
    && Y.agreementOf === D.agreementOf && Y.windowsOf === D.windowsOf && !/Math\.sqrt|\.night -|busiest/.test(text("brain/flyClockTypes.mjs")));
ok("the day, the tone and the read-outs are sections 47 and 48's", O.OUT.tone === 4.0 && S.SHAPE.mv.lo === 7.25 && String(O.OUT.groups) === "DN,EXR,PC1" && Y.TYPES.run === "brain/flyDay-stage20g.run.json");

console.log("3. THE CURRENTS, ARM BY ARM, on made-up wiring");
{   const types = Object.values(C.CLOCK.types).flat();
    const cells = types.flatMap((t, k) => Array.from({ length: C.CLOCK.counts[t] }, (_, j) => [10000 + k * 20 + j, t, "L", nt.get(t)]));
    const ids = cells.map((c) => c[0]), net = L.randomNet(ids.length, 4000, { seed: 3, maxCount: 9 }); net.ids = ids;
    const g = C.groupsOf({ cells }, ids), clock = new Set(g.CLOCK), wave = C.waveOf();
    const cur = Object.fromEntries(Y.armsOf().map((a) => [a, Y.currentsOf(wave, a, 7, g, net.n, 450)]));
    const off = (a) => Array.from(cur[a].silenced).reduce((x, y) => x + y, 0);
    ok("each arm switches off exactly its registered cells and no others", Y.armsOf().every((a) => off(a) === Y.TYPES.sizes[a])
        && g.DN1pA.every((i) => cur.A.silenced[i] === 1 && cur.B.silenced[i] === 0 && cur.DN1A.silenced[i] === 0 && cur.FULL.silenced[i] === 1)
        && g.DN1pB.every((i) => cur.B.silenced[i] === 1 && cur.A.silenced[i] === 0 && cur.DN1A.silenced[i] === 0 && cur.FULL.silenced[i] === 1)
        && g.DN1a.every((i) => cur.DN1A.silenced[i] === 1 && cur.A.silenced[i] === 0 && cur.B.silenced[i] === 0 && cur.FULL.silenced[i] === 0));
    ok("...and A's cells plus B's cells are exactly FULL's cells, one by one", (() => {
        const u = Array.from({ length: net.n }, (_, i) => (cur.A.silenced[i] || cur.B.silenced[i]) ? 1 : 0);
        return u.every((v, i) => v === cur.FULL.silenced[i]);
    })());
    ok("the five clock-driven arms carry the same currents at the same seed: only what is switched off differs", ["FULL", "A", "B", "DN1A"].every((a) => cur[a].iExt.every((v, i) => v === cur.WHOLE.iExt[i])));
    const nonClock = Array.from({ length: net.n }, (_, i) => i).filter((i) => !clock.has(i));
    ok("every cell that is not a clock cell carries the tone in every arm", Y.armsOf().every((a) => nonClock.every((i) => cur[a].iExt[i] === O.OUT.tone)));
    // iExt is a Float32Array, so the midpoint is compared against the FLOAT32 of the sum; against the float64 it fails on rounding alone, as section 51's gate first did.
    ok("the FLAT arm holds the clock at the band's midpoint and the TONE arm gives it no drive at all",
        Object.keys(C.CLOCK.types).every((name) => g[name].every((i) => cur.FLAT.iExt[i] === Math.fround(S.SHAPE.mid + S.jitterOf(450, i)))) && cur.TONE.iExt.every((x) => x === O.OUT.tone) && g.M.some((i) => cur.WHOLE.iExt[i] !== cur.FLAT.iExt[i]));
    ok("an arm that is not one of the seven is refused", (() => { try { Y.currentsOf(wave, "HALF", 7, g, net.n, 450); return false; } catch { return true; } })());
    const read = Y.readOutOf({ cells: { DN: g.M.map((i) => ({ bodyId: ids[i] })), EXR: g.E.map((i) => ({ bodyId: ids[i] })), PC1: g.LPN.map((i) => ({ bodyId: ids[i] })) } }, ids);
    const k = taste.scale.k, t1 = Y.typesTrial(net, g, read, { wave, arm: "WHOLE", h: 7, m: 1 / k }, 450);
    const p = T.paramsOf(1 / k), st = L.makeState(net.n, T.TASTE.model.slots, p); st.spikes = { push() {} };
    L.stepCpuActive(net, L.inputsOf(net.n, { iExt: cur.WHOLE.iExt, silenced: cur.WHOLE.silenced }, p), st, C.CLOCK.steps, { seed: 450, p });
    let spikes = 0; for (let i = 0; i < net.n; i++) spikes += st.counts[i];
    ok("a trial is the library's own run with those currents, to the spike, and its Hz is over one second", t1.spikes === spikes && t1.hz.DN > 0
        && near(t1.hz.DN, mean(read.DN.map((i) => st.counts[i])) / (C.CLOCK.steps * L.LIF_PARAMS.dt_ms / 1000)), `${t1.spikes} spikes, ${t1.hz.DN.toFixed(1)} Hz a cell`);
}

console.log("4. THE PLAN");
{   const plan = Y.planOf();
    ok("816 hours: 6, 6, 6, 6, 6, 3 and 1 days of twenty-four, in the run's order", plan.length === 816 && Y.armsOf().every((a) => plan.filter((x) => x.arm === a).length === Y.TYPES.armDays[a] * 24)
        && plan.every((x, i) => x.h === i % 24) && String([...new Set(plan.map((x) => x.arm))]) === "WHOLE,FULL,A,B,DN1A,FLAT,TONE");
    ok("...the five clock arms carry THE SAME six days, which is what makes every dose pairable against one baseline", ["WHOLE", "FULL", "A", "B", "DN1A"].every((a) => String([...new Set(plan.filter((x) => x.arm === a).map((x) => x.day))]) === "18,19,20,21,22,23"));
    ok("...the shorter arms take the first of the registered days", String([...new Set(plan.filter((x) => x.arm === "FLAT").map((x) => x.day))]) === "18,19,20" && String([...new Set(plan.filter((x) => x.arm === "TONE").map((x) => x.day))]) === "18");
    ok("...each hour at its registered seed", plan.every((x) => x.seed === Y.seedOf(x.day, x.h)) && new Set(plan.map((x) => `${x.arm}/${x.seed}`)).size === 816);
    const runner = text("tools/flyClockTypesRun.mjs");
    ok("the runner's smoke path cannot write the registered run", runner.split("writeFileSync").length === 2 && runner.includes('const where = smoke ? arg("--out", "/tmp/smoke-stage20g.json") : RUN;'));
    ok("the reader's claim banner is the note's claim sentence, not an earlier section's", runner.includes("THE NIGHT'S QUIET IS HELD BY THE DN1p CELLS TOGETHER AND BY NEITHER TYPE ALONE: ${s.claim}")
        && sec.includes("**The claim. THE NIGHT'S QUIET IS HELD BY THE DN1p CELLS TOGETHER AND BY NEITHER TYPE ALONE: SUPPORTED**") && !/CARV|NIGHTD/.test(runner));
}

console.log("5. THE ROWS, on a made-up run");
const dayOf = (f, spikes = 400, seed0 = 432) => Array.from({ length: 24 }, (_, h) => ({ h, seed: seed0 + h, spikes, fired: 9, finite: true, hz: { DN: f(h), EXR: f(h), PC1: f(h), CLOCK: 22 } }));
const armOf = (count, make, spikes = 400) => Array.from({ length: count }, (_, i) => dayOf(make(i), spikes, Y.TYPES.days[i] * 24));
const noise = (salt) => { let z = (salt * 977 + 13) * 2654435761 >>> 0; return () => { z = (z * 1664525 + 1013904223) >>> 0; return z / 4294967296; }; };   // WELL SPREAD salts: adjacent seeds of this generator make streams that correlate
const wobble = (salt) => { const r = noise(salt), l = Array.from({ length: 24 }, () => 2.5 + r() * 1.4); return (h) => l[h]; };
const clockDay = (i) => { const r = noise(i + 40); const l = Array.from({ length: 24 }, (_, h) => (h >= 6 && h <= 11 ? 6 : h >= 12 && h <= 17 ? 4.5 : h < 6 ? 2.2 : 0.6) + r() * 0.3); return (h) => l[h]; };
const lift = (i, night, rest = 0) => { const f = clockDay(i); return (h) => (h >= 18 ? f(h) + night : f(h) + rest); };      // a dose: the night lifted by `night`, the rest by `rest`
const made = (o = {}) => ({ section: 52, graph: C.CLOCK.graph, tone: 4.0, cells: { ...C.CLOCK.counts }, readout: { ...readFile.counts }, days: [...Y.TYPES.days], armDays: { ...Y.TYPES.armDays },
    silence: JSON.parse(JSON.stringify(Y.TYPES.silence)), cutSizes: { ...Y.TYPES.sizes },
    band: { lo: 7.25, hi: 9.75, mid: 8.5, jitter: 0.4, salt: 777 }, phases: { ...S.SHAPE.peak }, flat: [...S.SHAPE.flat], osc: { params: { ...C.OSC } },
    arms: { WHOLE: armOf(6, clockDay), FULL: armOf(6, (i) => lift(i, 3.0, 1.0)), A: armOf(6, (i) => lift(i, 2.0, 0.7)), B: armOf(6, (i) => lift(i, 1.0, 0.3)),
        // DN1a wobbles in SIGN rather than lifting a little on every day: "no consistent sign" is what the registered row asks for, and a small CONSISTENT lift would correctly miss it (the dn1aOften fixture below is that case, and it does).
        DN1A: armOf(6, (i) => lift(i, i % 2 ? -0.2 : 0.2, 0)), FLAT: armOf(3, wobble), TONE: armOf(1, () => () => 0, 0) }, ...o });
{   const s = Y.score(made());
    ok("a graded run -- full 3.0, A 2.0, B 1.0, DN1a 0.2 -- is SUPPORTED, every row coming", s.whole && s.claim === "SUPPORTED" && Object.keys(Y.TYPES.forecast).filter((k) => k !== "CLAIM").every((k) => s.rows[k].held === true),
        Object.entries(s.rows).filter(([, r]) => r.held !== true).map(([k]) => k).join(" ") || "all twelve weighed rows came");
    ok("the Brier score is the mean of the weighed rows' and the claim's squares", near(Y.brierOf(s), mean([...Object.values(s.rows).map((r) => (r.forecast - (r.held ? 1 : 0)) ** 2), (Y.TYPES.forecast.CLAIM - 1) ** 2])));
    const neither = made(); neither.arms.A = armOf(6, clockDay); neither.arms.B = armOf(6, clockDay); const nv = Y.score(neither);
    ok("a run where the full twelve lift the night and NEITHER type alone does is REFUTED, which is the claim's own branch", nv.rows["FULL AGAIN"].held === true && nv.rows["A RISES"].held === false && nv.rows["B RISES"].held === false && nv.claim === "REFUTED");
    const allA = made(); allA.arms.A = made().arms.FULL; const av = Y.score(allA);
    ok("if DN1pA alone matches the full twelve, NEITHER IS THE WHOLE misses and the round is UNDECIDED, not SUPPORTED", av.rows["NEITHER IS THE WHOLE"].held === false && av.rows["A RISES"].held === true && av.claim === "UNDECIDED", av.rows["NEITHER IS THE WHOLE"].said);
    // THE SWEEP FOUND BOTH OF THESE MISSING. Nothing here had B matching the full twelve, so NEITHER IS THE WHOLE could be read on A alone and nothing went red; and nothing had B RISES missing on its own, so the claim could drop it unnoticed.
    const allB = made(); allB.arms.B = made().arms.FULL; const bv = Y.score(allB);
    ok("if DN1pB's FOUR alone match the full twelve, NEITHER IS THE WHOLE misses -- the row is read on both parts, not just A", bv.rows["NEITHER IS THE WHOLE"].held === false && bv.rows["B RISES"].held === true && bv.claim === "UNDECIDED", bv.rows["NEITHER IS THE WHOLE"].said);
    const bFlat = made(); bFlat.arms.B = armOf(6, clockDay); const bf = Y.score(bFlat);
    ok("a B that does not rise at all leaves every other row standing and still refuses SUPPORTED", bf.rows["B RISES"].held === false && bf.rows["A RISES"].held === true && bf.rows["FULL AGAIN"].held === true
        && bf.rows["NEITHER IS THE WHOLE"].held === true && bf.claim === "UNDECIDED", `claim ${bf.claim}, B ${bf.rows["B RISES"].said}`);
    const bBig = made(); bBig.arms.B = armOf(6, (i) => lift(i, 2.6, 0.9));
    ok("a B bigger than A misses A OVER B while the rest still come", Y.score(bBig).rows["A OVER B"].held === false && Y.score(bBig).rows["B RISES"].held === true, Y.score(bBig).rows["A OVER B"].said);
    const dn1aBig = made(); dn1aBig.arms.DN1A = armOf(6, (i) => lift(i, 1.8, 0.6));
    ok("a DN1a that lifts the night as four DN1pB cells do misses BOTH DN1a rows", Y.score(dn1aBig).rows["DN1a IS SMALLER"].held === false && Y.score(dn1aBig).rows["DN1a RAISES LESS OFTEN"].held === false, Y.score(dn1aBig).rows["DN1a IS SMALLER"].said);
    const dn1aOften = made(); dn1aOften.arms.DN1A = armOf(6, (i) => lift(i, 0.05, 0.02));      // up on every day, but by almost nothing: the count row fails where the size row holds
    ok("...and DN1a up on 6 of 6 days by a hair misses the count row while the size row still comes", Y.score(dn1aOften).rows["DN1a RAISES LESS OFTEN"].held === false && Y.score(dn1aOften).rows["DN1a IS SMALLER"].held === true, Y.score(dn1aOften).rows["DN1a RAISES LESS OFTEN"].said);
    const shallow = made(); shallow.arms.FULL = armOf(6, (i) => lift(i, 3.0, 3.0));            // the whole day lifted equally: the night still rises, but the span is untouched, so A's depth loss beats FULL's
    ok("a full cut that loses less depth than its parts misses DEPTH FOLLOWS", Y.score(shallow).rows["DEPTH FOLLOWS"].held === false, Y.score(shallow).rows["DEPTH FOLLOWS"].said);
    const fourFull = made(); for (const i of [0, 1]) fourFull.arms.FULL[i] = fourFull.arms.WHOLE[i].map((x) => ({ ...x, hz: { ...x.hz, DN: x.hz.DN - 0.1 } }));
    ok("four days of six is one short of FULL AGAIN's bar, and nothing is SUPPORTED", Y.score(fourFull).rows["FULL AGAIN"].held === false && Y.score(fourFull).claim === "UNDECIDED", Y.score(fourFull).rows["FULL AGAIN"].said);
    const noDay = made(); noDay.arms.WHOLE = armOf(6, (i) => wobble(i + 17));
    ok("a clock arm whose days do not agree misses DAY AGAIN", Y.score(noDay).rows["DAY AGAIN"].held === false && Y.score(noDay).claim !== "SUPPORTED");
    const shapedFlat = made(); shapedFlat.arms.FLAT = armOf(3, clockDay); ok("a flat control whose days agree misses FLAT UNSHAPED", Y.score(shapedFlat).rows["FLAT UNSHAPED"].held === false);
    const loudTone = made(); loudTone.arms.TONE[0][9].spikes = 2; ok("one spike in the tone-only day misses SILENT TONE", Y.score(loudTone).rows["SILENT TONE"].held === false && Y.score(loudTone).claim === "UNDECIDED");
    const dead = made(); dead.arms.WHOLE[1] = dead.arms.WHOLE[1].map((x) => ({ ...x, hz: { ...x.hz, DN: 0 } })); ok("a day in which the descending cells never fire misses REACHES", Y.score(dead).rows.REACHES.held === false);
    const thin = made(); thin.arms.WHOLE = armOf(6, (i) => { const f = clockDay(i); return (h) => f(h) * 0.12; });
    ok("a clock arm that fires in every hour but under 1.0 Hz a cell misses REACHES", Y.score(thin).rows.REACHES.held === false && Y.score(thin).rows.REACHES.said.includes("144 of 144"), Y.score(thin).rows.REACHES.said);
    const hot = made(); hot.arms.DN1A[2][6].spikes = 2000001; ok("one hour over two million spikes, in any arm, misses CALM", Y.score(hot).rows.CALM.held === false, Y.score(hot).rows.CALM.said);
    const spentSeeds = made(); spentSeeds.arms.TONE[0][3].seed = 100;
    ok("one seed of an earlier stage's refuses the whole run, and is the first thing it is told", !Y.score(spentSeeds).whole && Y.score(spentSeeds).why.startsWith("a seed is one of stage 20c's, 20d's, 20e's or 20f's"));
    const badSizes = made({ cutSizes: { ...Y.TYPES.sizes, B: 5 } });
    ok("a run whose own record of the doses disagrees with the module weighs nothing, and the doses are named first", !Y.score(badSizes).whole && Y.score(badSizes).why.includes("12, 8, 4, 4 and 0"), Y.score(badSizes).why);
    // THREE CLAUSES CHANGED NOTHING ANY FIXTURE COULD SEE, and they are the same shape as section 49's freshness row, section 50's matched-size clause and section 51's seed inequality -- now a settled pattern in this file rather than a surprise.
    // All three restate the silencing table, which section 1 already holds against the circuit's counts and the note: with `silence` pinned, cutSize can only give 12, 8, 4, 4 and 0, so the partition A + B = FULL, the match DN1a = B and the
    // sizes-against-counts check cannot be made to fail by any run. They are kept because they say what the doses MEAN and would bite if the silencing were ever widened, and they are held here by text rather than counted as guards. What does
    // bite is the run's OWN record of the doses, and the sweep turns that red.
    ok("the module's three dose relations are in the verdict, belt and braces over the note check", [/cutSize\("A"\) \+ cutSize\("B"\) === cutSize\("FULL"\)/, /cutSize\("DN1A"\) === cutSize\("B"\)/, /armsOf\(\)\.every\(\(a\) => cutSize\(a\) === TYPES\.sizes\[a\]\)/].every((r) => r.test(text("brain/flyClockTypes.mjs"))));
    ok("a count, tone, band, phase, day list, silencing, graph, oscillator or section that is not the registered one weighs nothing",
        [{ cells: { ...C.CLOCK.counts, DN1pB: 5 } }, { readout: { ...readFile.counts, PC1: 0 } }, { tone: 3.5 }, { days: [18, 19, 20, 21, 22, 24] }, { silence: { ...Y.TYPES.silence, B: ["LNd_c"] } },
         { band: { lo: 7.25, hi: 9.75, mid: 8.5, jitter: 0.4, salt: 776 } }, { phases: { ...S.SHAPE.peak, E: 9 } }, { flat: ["LPN"] }, { graph: "0".repeat(64) }, { section: 51 }, { osc: { params: { ...C.OSC, KI: 2 } } }]
        .every((o) => { const x = Y.score(made(o)); return !x.whole && Object.values(x.rows).every((r) => r.held === null); }));
}
console.log(`\n${fails === 0 ? "all checks pass" : fails + " FAILED"} -- ${n} checks`);
process.exit(fails === 0 ? 0 : 1);
