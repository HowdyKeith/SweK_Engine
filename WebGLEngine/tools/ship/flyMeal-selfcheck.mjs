// WebGLEngine/tools/ship/flyMeal-selfcheck.mjs -- 2026-12-30 -- STAGE 19d (brain/FLY_DAY_DEMO_WIP.md section 43): A MEAL IN THE FLY'S DAY. Holds brain/flyMeal.mjs, the sugar circuit cut from the male's brain, tools/flyMealRun.mjs
// and what brain/flyDayForagePage.mjs does with them: the small model is brain/lifShiuWgsl.mjs's to the spike, a hungry fly eats and a full one less, the act the fly eats in is not changed by a tick, and the run reads as the note says.
// Broken on copies, 2026-12-30, each caught: draws by a cell's place in the cut; the silence ignored; never dulled; tasting off the flower; the proboscis left out; filling without eating; cells put to rest too soon; the right MN9 read;
//   the female's weight; the page's box ignored; and the day losing its meal (caught by flyDayCpuDay-selfcheck). The last two slipped through at first.
// NOT MEASURED here: the ten trials beside the whole brain (they need his 165,000-cell graph, which is not in the tree; the recorded run holds them), nor any living fly.
//
// Run: node tools/ship/flyMeal-selfcheck.mjs      about 15 seconds
"use strict";
import fs from "node:fs";
import * as M from "../../brain/flyMeal.mjs";
import * as L from "../../brain/lifShiuWgsl.mjs";
import * as T from "../../brain/flyTaste.mjs";
import * as F from "../../brain/flyDayForage.mjs";
import * as P from "../../brain/flyDayForagePage.mjs";
import * as R from "../flyMealRun.mjs";
let fails = 0; const ok = (n, c, d = "") => { console.log(`${c ? "  PASS  " : "  FAIL  "}${n}${d !== "" ? "  -- " + d : ""}`); if (!c) fails++; }, ENG = new URL("../../", import.meta.url), text = (f) => fs.readFileSync(new URL(f, ENG), "utf8"), note = text("brain/FLY_DAY_DEMO_WIP.md"), from = note.indexOf("## 43. "), to = note.indexOf("\n## 44. "), sec = note.slice(from, to < 0 ? undefined : to), throws = (f) => { try { f(); return false; } catch { return true; } };
const raw = JSON.parse(text(M.MEAL.file)), c = M.circuitOf(raw), taste = JSON.parse(text("vendor/male-cns/taste-circuit.json")), kit = R.kitHere();
console.log("1. THE CIRCUIT");
const names = (l) => l.map((i) => c.ids[i]).sort((a, b) => a - b).join(), body = (is) => taste.cells.filter((x) => x.is === is).map((x) => x.bodyId).sort((a, b) => a - b).join(), side = (s) => taste.cells.find((x) => x.is === "MN9" && x.somaSide === s).bodyId;
ok("its sugar cells, its relay pair and its two MN9 are the taste file's own, the left one first", names(c.drive) === body("LB3C") && names(c.relay) === body("CB0553") && c.ids[c.mn9[0]] === side("L") && c.ids[c.mn9[1]] === side("R"), `${c.drive.length}, ${c.relay.length} and 2 of ${c.n} cells`);
const want = [...[0, 1, ...Array.from({ length: 20 }, (_, i) => 200 + i)].map((s) => [150, s]), ...Array.from({ length: 8 }, (_, i) => [110, 300 + i]), ...Array.from({ length: 5 }, (_, i) => [75, 400 + i])].map(String).sort().join(" ");
ok("...cut from the 35 registered trials and no other, from the graph the fetch left, at section 31's weight", raw.trials["[Hz, seed]"].map(String).sort().join(" ") === want && raw.graph.sha256 === taste.graph.sha256 && Math.abs(c.m - 1 / taste.scale.k) < 1e-12, raw.trials.count);
ok("a file with a hole in it is refused", throws(() => M.circuitOf({ ...raw, row: raw.row.slice(1) })) && throws(() => M.circuitOf({ ...raw, drive: [] })) && throws(() => M.circuitOf({ ...raw, mn9: [raw.n] })) && throws(() => M.circuitOf({ ...raw, to: raw.to.map((x, i) => (i ? x : c.n)) })) && throws(() => M.circuitOf(null)));
console.log("2. THE MODEL");
{   // the same cells through the engine's own model: a cell's draws there go by its place, so here the small circuit is told that its place is its own
    const p = T.paramsOf(c.m), rate = new Float64Array(c.n); for (const i of c.drive) rate[i] = 150; const st = L.makeState(c.n, 36, p), here = { ...c, who: Uint32Array.from({ length: c.n }, (_, i) => i) }, t = M.createTaste(here, { seed: 5 }), mine = []; t.on = (i, at) => mine.push([at, i]); L.stepCpuActive(c, L.inputsOf(c.n, { rate }, p), st, 10000, { seed: 5, p }); for (let k = 0; k < 100; k++) t.run(10, 150);
    ok("!! *** IT IS SHIU'S MODEL TO THE SPIKE: a second of sugar gives the same spikes at the same steps as brain/lifShiuWgsl.mjs ***", mine.length > 5000 && JSON.stringify(mine) === JSON.stringify(st.spikes), `${mine.length} spikes`);
    const q = M.createTaste(c, { seed: 5 }), a = q.run(1000, 150), b = M.createTaste(c, { seed: 5 }).run(1000, 150), d = M.createTaste(c, { seed: 6 }); d.run(1000, 150); ok("the same seed is the same spikes, another seed others, and with nothing to taste nothing fires", a.join() === b.join() && d.counts.join() !== q.counts.join() && M.createTaste(c, {}).run(1000, 0).join() === "0,0" && a[0] > 20, a.join(" and "));
}
console.log("3. THE MEAL");
{
    const on = M.createMeal(c, { seed: 3 }); for (let k = 0; k < 50; k++) on.step(true); const [first] = on.meals; ok("a hungry fly has its proboscis out within a fifth of a second of the sugar, and eats", first[1] !== null && first[1] <= 200 && first[0] >= 25 && on.ate === 10 * first[0], first.join(", "));
    let late = 0; for (let k = 0; k < 50; k++) if (on.step(false).out) late++; ok("...and off the flower it goes in again, and nothing more is eaten", late <= 12 /* 60 ms after its last spike, and one may come a little after the sugar is gone */ && !on.out && on.ate === 10 * first[0] && on.meals.length === 1, `out ${late} ticks more`);
    const full = M.createMeal(c, { seed: 3 }); for (let k = 0; k < 6000 && full.full < 1; k++) full.step(true); const was = full.ate; ok("a full fly's sugar cells fire at 50 Hz and no less", full.step(true) && (full.full < 1 || full.hz === M.MEAL.hungry - M.MEAL.dulls) && full.hz >= 50 && full.full > 0.7, `${was} ms, ${full.hz.toFixed(0)} Hz`);
    const mute = M.createMeal(c, { seed: 3, silence: c.relay }); for (let k = 0; k < 50; k++) mute.step(true); ok("with the relay pair silenced it hardly eats", mute.ate < 0.5 * 10 * first[0], `${mute.ate} against ${10 * first[0]} ms`);
}
console.log("4. IN THE DAY");
{
    const seed = F.DAY_FORAGE.lives[7], act = (k) => P.forageActOnPage({ kit: k, lives: [seed], yieldNow: () => null }), strip = (r) => JSON.stringify(r.lives.map(({ msMedian, msP95, ...x }) => x)), plain = await act(kit), eats = await act({ ...kit, meal: c }), run = R.mealDay(7, { kit, circuit: c });
    ok("!! *** THE MEAL CHANGES NOTHING ABOUT THE ACT: the visits, the ticks and the return are the ones without it ***", strip(plain) === strip(eats) && !plain.meals.length, `${eats.lives[0].ticks} ticks`);
    ok("...the page's fly eats what the run's does, once a good landing and never at a bad one", JSON.stringify(eats.meals[0].meals) === JSON.stringify(run.meals.map((m) => m.slice(1))) && run.meals.length === eats.lives[0].visits.filter((v) => v.go && !v.bad).length && run.ate > 1000, `${run.ate} ms over ${run.meals.length} landings`);
    const said = [], g = new Proxy({ canvas: { width: 480, height: 360 } }, { get: (o, k) => (k in o ? o[k] : k === "fillText" ? (s) => said.push(String(s)) : () => {}), set: () => true }), cv = { width: 1, height: 1, getContext: () => g }; await P.forageActOnPage({ kit: { ...kit, meal: c }, lives: [seed], canvases: { world: cv, eye: cv, gf: cv }, yieldNow: () => null });
    ok("...and the picture says when its proboscis is out and how full it is", said.some((s) => /its proboscis is out/.test(s)) && said.some((s) => /it tastes sugar/.test(s)) && said.includes("how full it is"));
}
{   // the page's two boxes, by its own function: ticked is a kit with the circuit, fetched once; not ticked is the kit as it was
    const page = text("fly-day.html"), i = page.indexOf("let sugar = null; async function withMeal("), src = page.slice(i, page.indexOf("\n", i)); let asked = 0; const withMeal = new Function("ML", "fetch", src + "\nreturn withMeal;")(M, async (u) => { asked++; return { ok: u === "/" + M.MEAL.file, status: 404, json: async () => raw }; }), k = { a: 1 }, off = await withMeal(k, false), none = asked, on = await withMeal(k, true), two = await withMeal(k, true);
    ok("the page's box: not ticked nothing is fetched and the fly does not eat, ticked it has the circuit, fetched once", i > 0 && off === k && none === 0 && on.a === 1 && on.meal.n === c.n && two.meal === on.meal && asked === 1 && !k.meal); ok("...and both acts ask their own box, which is ticked to begin with", /withMeal\(await kitForage\(\), el\("forageMeal"\)\.checked\)/.test(page) && /withMeal\(await dayKit\(\), el\("dayMeal"\)\.checked\)/.test(page) && ["forageMeal", "dayMeal"].every((id) => new RegExp(`<input[^>]*id="${id}"[^>]* checked`).test(page)));
}
console.log("5. THE RUN");
for (const [id, q] of Object.entries(R.RUN.forecast)) ok(`${id}'s forecast is the note's`, new RegExp(`\\*\\*${id}\\*\\*.*\\| ${q.toFixed(2)} \\|`).test(sec), q.toFixed(2));
const made = ({ off = 0, none = 0, last = 10, mute = 100 } = {}) => ({ cut: R.RUN.cut.map((s, i) => ({ seed: s, whole: 60, small: i < off ? 40 : 60 })), days: Array.from({ length: R.RUN.days }, (_, k) => ({ k, meals: [...[0, 1, 2].map((t) => [t, k < none ? 0 : 40, 50]), ...[3, 4, 5].map((t) => [t, last, 50])], ate: 1000 })), muted: Array(R.RUN.days).fill(mute) }), of = (o) => R.score(made(o));
ok("a run that shows it is SUPPORTED, with every row", of().claim === "SUPPORTED" && Object.values(of().rows).every((r) => r.held)); ok("...a fly that does not eat, or eats without the relay, is REFUTED", of({ none: 10 }).claim === "REFUTED" && of({ mute: 600 }).claim === "REFUTED"); ok("...a cut that does something else is UNDECIDED, and one trial of ten may", of({ off: 2 }).claim === "UNDECIDED" && of({ off: 1 }).rows.CUT.held); ok("...one that never fills misses FILLS, and nothing else", !of({ last: 40 }).rows.FILLS.held && of({ last: 40 }).claim === "SUPPORTED"); ok("a run with a trial missing is not read", R.score({ ...made(), cut: made().cut.slice(1) }).claim === "NOT READ");
const at = new URL(R.RUN.file, ENG); if (fs.existsSync(at)) {
    const j = JSON.parse(fs.readFileSync(at)), r = R.score(j), again = [3, 58].map((k) => R.mealDay(k, { kit, circuit: c })); ok("the recorded run is the registered one, and two of its days come out the same here", j.section === 43 && r.whole && again.every((d) => JSON.stringify(d.meals) === JSON.stringify(j.days[d.k].meals) && d.ate === j.days[d.k].ate));
    ok("...and reads as the note says", !sec.includes("### 43.5") || (sec.includes(`**${r.claim}**`) && Object.entries(r.rows).every(([id, x]) => new RegExp(`\\| ${id} \\| \\*\\*${x.held ? "CAME" : "MISSED"}\\*\\*`).test(sec))), r.claim);
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
