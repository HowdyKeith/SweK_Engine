// WebGLEngine/tools/ship/headToHead184-selfcheck.mjs -- the gate for Round H184 (brain/HEAD_TO_HEAD.md and tools/ship/headToHead184.mjs).
//
// Rows 1 to 5b touch no GPU: they hold the registration against the library's numbers, the cells and mixes, the whole export surface, the
// arithmetic on hand readings placed either side of every bar, and the loop on stand-in arms. Rows 6 to 6c take a few real steps headless
// and say so when there is no device. Exact ties on a bar are not tested: at float precision "at least" and "more than" cannot be told apart.
//
// SABOTAGED 2026-12-23 in a scratch worktree beside an unbroken control, 51 ways, 50 red by name:
//   the numbers: the run halved, the halves cut to 100, the load phase cut to a minute or to 100 steps, the spread bar at 1.1, the
//     reproduction widened to 50%, the later and heat bars at 1.05, the GPU allowed to move 1.5x, the form and the instrument allowed
//     30%, two cells of four made enough (1)
//   the cells, mixes and references: the lab mix left out of the spread, the form comparison made vacuous, the lab partner never run,
//     the capacity arm dropped from H183's mix, the late mix taken before the load, a reference misremembered, the arm under test no
//     longer the binding under test (1, 2, 2b)
//   the loop: the arms not interleaved, the halves overlapping, the mean taken for the median, finiteness or the pins not tracked, the
//     steps not kept for comparison, the clock never asked for, a refused stamp counted as no time, the searches not split in halves,
//     the load phase returning at once or not counting its steps (5, 5a, 5b, 5c, 5d)
//   the checks: a software adapter accepted, a mix allowed to be short, the steps compared by count alone, the instrument's median not
//     compared, the load phase's finiteness not checked (4e)
//   the arithmetic: the spread over every mix instead of the four, the lab mix graded against H183's number, H183's mix graded on all
//     300 steps, heat counted one way only, the GPU part read without the wall clock moving, the form compared with itself, one cell
//     made enough for a part, a verdict given though a check failed, a clockless device read as a NO (3, 4, 4b, 4c, 4f)
//   the clock itself, in nedoResident.mjs: stamps taken without the one-pass step or without the feature, the resolve offset back to 16
//     bytes, the pass not stamped at all, the stamped count not reported, an unstamped arm handing back nothing instead of refusing
//     (6, 6b, 6b2, 6c)
// EQUIVALENT: reading a stamp pair as a bare difference rather than through gfx/gpuTimer.mjs's elapsedFrom. A zero or negative pair
//   would then arrive as a number instead of a refusal, but runMix keeps only values above zero (row 5a holds that), so the round's
//   reading is the same either way. The refusal itself is gated where it lives, in gfx/gpuTimer.mjs.
// Six breaks went 0 red at first: a refused stamp counted as zero, the searches not split, the load phase's steps not counted, heat
//   one way only, and stamps taken without the feature. The stand-in arms now refuse one step's clock and change their search rate
//   halfway, the load row counts its steps exactly, row 4f reads heat the other way, and row 6b2 builds a second device WITHOUT the
//   feature so the refusal is exercised rather than assumed.
// Run the control alone: two of these gates at once on this box's emulated device make even the unbroken control fail, since each run
//   opens three devices.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead184.mjs";
import * as H35 from "./headToHead135.mjs";
import { median } from "./headToHead177.mjs";   // the round's own medians come through its library; the gate computes its own
import { createState } from "../../physics/learned/nedoSolver.mjs";
import { makeNedoResident } from "../../physics/learned/nedoResident.mjs";
import { makeNedoGpuTiled } from "../../physics/learned/nedoWgslTiled.mjs";
import { LAB_GRADIENT } from "../../physics/learned/nedoLabScene.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const J = (x) => JSON.stringify(x);
let fails = 0;
const ok = (name, cond, detail = "") => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const note = (m) => console.log("  ----  " + m);
const tried = async (f) => { try { return await f(); } catch (e) { return "threw " + e.message; } };

// ---- 1: the registration and the library say the same numbers -------------------------------------------------
const MD = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8");
const sec = MD.slice(MD.indexOf("## Round H184, REGISTERED")).split("\n## ")[0];
ok("1 the registration exists and its numbers are the library's: 300 steps, halves of 150, a load phase of 180 s and 1,000 steps, spread 1.3, reproduction 30%, later 1.2, heat 1.2, the GPU flat within 1.15, the form and the instrument free within 10%, and 3 of 4 cells",
   sec.includes("REGISTERED 2026-12-23") && H.STEPS === 300 && H.HALF === 150 && H.LOAD_S === 180 && H.LOAD_STEPS === 1000
   && H.SPREAD === 1.3 && H.REPRO === 0.3 && H.LATER === 1.2 && H.HEAT === 1.2 && H.GPU_FLAT === 1.15 && H.FORM_FREE === 0.1 && H.STAMP_FREE === 0.1
   && H.MOST === 3 && H.CELLS.length === 4
   && /300 steps/.test(sec) && /first 150/.test(sec) && /180 s/.test(sec) && /1,000 steps/.test(sec) && /at least 1\.3/.test(sec)
   && /within 30%/.test(sec) && /at least 1\.2 times its first-150/.test(sec) && /at least 1\.2 times, either way/.test(sec)
   && /at most 1\.15 times/.test(sec) && /within 10% of ALONE/.test(sec) && /at most 10%/.test(sec) && /at least 3 of the 4 cells/.test(sec),
   `${H.STEPS}/${H.HALF}/${H.LOAD_S}/${H.SPREAD}/${H.REPRO}/${H.MOST}`);

// ---- 2: the cells, the mixes, and what each mix changes --------------------------------------------------------
ok("2 four pairless cells, six mixes, and the one binding under test: self-contact on with the pairs on the device. ALONE is the baseline, GRAM swaps only H181's edge form, PAIR adds the no-contact arm, QUAD is H183's four, LAB is H181's lab partner, LATE is ALONE after the load phase",
   J(H.CELLS.map((c) => c.key)) === J(["HANG 5", "HANG 20", "TWIST 5", "TWIST 20"])
   && J(H.MIX_IDS) === J(["ALONE", "GRAM", "PAIR", "QUAD", "LAB", "LATE"]) && J(H.COMPARED) === J(["ALONE", "PAIR", "QUAD", "LAB"])
   && J(H.UNDER_TEST) === J({ contact: true, bind: { devicePairs: true } })
   && H.MIXES.ALONE.form === "cross" && H.MIXES.ALONE.beside.length === 0
   && H.MIXES.GRAM.form === "gram" && H.MIXES.GRAM.beside.length === 0
   && H.MIXES.PAIR.form === "cross" && J(H.MIXES.PAIR.beside) === J([{ contact: false, bind: { dispatch: "direct" } }])
   && H.MIXES.QUAD.form === "cross" && H.MIXES.QUAD.beside.length === 3 && J(H.MIXES.QUAD.beside[1].bind) === J({ devicePairs: true, searchOnce: true }) && H.MIXES.QUAD.beside[2].bind.pairCapacity === 16
   && H.MIXES.LAB.form === "gram" && J(H.MIXES.LAB.beside) === J(["LT"])
   && H.MIXES.LATE.form === "cross" && H.MIXES.LATE.beside.length === 0 && H.MIXES.LATE.afterLoad === true
   && !H.MIXES.ALONE.afterLoad && !H.MIXES.LAB.afterLoad,
   J(H.MIX_IDS.map((id) => `${id}:${H.MIXES[id].form}+${H.MIXES[id].beside.length}`)));
ok("2b the references are the medians the two rounds recorded, with the round each came from and its partner's own median",
   J(H.REF) === J({ "HANG 5": { lab: 12.453, quad: 6.332, from: "H181", partner: 34.82 }, "HANG 20": { lab: 23.679, quad: 13.038, from: "H181", partner: 63.27 },
                    "TWIST 5": { lab: 4.826, quad: 2.884, from: "H181", partner: 6.32 }, "TWIST 20": { lab: 17.313, quad: 10.063, from: "H179", partner: 30.66 } })
   && H.CELLS.every((c) => H.REF[c.key]) && /12\.453/.test(sec) && /23\.679/.test(sec) && /4\.826/.test(sec) && /17\.313/.test(sec)
   && /6\.332/.test(sec) && /13\.038/.test(sec) && /2\.884/.test(sec) && /10\.063/.test(sec) && /34\.82/.test(sec) && /30\.66/.test(sec),
   J(Object.keys(H.REF)));
ok("2c the library offers exactly these: the numbers, the cells, the mixes and the references, underTest, beside, runMix, load, checks, sharesOf, partsOf, verdictOf, report and the part names",
   J(Object.keys(H).sort()) === J(["CELLS", "COMPARED", "FORM_FREE", "GPU_FLAT", "HALF", "HEAT", "LATER", "LOAD_S", "LOAD_STEPS", "MIXES", "MIX_IDS", "MOST", "PART_NAMES", "REF", "REPRO", "SPREAD", "STAMP_FREE", "STEPS", "UNDER_TEST", "beside", "checks", "load", "partsOf", "report", "runMix", "sharesOf", "underTest", "verdictOf"])
   && J(Object.keys(H.PART_NAMES)) === J(["mixMoves", "labIsH181", "quadIsH183", "laterCosts", "heatMoves", "waiting", "formFree"])
   && H.report({ notRun: "no device here" })[0] === "NOT RUN: no device here"
   && H.report({ adapter: "google / swiftshader" })[0].includes("software, measuring nothing")
   && H.report({ adapter: "google / swiftshader", smoke: true, cells: {} })[0].includes("a rehearsal"),
   J(Object.keys(H).length + " exports"));

// ---- 3 and 4: hand readings either side of every bar ------------------------------------------------------------
const XS = [Float64Array.from([1, 2, 3]), Float64Array.from([4, 5, 6])];
const mixRun = (id, over = {}) => ({ mix: id, form: H.MIXES[id].form, besides: H.MIXES[id].beside.length, steps: H.STEPS, finite: true, pins: true,
    median: 100, first: 100, last: 100, searchesFirst: 1, searchesLast: 1, pairs: 0, submissions: H.STEPS, stamped: H.STEPS,
    gpuMs: 5, gpuRead: H.STEPS, beside: H.MIXES[id].beside.map(() => 3), xs: XS.map((x) => Float64Array.from(x)), ...over });
// a cell whose four compared mixes sit at the medians given, everything else exactly on its reference
const cell = (key, over = {}) => {
    const ref = H.REF[key], mixes = {};
    for (const id of H.MIX_IDS) mixes[id] = mixRun(id, over[id] || {});
    return { mixes, plainStamp: mixRun("ALONE", { ...(over.ALONE || {}), ...(over.plainStamp || {}) }) };
};
const reading = (per = {}, extra = {}) => ({ adapter: "nvidia / pascal / D3D12", load: { seconds: H.LOAD_S, steps: H.LOAD_STEPS, finite: true },
    cells: Object.fromEntries(H.CELLS.map((c) => [c.key, cell(c.key, per[c.key] || per.all || {})])), ...extra });
// NOTHING: every mix at 100 ms, every GPU median at 5. 100 is outside 30% of every reference, so no part but the form can be said.
{
    const r = reading();   // the filler itself: every mix at 100 ms, every GPU median at 5
    const p = H.partsOf(r);
    ok("3 a reading where every mix took the same time, and that time is outside 30% of every reference: no spread, so neither MIX MOVES IT nor WAITING is said, neither reproduction is met, nothing costs more later, heat moved nothing, and the form is free in all four cells",
       H.checks(r).every((c) => c.pass) && p.mixMoves === 0 && p.labIsH181 === 0 && p.quadIsH183 === 0 && p.laterCosts === 0 && p.heatMoves === 0 && p.waiting === 0 && p.formFree === 4
       && H.verdictOf(r) === "NOT MIX MOVES IT; NOT LAB IS H181's; NOT QUAD IS H183's; NOT LATER COSTS MORE; NOT HEAT MOVES IT; NOT WAITING, NOT SLOWER; THE FORM IS FREE",
       H.verdictOf(r));
}
// EVERY PART, from a baseline of A ms: the other mixes are placed around A, LAB and QUAD's first half on their own references.
// A = 9 puts the spread over 1.3 in every cell (the references run from 4.826 to 23.679), the later cost at 1.28, heat at 1.44 and the form 5.6% out.
const base = (key, A = 9) => ({ ALONE: { median: A, first: A, last: 1.28 * A, gpuMs: 5 }, GRAM: { median: 1.05 * A, gpuMs: 5 }, PAIR: { median: 1.1 * A, gpuMs: 5.2 },
                                QUAD: { median: 1.2 * A, first: H.REF[key].quad, gpuMs: 5.4 }, LAB: { median: H.REF[key].lab, gpuMs: 5.6 }, LATE: { median: 1.44 * A, gpuMs: 5 } });
{
    const per = { "HANG 5": base("HANG 5"), "HANG 20": base("HANG 20"), "TWIST 5": base("TWIST 5") };
    const r = reading(per);
    const p = H.partsOf(r), s = H.sharesOf(r, H.CELLS[0]);
    ok("4 a reading where three cells clear every bar: the spread is read over ALONE, PAIR, QUAD and LAB, the GPU spread over the same four, the reproductions against each cell's own reference, the later cost inside ALONE, and heat against ALONE",
       H.checks(r).every((c) => c.pass) && Math.abs(s.spread - H.REF["HANG 5"].lab / 9) < 1e-12 && Math.abs(s.gpuSpread - 5.6 / 5) < 1e-12
       && p.mixMoves === 3 && p.labIsH181 === 3 && p.quadIsH183 === 3 && p.laterCosts === 3 && p.heatMoves === 3 && p.waiting === 3 && p.formFree === 4 && p.aloneIsH183 === 0
       && H.verdictOf(r) === "MIX MOVES IT; LAB IS H181's; QUAD IS H183's; LATER COSTS MORE; HEAT MOVES IT; WAITING, NOT SLOWER; THE FORM IS FREE",
       `${H.verdictOf(r)} | spread ${s.spread.toFixed(3)}`);
}
// EACH BAR MISSED FROM THE NEAR SIDE in two cells, one bar at a time, with the parts each bend is allowed to move named.
// MIX MOVES IT and WAITING are deliberately linked: a GPU clock that holds still says nothing unless the wall clock moved, so a bend
// that shrinks the spread drops both, and the row says so rather than letting one of them pass unnoticed.
{
    const bend = (key, f) => { const b = base(key); f(b, key); return b; };
    const rows = [
        ["MIX MOVES IT", ["mixMoves", "waiting"], (b, k) => { const A = H.REF[k].lab / 1.29; for (const id of ["ALONE", "PAIR", "QUAD"]) b[id].median = A; b.ALONE.first = A; b.ALONE.last = 1.28 * A; b.GRAM.median = 1.05 * A; b.LATE.median = 1.44 * A; }],
        ["LAB IS H181's", ["labIsH181"], (b, k) => { b.LAB.median = 1.31 * H.REF[k].lab; }],
        ["QUAD IS H183's", ["quadIsH183"], (b, k) => { b.QUAD.first = 0.68 * H.REF[k].quad; }],
        ["LATER COSTS MORE", ["laterCosts"], (b) => { b.ALONE.last = 1.15 * 9; }],
        ["HEAT MOVES IT", ["heatMoves"], (b) => { b.LATE.median = 1.15 * 9; }],
        ["WAITING, NOT SLOWER", ["waiting"], (b) => { b.LAB.gpuMs = 5.9; }],
        ["THE FORM IS FREE", ["formFree"], (b) => { b.GRAM.median = 1.15 * 9; }],
    ];
    let bad = [];
    for (const [name, drops, f] of rows) {
        const per = { "HANG 5": bend("HANG 5", f), "HANG 20": bend("HANG 20", f), "TWIST 5": base("TWIST 5"), "TWIST 20": base("TWIST 20") };
        const r = reading(per), p = H.partsOf(r), v = H.verdictOf(r);
        const others = Object.keys(H.PART_NAMES).filter((k) => !drops.includes(k));
        if (!drops.every((k) => p[k] === 2) || !v.includes("NOT " + name) || !others.every((k) => p[k] >= 3)) bad.push(`${name} -> ${J(Object.fromEntries(Object.keys(H.PART_NAMES).map((k) => [k, p[k]])))}`);
    }
    ok("4b each bar missed from the near side in two cells, one bar at a time: that part alone drops to 2 of 4 and reads NOT, and no other part moves (a 1.29x spread, 31% off the lab reference, 32% off H183's, 1.15x later, 1.15x heat, a 1.18x GPU spread, a 15% form)",
       bad.length === 0, bad.join(" | ") || "all seven");
}
// heat is a difference either way: a card that got FASTER is just as much a change as one that got slower
{
    const slower = (key) => ({ ...base(key), LATE: { median: 9 / 1.44, gpuMs: 5 } });
    const per = { "HANG 5": slower("HANG 5"), "HANG 20": slower("HANG 20"), "TWIST 5": slower("TWIST 5") };
    const p = H.partsOf(reading(per));
    ok("4f HEAT MOVES IT is said when LATE came back FASTER than ALONE by the same margin, not only when it came back slower",
       p.heatMoves === 3, `heat ${p.heatMoves}/4`);
}
// the parts that cannot be read at all
{
    const r = reading({ all: { ALONE: { gpuMs: null, gpuRead: 0 }, PAIR: { gpuMs: null, gpuRead: 0 }, QUAD: { gpuMs: null, gpuRead: 0 }, LAB: { gpuMs: null, gpuRead: 0 }, GRAM: { gpuMs: null, gpuRead: 0 }, LATE: { gpuMs: null, gpuRead: 0 } } });
    const p = H.partsOf(r);
    ok("4c a device with no clock: WAITING reads NOT RUN rather than NO, and every other part is still given",
       p.stamped === false && p.waiting === 0 && H.verdictOf(r).includes("WAITING: NOT RUN (no timestamp-query)") && H.verdictOf(r).includes("THE FORM IS FREE"), H.verdictOf(r));
    const half = reading({ "HANG 5": { QUAD: { median: NaN } } });
    ok("4d a mix whose median is no number: that cell's spread is not a number and the cell says neither MIX MOVES IT nor WAITING, rather than reading one off the mixes that did arrive",
       !Number.isFinite(H.sharesOf(half, H.CELLS[0]).spread) && !H.sharesOf(half, H.CELLS[0]).mixMoves && !H.sharesOf(half, H.CELLS[0]).waiting,
       String(H.sharesOf(half, H.CELLS[0]).spread));
}
// ---- the five validity checks, each failed alone ---------------------------------------------------------------
{
    const rows = [
        ["1 software adapter", { adapter: "google / swiftshader" }, null, 1],
        ["2 a mix short of its steps", null, { "HANG 5": { LAB: { steps: H.STEPS - 1 } } }, 2],
        ["2 a mix that went not finite", null, { "TWIST 20": { PAIR: { finite: false } } }, 2],
        ["2 a mix that came off its pins", null, { "HANG 20": { QUAD: { pins: false } } }, 2],
        ["3 a mix that ended somewhere else", null, { "HANG 5": { LAB: { xs: [Float64Array.from([1, 2, 3]), Float64Array.from([4, 5, 7])] } } }, 3],
        ["3 a mix that kept fewer steps", null, { "TWIST 5": { GRAM: { xs: [Float64Array.from([1, 2, 3])] } } }, 3],
        ["4 stamping moved the median", null, { "HANG 5": { plainStamp: { median: 11.5 } } }, 4],
        ["4 stamping moved the step", null, { "HANG 20": { plainStamp: { xs: [Float64Array.from([1, 2, 3]), Float64Array.from([9, 9, 9])] } } }, 4],
        ["5 the load phase was short", { load: { seconds: H.LOAD_S - 1, steps: H.LOAD_STEPS, finite: true } }, null, 5],
        ["5 the load phase took too few steps", { load: { seconds: H.LOAD_S, steps: H.LOAD_STEPS - 1, finite: true } }, null, 5],
        ["5 the load phase went not finite", { load: { seconds: H.LOAD_S, steps: H.LOAD_STEPS, finite: false } }, null, 5],
        ["5 no load phase at all", { load: undefined }, null, 5],
    ];
    let bad = [];
    for (const [what, extra, per, id] of rows) {
        const r = reading(per || {}, extra || {});
        if (extra && "load" in extra) r.load = extra.load;
        const cs = H.checks(r), badOnes = cs.filter((c) => !c.pass).map((c) => c.id);
        if (J(badOnes) !== J([id]) || H.verdictOf(r) !== "NOT WEIGHED") bad.push(`${what} -> ${J(badOnes)}`);
    }
    ok("4e each validity check fails alone and makes the round NOT WEIGHED: a software adapter, a short mix, one that went not finite or off its pins, one that ended elsewhere or kept fewer steps, stamping that moved the median or the step, and a load phase short of its seconds, its steps or its finiteness, or missing",
       bad.length === 0, bad.join(" | ") || "all twelve");
}

// ---- 5: the loop drives the arms in turn and reads the arm under test's own numbers -----------------------------
const COST = { UNDER: 7, B0: 2, B1: 5, B2: 4 }, DEAR = 90, FOUND = { UNDER: 2, B0: 0, B1: 1, B2: 3 }, LATE_FOUND = 4, REFUSED_AT = 1;
function stand(bad = null) {
    const seen = [], log = [];
    let clock = 0;
    const residents = {};
    for (const form of ["cross", "gram"]) residents[form] = {
        bind(model, graph, o) {
            const id = seen.filter((e) => e.form === form).length === 0 ? "UNDER" : "B" + (seen.length - 1);
            const e = { id, form, o, steps: [], gone: 0, stats: { submissions: 0, halts: 0, detections: 0, pairs: 0, retakes: 0, searches: 0, stamped: 0 } };
            seen.push(e);
            return { stats: e.stats, destroy() { e.gone++; },
                // one step's clock comes back refused (gfx/gpuTimer.mjs returns null below its floor), and one step costs twice as much
                async readStamps() { return e.steps.map((_, i) => (i === REFUSED_AT ? null : 1e6 * (COST[id] || 1) * (i === 2 ? 2 : 1))); },
                async step(s, ctx, { iterations }) {
                    e.steps.push(iterations); e.stats.submissions++; log.push(id);
                    e.stats.searches += (e.steps.length > 2 && id === "UNDER" ? LATE_FOUND : FOUND[id] || 0);   // the rate changes halfway
                    clock += (COST[id] || 1) + (e.steps.length === 3 ? DEAR : 0);
                    const off = bad && bad.id === id && e.steps.length === 2;
                    for (let q = 0; q < s.positions.length; q++) s.positions[q] += 1e-5;
                    let r = 0;
                    for (let q = 0; q < model.n; q++) if (model.pinned[q]) { for (let c = 0; c < 3; c++) s.positions[3 * q + c] = ctx.pinTargets[3 * r + c] + (off && bad.what === "pins" ? 1e-9 : 0); r++; }
                    if (off && bad.what === "finite") s.positions[s.positions.length - 1] = NaN;   // after the pins, since a sheet may pin the last vertex
                    return { positions: s.positions };
                } };
        },
    };
    return { seen, log, now: () => clock, parts: { networks: { tiled: null }, residents } };
}
{
    const a = stand(), out = await H.runMix(H.CELLS[0], "QUAD", a.parts, { steps: 4, now: a.now, keep: 2 });
    const want = median([COST.UNDER, COST.UNDER, COST.UNDER + DEAR, COST.UNDER]);
    ok("5 a mix runs the arm under test and the mix's other arms from rest on their own states, one step each in turn with the first rotating, and reports the arm under test's own median, halves, searches a step, pairs, GPU median and the others' medians",
       a.seen.length === 4 && a.seen.every((e) => e.form === "cross" && e.steps.length === 4 && e.steps.every((k) => k === 5) && e.gone === 1)
       && a.log.join(",") === "UNDER,B0,B1,B2,B0,B1,B2,UNDER,B1,B2,UNDER,B0,B2,UNDER,B0,B1"
       && out.steps === 4 && out.median === want && out.first === median([COST.UNDER, COST.UNDER]) && out.last === median([COST.UNDER + DEAR, COST.UNDER])
       && out.searchesFirst === FOUND.UNDER && out.searchesLast === LATE_FOUND && out.besides === 3 && out.beside.length === 3 && out.xs.length === 2
       && out.finite && out.pins && out.gpuMs === COST.UNDER && out.gpuRead === 3 && out.form === "cross",
       `order ${a.log.join(",")}, median ${out.median}, halves ${out.first}/${out.last}, searches ${out.searchesFirst}/${out.searchesLast}, gpu ${out.gpuMs} of ${out.gpuRead}`);
    ok("5a a step whose clock came back refused is left out of the GPU median and out of its count, rather than counted as no time at all",
       out.gpuRead === 3 && out.gpuMs === COST.UNDER, `gpu ${out.gpuMs} ms of ${out.gpuRead} of 4 steps`);
    const b = stand(), alone = await H.runMix(H.CELLS[1], "GRAM", b.parts, { steps: 4, now: b.now, stamp: false });
    ok("5b the baseline mixes run the arm alone, GRAM binds it through the other module, and an unstamped run asks for no stamps and reports no GPU median",
       b.seen.length === 1 && b.seen[0].form === "gram" && !("stampSteps" in b.seen[0].o) && alone.besides === 0 && alone.gpuMs === null && alone.gpuRead === 0 && alone.form === "gram"
       && J(a.seen[0].o).includes('"stampSteps":4') && J(a.seen[0].o).includes('"devicePairs":true') && J(a.seen[0].o).includes('"selfContact"'),
       `${J(b.seen[0].o)} | gpu ${alone.gpuMs}`);
}
for (const what of ["finite", "pins"]) {
    const a = stand({ id: "UNDER", what }), out = await H.runMix(H.CELLS[2], "PAIR", a.parts, { steps: 4, now: a.now });
    const b = stand({ id: "B0", what }), two = await H.runMix(H.CELLS[2], "PAIR", b.parts, { steps: 4, now: b.now });
    ok(`5c a run where the arm under test goes ${what === "finite" ? "not finite" : "off its pins"} is reported so, and so is one where the arm BESIDE it does`,
       out[what] === false && two[what] === false, `${J([out.finite, out.pins])} ${J([two.finite, two.pins])}`);
}
{
    let t = 0;
    const a = stand(), out = await H.load(H.CELLS[0], a.parts, { seconds: 3, now: () => (t += 1000) });
    ok("5d the load phase steps the arm under test until its seconds are up, with no stamps, and reports what it did",
       out.steps === 2 && out.seconds === 4 && out.finite === true && a.seen.length === 1 && !("stampSteps" in a.seen[0].o) && a.seen[0].form === "cross" && a.seen[0].gone === 1,
       `${out.steps} steps, ${out.seconds} s`);
}

// ---- 6: a real device ------------------------------------------------------------------------------------------
const skip = headlessGpuSkipReason();
if (skip) { note(`rows 6 to 6c not run: ${skip}`); }
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__h184GateInstance = inst;
    const adapter = await inst.requestAdapter({ powerPreference: "high-performance" }), info = (adapter && adapter.info) || {};
    const name = [info.vendor, info.architecture, info.description].filter(Boolean).join(" / ") || "unnamed";
    const stampable = !!(adapter.features && adapter.features.has && adapter.features.has("timestamp-query"));
    const dev = await adapter.requestDevice(stampable ? { requiredFeatures: ["timestamp-query"] } : {});
    const dir = path.join(ENG, "physics/learned/nedo"), manifest = JSON.parse(fs.readFileSync(path.join(dir, "nedo-2026-12-08.manifest.json"), "utf8"));
    const o = { manifest, bytes: new Uint8Array(fs.readFileSync(path.join(dir, "nedo-2026-12-08.f32.bin"))), BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, ShaderStage: G.GPUShaderStage };
    const T = makeNedoGpuTiled(dev, o);
    const parts = { networks: { tiled: (i, p, g) => T.forward(i, p, g) },
                    residents: { cross: makeNedoResident(dev, { ...o, network: "tiled", edgeForm: "cross" }), gram: makeNedoResident(dev, { ...o, network: "tiled", edgeForm: "gram" }) } };
    const S = { ...H35.sceneFor("HANG"), iterations: 5 };
    const refuse1 = await tried(async () => parts.residents.cross.bind(S.model, S.graph, { gradient: LAB_GRADIENT, selfContact: S.contact, stampSteps: 4 }));
    ok("6 the clock refuses what it cannot honour: the step's pass is stamped only where the step is one pass, so asking for stamps without the pairs on the device is refused by name",
       typeof refuse1 === "string" && refuse1.includes("stampSteps needs the direct dispatch"), String(refuse1).slice(0, 120));
    const refuse2 = await tried(async () => parts.residents.cross.bind(S.model, S.graph, { gradient: LAB_GRADIENT, devicePairs: true, selfContact: S.contact }).readStamps());
    ok("6b an arm that was never stamped refuses to report stamps rather than returning an empty reading that would look like a measurement",
       typeof refuse2 === "string" && refuse2.includes("readStamps is for stampSteps"), String(refuse2).slice(0, 120));
    // 6b2: a SECOND device from the same adapter, asked for without the feature, so the refusal is exercised rather than assumed. A device
    // that was never granted timestamp-query cannot stamp a pass, and the probe must say so at bind rather than at the first step.
    if (!stampable) note(`row 6b2: ${name} offers no timestamp-query at all, so a device without it cannot be told from one with it here`);
    else {
        const bare = await (await inst.requestAdapter({ powerPreference: "high-performance" })).requestDevice();
        const hasIt = !!(bare.features && bare.features.has && bare.features.has("timestamp-query"));
        const R2 = makeNedoGpuTiled(bare, o) && makeNedoResident(bare, { ...o, network: "tiled", edgeForm: "cross" });
        const refused = await tried(async () => R2.bind(S.model, S.graph, { gradient: LAB_GRADIENT, selfContact: S.contact, devicePairs: true, stampSteps: 4 }));
        const allowed = await tried(async () => { const x = R2.bind(S.model, S.graph, { gradient: LAB_GRADIENT, selfContact: S.contact, devicePairs: true }); x.destroy(); return "bound"; });
        ok("6b2 a device asked for without the clock does not have it, and the probe refuses it by name at bind, while the same binding without stamps still binds",
           hasIt === false && typeof refused === "string" && refused.includes("stampSteps needs a device with timestamp-query") && allowed === "bound",
           `granted ${hasIt} | ${String(refused).slice(0, 90)} | ${allowed}`);
        R2.destroy();
    }
    if (!stampable) note(`row 6c: ${name} offers no timestamp-query, so the clock itself is not tried here`);
    else {
        const two = { steps: 2, keep: 2 };
        const alone = await H.runMix(H.CELLS[0], "ALONE", parts, two), gram = await H.runMix(H.CELLS[0], "GRAM", parts, two);
        const plain = await H.runMix(H.CELLS[0], "ALONE", parts, { ...two, stamp: false });
        const same = (a, b) => a.xs.length === b.xs.length && a.xs.every((x, i) => H35.maxDiff(x, b.xs[i]) === 0);
        ok("6c on a real device, two steps of the baseline: the clock comes back positive for every step, stamping leaves the step exactly where the unstamped arm leaves it, the two edge forms agree to the last bit on a sheet that forms no pair, and no arm finds one",
           Number.isFinite(alone.gpuMs) && alone.gpuMs > 0 && alone.gpuRead === 2 && alone.stamped === 2 && alone.submissions === 2
           && plain.gpuMs === null && plain.stamped === 0 && same(alone, plain) && same(alone, gram)
           && alone.pairs === 0 && gram.pairs === 0,
           `gpu ${alone.gpuMs} ms of ${alone.gpuRead}, stamped ${alone.stamped}, same as unstamped ${same(alone, plain)}, same as gram ${same(alone, gram)}`);
    }
    for (const k of Object.keys(parts.residents)) parts.residents[k].destroy();
}

console.log(fails ? `headToHead184-selfcheck: ${fails} FAILED` : "headToHead184-selfcheck: all checks pass");
exitCleanly(fails ? 1 : 0);
