#!/usr/bin/env node
// WebGLEngine/tools/ship/takeLplc2PopulationB.mjs -- UNNUMBERED (the version is chosen at ship time). Export-free on purpose: the library is brain/lplc2PopulationB.mjs, held by its gate.
//
// LINE B. This line of the LPLC2 / PVLP011 series ran on branch claude/epic-cori-2hm1my (tip 3b2f8fa20, 2026-12-10 to 12-13) in parallel with main's,
// from the same Part 121. Its write-up is brain/FLY_PVLP011_LINE_B_WIP.md. ITS PART NUMBERS ARE ITS OWN: a `registered` string "brain/FLY_RETINOTOPY_RF_WIP.md Part N"
// in line B's code and data names line B's Part N as it stood on that branch, NOT main's Part N (main's Parts 131 to 139 are other experiments). The strings are kept
// as written because the data files were committed unread with them. Two files collided with main's and were renamed with the code that reads them:
// ache2019FigS3B.json -> ache2019FigS3BLineB.json, lplc2PopulationGfPopOn.json -> lplc2PopulationGfPopOnLineB.json.
// THE COMMAND: line B's runs only, lifted verbatim from the branch's tools/ship/takeLplc2Population.mjs (its preamble and its ten handlers); every other mode is main's
// and stays in tools/ship/takeLplc2Population.mjs. Its messages still say [takeLplc2Population], as they did when the runs were taken.
//
//   node tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --pop-on [--write | --read]   Part 122: discs that pop on (Ache 2019 Figure S3B), DIV against SUB on LPLC2's share (brain/lplc2PopulationGfPopOnLineB.json)
//   node tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --edge-velocity [--write | --read]   Part 132: discs growing at 100-2000 deg/s (Ache 2019 Figure S4A's stimulus), does L range, do DIV and SUB part (brain/lplc2PopulationGfEdgeVelocity.json)
//   node tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --reach [--write | --read]   Part 134: can any of 17 stimuli put x = L / L_pk at 1.42 or more, and do DIV and SUB part there (brain/lplc2PopulationReach.json; no fly number)
//   node tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --adapted [--write | --read]   Part 136 (a): light adaptation as an option; Part 134's bright runs must become Part 102's to the bit (brain/lplc2PopulationAdapted.json)
//   node tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --gain-at [--write | --read]   Part 136 (b): Part 121's gain matched on each loom, DIV against SUB on the fly's peak times (brain/lplc2PopulationGfGainAt.json)
//   node tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --s3c [--write | --read]   Part 138: the fly's inhibition measured directly (Ache 2019 Figure S3C); the printed W_i1 against it; Part 136's matches on the fly's budget (brain/lplc2PopulationGfS3c.json)
//   node tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --fly-i1 [--write | --read]   Part 140: Part 121's BASE with W_i1 at the fly's scale (W* from Part 138), no PVLP011, on Figure 4B (brain/lplc2PopulationGfFlyI1.json)
//   node tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --held50 [--write | --read]   Part 144 (NOT BLIND, said there): Figure S4A's level 50-100 ms after the ramp, printed against fly-scaled V_i1 (brain/lplc2PopulationGfHeld50.json)
//   node tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --tail [--write | --read]   Part 146 (NOT BLIND, said there): does S4A's level fall against the model's across the halves of [ramp end + 50, + 100 ms) (brain/lplc2PopulationGfTail.json)
//   node tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --early [--write | --read]   Part 148 (NOT BLIND, said there): S4A's early half [ramp end + 50, + 75 ms) against baseline and against NONE's level (brain/lplc2PopulationGfEarly.json)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import * as P from "../../brain/lplc2PopulationB.mjs";
import * as GF from "../../brain/flyGfLoomModel.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), out = path.join(ENG, "brain", "lplc2PopulationRun.json"), rel = (f) => path.relative(ENG, f).replace(/\\/g, "/");
const cli = parseOrExit("takeLplc2PopulationB", { values: { "--side": "string", "--eyemap": "string" }, flags: ["--write", "--read", "--t4t5-status", "--reconstruction", "--deviations", "--gf", "--calibrated", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--per-cell", "--lc4", "--fine", "--split-half", "--speed", "--unrounded", "--lc4-sigmoid", "--pooled", "--grid", "--left-field", "--left-runner-up", "--swap-medians", "--table-s1", "--median-cells", "--placements", "--exchange", "--crossed-medians", "--pvlp011", "--pop-on", "--edge-velocity", "--reach", "--adapted", "--gain-at", "--s3c", "--fly-i1", "--held50", "--tail", "--early", "--orientation", "--cell-geometry", "--shuffled"] });
const data = () => JSON.parse(fs.readFileSync(path.join(ENG, "vendor", "male-cns", "giant-fiber-visual-retinotopy.json"), "utf8"));

const LEFT_GF89 = cli.flags.has("--gf") && cli.flags.has("--per-cell") && cli.values["--side"] === "L";   // PART 89: the one place --side and --eyemap go without --calibrated
if ((cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined) && !cli.flags.has("--calibrated") && !LEFT_GF89) { console.error("[takeLplc2Population] REFUSED: --side and --eyemap go with --calibrated (or --gf --per-cell --side L)"); process.exit(2); }
if (cli.flags.has("--calibrated") && cli.values["--side"] !== undefined && cli.values["--side"] !== "L" && cli.values["--side"] !== "R") { console.error(`[takeLplc2Population] REFUSED: --side ${cli.values["--side"]} -- R (Part 50) or L (Part 52)`); process.exit(2); }
// ---- PARTS 93 TO 96: one per-cell population at one loom position, coupled (Part 85's route); the rows against the fly ----
function perCellCoupled93(placed, cellOf, label, lc4For = null) {
    const population = [];
    for (const rv of P.POP.rvs) { const r = P.runLoom(rv, placed.cells, { cellOf }), pk = P.peakOf(r, rv); population.push({ rv, k: pk.k, tPeak: pk.tPeak, theta: pk.theta, height: pk.height, inMotion: pk.inMotion, trace: r.trace }); console.log(`[takeLplc2Population] ${label}, r/v ${rv * 1000} ms done`); }
    const scale = P.gfScale(population.find((p) => p.rv === 0.04).height);
    const rows = population.map((p) => { const stim = GF.loomStimulus(p.rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), g = P.gfWithPopulation(p.rv, p.trace, scale, { delay: P.DELAY59, ...(lc4For ? { lc4Of: lc4For(stim) } : {}) }); return { rv: p.rv, peak: g.peak, achePeak: g.achePeak }; });
    return { counted: placed.cells.filter((c) => c.counted).length, scale, population, rows };
}
const noTraces93 = (pop) => pop.map(({ trace, ...rest }) => rest);
const flyRows93 = (rows, fly) => rows.map((r) => { const f = fly.points.find((q) => Math.abs(q.rv - r.rv) < 1e-12); return { rv: r.rv, tGF: r.peak.t, tAche: r.achePeak.t, tFly: f.tPeakMs / 1000 }; });
const meanErr93 = (rows, k) => rows.reduce((a, r) => a + Math.abs(r[k] - r.tFly), 0) / rows.length;
const coupledFit93 = (rows) => P.fitPeaks(rows.map((r) => ({ rv: r.rv, tPeak: r.peak.t })));
function printRows93(rows, eRead, ms) { for (const r of rows) console.log(`  r/v ${(r.rv * 1000).toFixed(0).padStart(2)} ms: coupled ${ms(r.tGF)}; Ache's model ${ms(r.tAche)}; THE FLY ${ms(r.tFly)}; the margin ${ms(P.flyMargin(r.tFly, eRead))}`); }
function rightPerCellOf93() {
    const geo = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), "utf8")), field = P.builtCellValues(geo, JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationTerritoryRun.json"), "utf8"))).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c])), built = new Map();
    return { field, perLayer: geo.model.perLayer, byId, cellOf: (c) => { if (!built.has(c.bodyId)) { const g = byId.get(c.bodyId); if (!g) throw new Error(`no geometry for counted right cell ${c.bodyId}`); built.set(c.bodyId, P.cellOptionsWith({ arms: P.perCellArms(g, geo.model.perLayer, "rule").arms, field })); } return built.get(c.bodyId); } };
}
function leftPerCellOf93(field) {
    const lg = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGfPerCellLeft.json"), "utf8")).geometry, byId = new Map(lg.perCell.map((c) => [c.bodyId, c])), built = new Map();
    return { model: lg.model, byId, armsOf: (id) => P.perCellArms(byId.get(id), lg.model.perLayer, "rule").arms, cellOf: (c) => { if (!built.has(c.bodyId)) { const g = byId.get(c.bodyId); if (!g) throw new Error(`no geometry for counted left cell ${c.bodyId}`); built.set(c.bodyId, P.cellOptionsWith({ arms: P.perCellArms(g, lg.model.perLayer, "rule").arms, field })); } return built.get(c.bodyId); } };
}
const FLY93 = path.join(ENG, "brain", "ache2019Fig4b.json"), CAL93 = path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), LEFT91 = path.join(ENG, "brain", "lplc2PopulationGfPerCellLeft.json"), RIGHT86 = path.join(ENG, "brain", "lplc2PopulationGfPerCell.json");

if (cli.flags.has("--early")) {   // PART 148, registered first and NOT BLIND (said there): the early half's level against baseline (a record) and against NONE's (the test)
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined || ["--tail", "--held50", "--fly-i1", "--s3c", "--adapted", "--gain-at", "--reach", "--edge-velocity", "--pop-on", "--pvlp011", "--grid", "--calibrated", "--exchange", "--crossed-medians", "--lc4-sigmoid", "--pooled", "--ache", "--delay", "--refit"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --early goes with --gf --per-cell alone"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationGfEarly.json"), figIn = path.join(ENG, "brain", "ache2019FigS4aTraces.json"), edgeIn = path.join(ENG, "brain", "lplc2PopulationGfEdgeVelocity.json"), s3cIn = path.join(ENG, "brain", "lplc2PopulationGfS3c.json"), gridIn = path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const fig = JSON.parse(fs.readFileSync(figIn, "utf8")), edge = JSON.parse(fs.readFileSync(edgeIn, "utf8"));
    if (fig.registered !== "brain/FLY_RETINOTOPY_RF_WIP.md Part 142" || fig.columns.map((c) => c.velocityDegPerS).join() !== edge.velocities.map((x) => x.va).join()) { console.error(`[takeLplc2Population] STOPPED (Part 148's check): ${rel(figIn)} is not Part 142's reading at Part 132's four velocities`); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --gf --per-cell --early --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), f3 = (x) => (x >= 0 ? "+" : "") + x.toFixed(3);
        console.log("[takeLplc2Population] PART 148 (NOT BLIND: the fly's early-half levels were printed by Part 147, so reading 1 is a record; NONE's early level was not seen): S4A's early half [+50, +75 ms), LC11 x Kir, against baseline and against the model with no inhibition (N)");
        const cols = [];
        for (const c of run.columns) {
            const fl = P.flyEarly148(fig.columns.find((x) => x.velocityDegPerS === c.va).trace, 90 / c.va * 1000);
            console.log(`  ${String(c.va).padStart(4)} deg/s: fly ${fl.usable ? f3(fl.F) : "NOT USABLE"} mV (${fl.n} samples, sigma ${c.sigma.toFixed(3)}); N ${f3(c.N)}, fly - N ${fl.usable ? f3(fl.F - c.N) : "--"}; reported W ${f3(c.W)}, P ${f3(c.P)} mV`);
            if (fl.usable) cols.push({ F: fl.F, N: c.N, sigma: c.sigma });
        }
        const r = P.readEarly148(cols);
        if (r.r0) { console.log(`[takeLplc2Population] READING 0: ${r.r0}`); process.exit(0); }
        console.log(`[takeLplc2Population] READING 0: ${cols.length} usable columns`);
        console.log(`[takeLplc2Population] READING 1 (A RECORD -- the fly against its baseline): ${r.r1} -- mean ${f3(r.F)} mV against +-${r.sig.toFixed(3)}`);
        console.log(`[takeLplc2Population] READING 2 (the test -- the fly against the model's uninhibited level): ${r.r2} -- X ${f3(r.X)} mV against +-${r.sig.toFixed(3)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --early: would check the base form reproduces Part 132's committed peaks, then take the model's early-half level [ramp end + 50, + 75 ms) less its pre-stimulus mean for NONE, and for base with W* (from ${rel(s3cIn)}) and the printed W_i1, at the four velocities, writing ${rel(out)}; the fly's is read from ${rel(figIn)} at --read; pass --write to run (once: Part 148 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const grid = JSON.parse(fs.readFileSync(gridIn, "utf8")), s3c = JSON.parse(fs.readFileSync(s3cIn, "utf8")), K0 = GF.CONSTANTS, wStar = s3c.wStar, gain = edge.gain;
    const setup = (x) => { const tl = P.edgeVelocityTimeline(x.va), times = Array.from({ length: tl.n }, (_, k) => tl.t(k)); return { times, stim: tl.stim, lc4Of: P.sigmoidLc4Of96(tl.stim, grid.fit, grid.sv) }; };
    if (edge.velocities.some((x) => { const { times, stim, lc4Of } = setup(x); return x.trace.length !== times.length || P.shareOf122(times, stim, x.trace, edge.scale, { form: "base", b: gain.b, a: gain.a, lc4Of }).peak !== x.forms.base.peak; })) { console.error("[takeLplc2Population] STOPPED (Part 148's check): the base form does not reproduce Part 132's committed peaks; nothing written"); process.exit(2); }
    const columns = edge.velocities.map((x) => { const { times, stim, lc4Of } = setup(x), lev = (form, K) => { const g = P.gfOnTimeline(times, stim, x.trace, edge.scale, { form, lc4Of, K }); return P.modelEarly148(g.t, g.v, stim.stop); };
        return { va: x.va, sigma: fig.columns.find((c) => c.velocityDegPerS === x.va).sigmaMv, N: lev("none", K0), W: lev("base", { ...K0, W_i1: wStar }), P: lev("base", K0) }; });
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 148", notBlind: "the fly's early-half levels were printed by Part 147 (reading 1 is a record); NONE's early level was not seen (said in Part 148)", from: [rel(edgeIn), rel(s3cIn), rel(figIn) + " (sigma only; the fly's level is computed at --read)"], W_i1: K0.W_i1, wStar, windowS: [...P.EARLY148.windowS], columns }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- the base form reproduced Part 132's committed peaks; commit it before reading it (--gf --per-cell --early --read)`);
    process.exit(0);
}
if (cli.flags.has("--tail")) {   // PART 146, registered first and NOT BLIND (said there): the late half of [ramp end + 50, + 100 ms) less the early half, fly against model
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined || ["--held50", "--fly-i1", "--s3c", "--adapted", "--gain-at", "--reach", "--edge-velocity", "--pop-on", "--pvlp011", "--grid", "--calibrated", "--exchange", "--crossed-medians", "--lc4-sigmoid", "--pooled", "--ache", "--delay", "--refit"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --tail goes with --gf --per-cell alone"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationGfTail.json"), figIn = path.join(ENG, "brain", "ache2019FigS4aTraces.json"), edgeIn = path.join(ENG, "brain", "lplc2PopulationGfEdgeVelocity.json"), s3cIn = path.join(ENG, "brain", "lplc2PopulationGfS3c.json"), gridIn = path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const fig = JSON.parse(fs.readFileSync(figIn, "utf8")), edge = JSON.parse(fs.readFileSync(edgeIn, "utf8"));
    if (fig.registered !== "brain/FLY_RETINOTOPY_RF_WIP.md Part 142" || fig.columns.map((c) => c.velocityDegPerS).join() !== edge.velocities.map((x) => x.va).join()) { console.error(`[takeLplc2Population] STOPPED (Part 146's check): ${rel(figIn)} is not Part 142's reading at Part 132's four velocities`); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --gf --per-cell --tail --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), f3 = (x) => (x >= 0 ? "+" : "") + x.toFixed(3);
        console.log(`[takeLplc2Population] PART 146 (NOT BLIND: the window's mean and the stretch after it were seen; the halves were not): late half [+75, +100 ms) less early half [+50, +75 ms) of S4A, LC11 x Kir, against the base form with W* ${run.wStar.toFixed(4)} (W)`);
        const cols = [];
        for (const c of run.columns) {
            const fl = P.flyHalfFall146(fig.columns.find((x) => x.velocityDegPerS === c.va).trace, 90 / c.va * 1000);
            console.log(`  ${String(c.va).padStart(4)} deg/s: fly ${fl.usable ? f3(fl.d) : "NOT USABLE"} mV (${fl.nE} + ${fl.nL} samples, sigma ${c.sigma.toFixed(3)}); model W ${f3(c.dW)}; reported P ${f3(c.dP)}, NONE ${f3(c.dNone)} mV`);
            if (fl.usable) cols.push({ dF: fl.d, dW: c.dW, sigma: c.sigma });
        }
        const off = run.columns.filter((c) => Math.abs(c.dP - c.dW) > 0.001);
        console.log(`[takeLplc2Population] point 2 (reported, not a reading): ${off.length ? "FINDING -- the printed and fly-scaled half-differences part by more than 0.001 mV at " + off.map((c) => c.va).join(", ") + " deg/s" : "the printed and fly-scaled half-differences agree within 0.001 mV in every column"}`);
        const r = P.readTail146(cols);
        if (r.r0) { console.log(`[takeLplc2Population] READING 0: ${r.r0}`); process.exit(0); }
        console.log(`[takeLplc2Population] READING 0: ${cols.length} usable columns`);
        console.log(`[takeLplc2Population] READING 1 (does the fly's level move across the window?): ${r.r1} -- mean fly change ${f3(r.F)} mV against +-${r.sig.toFixed(3)}`);
        console.log(`[takeLplc2Population] READING 2 (a tail the model lacks?): ${r.r2} -- T ${f3(r.T)} mV against +-${r.sig.toFixed(3)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --tail: would check the base form reproduces Part 132's committed peaks, then take the model's late-less-early half-difference in [ramp end + 50, + 100 ms) with W* (from ${rel(s3cIn)}), the printed W_i1 and NONE at the four velocities, writing ${rel(out)}; the fly's is read from ${rel(figIn)} at --read; pass --write to run (once: Part 146 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const grid = JSON.parse(fs.readFileSync(gridIn, "utf8")), s3c = JSON.parse(fs.readFileSync(s3cIn, "utf8")), K0 = GF.CONSTANTS, wStar = s3c.wStar, gain = edge.gain;
    const setup = (x) => { const tl = P.edgeVelocityTimeline(x.va), times = Array.from({ length: tl.n }, (_, k) => tl.t(k)); return { times, stim: tl.stim, lc4Of: P.sigmoidLc4Of96(tl.stim, grid.fit, grid.sv) }; };
    if (edge.velocities.some((x) => { const { times, stim, lc4Of } = setup(x); return x.trace.length !== times.length || P.shareOf122(times, stim, x.trace, edge.scale, { form: "base", b: gain.b, a: gain.a, lc4Of }).peak !== x.forms.base.peak; })) { console.error("[takeLplc2Population] STOPPED (Part 146's check): the base form does not reproduce Part 132's committed peaks; nothing written"); process.exit(2); }
    const columns = edge.velocities.map((x) => { const { times, stim, lc4Of } = setup(x), fall = (form, K) => { const g = P.gfOnTimeline(times, stim, x.trace, edge.scale, { form, lc4Of, K }); return P.modelHalfFall146(g.t, g.v, stim.stop); };
        return { va: x.va, sigma: fig.columns.find((c) => c.velocityDegPerS === x.va).sigmaMv, dW: fall("base", { ...K0, W_i1: wStar }), dP: fall("base", K0), dNone: fall("none", K0) }; });
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 146", notBlind: "the window's fly mean (Part 145) and the stretch after it (Part 143) were seen; the halves were not (said in Part 146)", from: [rel(edgeIn), rel(s3cIn), rel(figIn) + " (sigma only; the fly's half-difference is computed at --read)"], W_i1: K0.W_i1, wStar, earlyS: [...P.TAIL146.earlyS], lateS: [...P.TAIL146.lateS], columns }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- the base form reproduced Part 132's committed peaks; commit it before reading it (--gf --per-cell --tail --read)`);
    process.exit(0);
}
if (cli.flags.has("--held50")) {   // PART 144, registered first and NOT BLIND (said there): S4A's level in [ramp end + 50, + 100 ms), printed against fly-scaled V_i1
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined || ["--fly-i1", "--s3c", "--adapted", "--gain-at", "--reach", "--edge-velocity", "--pop-on", "--pvlp011", "--grid", "--calibrated", "--exchange", "--crossed-medians", "--lc4-sigmoid", "--pooled", "--ache", "--delay", "--refit"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --held50 goes with --gf --per-cell alone"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationGfHeld50.json"), figIn = path.join(ENG, "brain", "ache2019FigS4aTraces.json"), edgeIn = path.join(ENG, "brain", "lplc2PopulationGfEdgeVelocity.json"), s3cIn = path.join(ENG, "brain", "lplc2PopulationGfS3c.json"), gridIn = path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const fig = JSON.parse(fs.readFileSync(figIn, "utf8")), edge = JSON.parse(fs.readFileSync(edgeIn, "utf8"));
    if (fig.registered !== "brain/FLY_RETINOTOPY_RF_WIP.md Part 142" || fig.columns.map((c) => c.velocityDegPerS).join() !== edge.velocities.map((x) => x.va).join()) { console.error(`[takeLplc2Population] STOPPED (Part 144's check): ${rel(figIn)} is not Part 142's reading at Part 132's four velocities`); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --gf --per-cell --held50 --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), f3 = (x) => (x >= 0 ? "+" : "") + x.toFixed(3);
        console.log(`[takeLplc2Population] PART 144 (NOT BLIND: the window was chosen after the traces were seen; less held than Part 142's): S4A's level in [ramp end + 50, + 100 ms), LC11 x Kir, against the base form with the printed W_i1 ${run.W_i1} (P) and W* ${run.wStar.toFixed(4)} (W)`);
        const cols = [];
        for (const c of run.columns) {
            const fl = P.flyLevel144(fig.columns.find((x) => x.velocityDegPerS === c.va).trace, 90 / c.va * 1000);
            console.log(`  ${String(c.va).padStart(4)} deg/s: fly ${fl.usable ? f3(fl.F) : "NOT USABLE"} mV (${fl.n} samples, sigma ${c.sigma.toFixed(3)}); P ${f3(c.P)}, W ${f3(c.W)}, P - W ${f3(c.P - c.W)}; reported NONE ${f3(c.none)} mV`);
            if (fl.usable) cols.push({ F: fl.F, sigma: c.sigma, P: c.P, W: c.W });
        }
        const r = P.readHeld144(cols);
        if (r.r0) { console.log(`[takeLplc2Population] READING 0: ${r.r0}`); process.exit(0); }
        console.log(`[takeLplc2Population] READING 0: ${cols.length} usable columns`);
        console.log(`[takeLplc2Population] READING 1 (is the reading precise enough?): ${r.r1} -- mean sigma ${r.sig.toFixed(3)} mV against half the mean |P - W|, ${r.half.toFixed(3)} mV`);
        if (r.r2) console.log(`[takeLplc2Population] READING 2 (which V_i1 does the level take?): ${r.r2} -- D ${f3(r.D)} mV against +-${r.sig.toFixed(3)}`);
        else console.log("[takeLplc2Population] READING 2: NOT MADE (reading 1: too noisy)");
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --held50: would check the base form reproduces Part 132's committed peaks, then take the model's level in [ramp end + 50, + 100 ms) with the printed W_i1 and with W* (from ${rel(s3cIn)}) at the four velocities, writing ${rel(out)}; the fly's level is read from ${rel(figIn)} at --read; pass --write to run (once: Part 144 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const grid = JSON.parse(fs.readFileSync(gridIn, "utf8")), s3c = JSON.parse(fs.readFileSync(s3cIn, "utf8")), K0 = GF.CONSTANTS, wStar = s3c.wStar, gain = edge.gain;
    const setup = (x) => { const tl = P.edgeVelocityTimeline(x.va), times = Array.from({ length: tl.n }, (_, k) => tl.t(k)); return { tl, times, stim: tl.stim, lc4Of: P.sigmoidLc4Of96(tl.stim, grid.fit, grid.sv) }; };
    if (edge.velocities.some((x) => { const { times, stim, lc4Of } = setup(x); return x.trace.length !== times.length || P.shareOf122(times, stim, x.trace, edge.scale, { form: "base", b: gain.b, a: gain.a, lc4Of }).peak !== x.forms.base.peak; })) { console.error("[takeLplc2Population] STOPPED (Part 144's check): the base form does not reproduce Part 132's committed peaks; nothing written"); process.exit(2); }
    const columns = edge.velocities.map((x) => { const { times, stim, lc4Of } = setup(x), lev = (form, K) => { const g = P.gfOnTimeline(times, stim, x.trace, edge.scale, { form, lc4Of, K }); return P.modelLevel144(g.t, g.v, stim.stop); };
        return { va: x.va, sigma: fig.columns.find((c) => c.velocityDegPerS === x.va).sigmaMv, P: lev("base", K0), W: lev("base", { ...K0, W_i1: wStar }), none: lev("none", K0) }; });
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 144", notBlind: "the window was chosen after S4A's traces and Part 142's partial means were seen (said in Part 144)", from: [rel(edgeIn), rel(s3cIn), rel(figIn) + " (sigma only; the fly's level is computed at --read)"], W_i1: K0.W_i1, wStar, windowS: [...P.HELD144.windowS], columns }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- the base form reproduced Part 132's committed peaks; commit it before reading it (--gf --per-cell --held50 --read)`);
    process.exit(0);
}
if (cli.flags.has("--fly-i1")) {   // PART 140, registered first: V_i1 at the fly's scale (W* from S3C), no PVLP011, against Figure 4B
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined || ["--s3c", "--adapted", "--gain-at", "--reach", "--edge-velocity", "--pop-on", "--pvlp011", "--grid", "--calibrated", "--exchange", "--crossed-medians", "--lc4-sigmoid", "--pooled", "--ache", "--delay", "--refit"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --fly-i1 goes with --gf --per-cell alone"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationGfFlyI1.json"), s3cIn = path.join(ENG, "brain", "lplc2PopulationGfS3c.json"), gridIn = path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json"), p121In = path.join(ENG, "brain", "lplc2PopulationGfPvlp011.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const s3c = JSON.parse(fs.readFileSync(s3cIn, "utf8"));
    if (s3c.registered !== "brain/FLY_RETINOTOPY_RF_WIP.md Part 138" || !Array.isArray(s3c.matches)) { console.error(`[takeLplc2Population] STOPPED (Part 140's check): ${rel(s3cIn)} is not Part 138's run with its matches`); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --gf --per-cell --fly-i1 --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), fly = JSON.parse(fs.readFileSync(FLY93, "utf8")), p121 = JSON.parse(fs.readFileSync(p121In, "utf8")), eRead = fly.eRead / 1000, ms = (x) => (x * 1000).toFixed(1);
        const tFly = (rv) => fly.points.find((q) => Math.abs(q.rv - rv) < 1e-12).tPeakMs / 1000, rowsOf = (list, k) => list.map((r) => ({ rv: r.rv, tGF: r[k], tFly: tFly(r.rv) }));
        const m40 = s3c.matches.find((m) => m.rv === 0.04), mW = meanErr93(rowsOf(run.rows, "flyW"), "tGF"), mD = meanErr93(rowsOf(m40.rows, "div"), "tGF"), mS = meanErr93(rowsOf(m40.rows, "sub"), "tGF"), best = Math.min(mD, mS);
        console.log(`[takeLplc2Population] PART 140: Part 121's BASE with W_i1 = W* ${run.wStar.toFixed(4)} (from ${rel(s3cIn)}; printed ${run.W_i1}), no PVLP011, against ${rel(FLY93)}`);
        console.log(`  peaks: BASE-W* ${run.rows.map((r) => ms(r.flyW)).join(" / ")} ms; the fly ${run.rows.map((r) => ms(tFly(r.rv))).join(" / ")} ms`);
        console.log(`  mean |error|: BASE-W* ${ms(mW)} ms; on the fly's budget at r/v 40 ms (Part 139) DIV ${ms(mD)}, SUB ${ms(mS)} ms; reported: printed BASE ${ms(meanErr93(rowsOf(p121.rows, "base"), "tGF"))} ms, NONE ${ms(meanErr93(rowsOf(p121.rows, "none"), "tGF"))} ms, W_i1 = s x ${run.W_i1} = ${run.wS.toFixed(4)}: ${ms(meanErr93(rowsOf(run.rows, "sW"), "tGF"))} ms (${run.rows.map((r) => ms(r.sW)).join(" / ")})`);
        console.log(`[takeLplc2Population] READING 1 (Part 57's rule): ${P.readFly57(rowsOf(run.rows, "flyW"), eRead)}`);
        const w2 = P.readLeft140(mW, best);
        console.log(`[takeLplc2Population] READING 2 (is anything left for PVLP011?): ${w2} -- ${w2 === "PVLP011 IN V_i1's PLACE IS NEARER" ? "a gap on Figure 4B a PVLP011 on top could close: the second half is worth registering (a fit, S4A held out)" : "no measurable gap on Figure 4B: the second half is not registered on this figure"}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --fly-i1: would check Part 121's BASE reproduces its committed peaks, then take its four peaks with W_i1 = W* (from ${rel(s3cIn)}) and with W_i1 = s x the printed, writing ${rel(out)}; pass --write to run (once: Part 140 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const grid = JSON.parse(fs.readFileSync(gridIn, "utf8")), pos = grid.positions.find((q) => q.loom.az === P.ACHE55.az && q.loom.el === P.ACHE55.el), p121 = JSON.parse(fs.readFileSync(p121In, "utf8"));
    const lc4For = (stim) => P.sigmoidLc4Of96(stim, grid.fit, grid.sv), K0 = GF.CONSTANTS, wStar = s3c.wStar, wS = s3c.s * K0.W_i1;
    const peak = (p, K) => { const stim = GF.loomStimulus(p.rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 }); return P.gfWithPvlp011(p.rv, p.trace, pos.scale, { lc4Of: lc4For(stim), form: "base", K }).peak.t; };
    if (pos.population.some((p, i) => peak(p, K0) !== p121.rows[i].base)) { console.error("[takeLplc2Population] STOPPED (Part 140's check): Part 121's BASE does not reproduce its committed peaks; nothing written"); process.exit(2); }
    const rows = pos.population.map((p) => ({ rv: p.rv, flyW: peak(p, { ...K0, W_i1: wStar }), sW: peak(p, { ...K0, W_i1: wS }) }));
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 140", from: [rel(s3cIn), rel(gridIn) + " at (" + P.ACHE55.az + ", " + P.ACHE55.el + ")", rel(p121In)], W_i1: K0.W_i1, wStar, s: s3c.s, wS, rows }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- Part 121's BASE reproduced its committed peaks; commit it before reading it (--gf --per-cell --fly-i1 --read)`);
    process.exit(0);
}
if (cli.flags.has("--s3c")) {   // PART 138, registered first: the fly's inhibition measured directly (Ache 2019 Figure S3C, LPLC2 silenced); readings 1-3
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined || ["--adapted", "--gain-at", "--reach", "--edge-velocity", "--pop-on", "--pvlp011", "--grid", "--calibrated", "--exchange", "--crossed-medians", "--lc4-sigmoid", "--pooled", "--ache", "--delay", "--refit"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --s3c goes with --gf --per-cell alone"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationGfS3c.json"), figIn = path.join(ENG, "brain", "ache2019FigS3C.json"), gridIn = path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json"), p136In = path.join(ENG, "brain", "lplc2PopulationGfGainAt.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const G = P.S3C138, fig = JSON.parse(fs.readFileSync(figIn, "utf8"));
    if (fig.registered !== "brain/FLY_RETINOTOPY_RF_WIP.md Part 138" || fig.points.map((p) => p.sizeDeg).join() !== G.sizes.join()) { console.error(`[takeLplc2Population] STOPPED (Part 138's check): ${rel(figIn)} is not Part 138's reading at the six sizes ${G.sizes.join(", ")}`); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --gf --per-cell --s3c --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), fly = JSON.parse(fs.readFileSync(FLY93, "utf8")), eRead = fly.eRead / 1000, ms = (x) => (x * 1000).toFixed(1), mv = (x) => (x >= 0 ? "+" : "") + x.toFixed(3);
        const tFly = (rv) => fly.points.find((q) => Math.abs(q.rv - rv) < 1e-12).tPeakMs / 1000, p90 = run.fly.find((p) => p.sizeDeg === 90), m90 = run.model.find((m) => m.sizeDeg === 90);
        console.log(`[takeLplc2Population] PART 138: the Giant Fibre's mean potential on a held disc, LPLC2 silenced (${rel(figIn)}), against the printed model's W_i1 V_i1 (W_i1 ${run.W_i1})`);
        for (const [i, p] of run.fly.entries()) console.log(`  ${String(p.sizeDeg).padStart(2)} deg: fly ${mv(p.meanMv)} +- ${p.semMv.toFixed(3)} mV; printed W_i1 V_i1 ${mv(run.model[i].w)} mV (V_i1 alone ${mv(run.model[i].v)}); DIV, SUB, NONE 0`);
        const w1 = P.readInhibition138(p90), w2 = P.readPrinted138(m90.w, p90);
        console.log(`[takeLplc2Population] READING 1 (an inhibition LPLC2 does not drive?): ${w1} -- at 90 deg ${mv(p90.meanMv)} + 2 x ${p90.semMv.toFixed(3)} = ${mv(p90.meanMv + 2 * p90.semMv)} mV`);
        console.log(`[takeLplc2Population] READING 2 (the printed weight): ${w2} -- W_i1 V_i1(90) ${mv(m90.w)} against ${mv(p90.meanMv)} +- ${(2 * p90.semMv).toFixed(3)} mV; reported: W* ${run.wStar.toFixed(3)} (printed ${run.W_i1}), s ${run.s.toFixed(4)}`);
        if (!run.matches) { console.log("[takeLplc2Population] READING 3: NOT MADE (reading 1 found no inhibition)"); process.exit(0); }
        const words = [];
        for (const m of run.matches) {
            if (!m.gain) { console.log(`  matched on r/v ${m.rv * 1000} ms: NO GAIN SPENDS THE BUDGET (${m.why})`); words.push({ rv: m.rv, word: null }); continue; }
            const rows = (form) => m.rows.map((r) => ({ rv: r.rv, tGF: r[form], tFly: tFly(r.rv) })), mD = meanErr93(rows("div"), "tGF"), mS = meanErr93(rows("sub"), "tGF"), w = P.readMatch136(mD, mS);
            words.push({ rv: m.rv, word: w });
            console.log(`  matched on r/v ${m.rv * 1000} ms, fly's budget ${m.gain.budget.toFixed(4)} mV: b ${m.gain.b.toFixed(4)}, a ${m.gain.a.toFixed(4)}; DIV ${m.rows.map((r) => ms(r.div)).join(" / ")}; SUB ${m.rows.map((r) => ms(r.sub)).join(" / ")} ms`);
            console.log(`      mean |error| DIV ${ms(mD)} ms, SUB ${ms(mS)} ms -> READING 3: ${w}; Part 57's: DIV ${P.readFly57(rows("div"), eRead)}, SUB ${P.readFly57(rows("sub"), eRead)}`);
        }
        console.log(`[takeLplc2Population] READING 3 (over the matches): ${P.readMatches136(words)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --s3c: would compare the printed model's held-disc inhibition with ${rel(figIn)} at ${G.sizes.join(", ")} deg and, if the fly has an inhibition LPLC2 does not drive, match Part 136's four looms on the fly's budget (checked first against Part 136's gains at s = 1), writing ${rel(out)}; pass --write to run (once: Part 138 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const grid = JSON.parse(fs.readFileSync(gridIn, "utf8")), pos = grid.positions.find((q) => q.loom.az === P.ACHE55.az && q.loom.el === P.ACHE55.el), p136 = JSON.parse(fs.readFileSync(p136In, "utf8"));
    const tr = (rv) => pos.population.find((p) => p.rv === rv).trace;
    if (p136.matches.some((m) => !m.gain || JSON.stringify(P.pvlpGainScaled138(m.rv, tr(m.rv), pos.scale, 1)) !== JSON.stringify(m.gain))) { console.error("[takeLplc2Population] STOPPED (Part 138's check): at s = 1 the gain is not Part 136's committed gain at every loom; nothing written"); process.exit(2); }
    const model = G.sizes.map((size) => ({ sizeDeg: size, ...P.heldInhibition138(size) })), p90 = fig.points.find((p) => p.sizeDeg === 90), m90 = model.find((m) => m.sizeDeg === 90);
    const s = p90.meanMv / m90.w, flyPts = fig.points.map((p) => ({ sizeDeg: p.sizeDeg, meanMv: p.meanMv, semMv: p.semMv }));
    let matches = null;
    if (P.readInhibition138(p90) === "THE FLY HAS AN INHIBITION LPLC2 DOES NOT DRIVE") {
        const lc4For = (stim) => P.sigmoidLc4Of96(stim, grid.fit, grid.sv); matches = [];
        for (const R of G.matches) {
            let gain; try { gain = P.pvlpGainScaled138(R, tr(R), pos.scale, s); } catch (e) { if (!/no divisive gain spends the budget/.test(e.message)) throw e; matches.push({ rv: R, gain: null, why: e.message, rows: null }); continue; }
            const rows = pos.population.map((p) => { const stim = GF.loomStimulus(p.rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), o = { lc4Of: lc4For(stim) }, pk = (form) => P.gfWithPvlp011(p.rv, p.trace, pos.scale, { ...o, form, b: gain.b, a: gain.a }).peak.t;
                return { rv: p.rv, base: pk("base"), div: pk("div"), sub: pk("sub"), none: pk("none") }; });
            matches.push({ rv: R, gain, rows });
        }
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 138", from: [rel(figIn), rel(gridIn) + " at (" + P.ACHE55.az + ", " + P.ACHE55.el + ")", rel(p136In)], W_i1: GF.CONSTANTS.W_i1, fly: flyPts, model, s, wStar: P.weightFit138(flyPts), scale: pos.scale, matches }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- at s = 1 the gain reproduced Part 136's at all four looms; commit it before reading it (--gf --per-cell --s3c --read)`);
    process.exit(0);
}
if (cli.flags.has("--adapted")) {   // PART 136 (a), registered first: light adaptation at the front end, an option; a check whose outcome is arithmetic
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined || ["--gain-at", "--reach", "--edge-velocity", "--pop-on", "--pvlp011", "--grid", "--calibrated", "--exchange", "--crossed-medians", "--lc4-sigmoid", "--pooled", "--ache", "--delay", "--refit"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --adapted goes with --gf --per-cell alone"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationAdapted.json"), gridIn = path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --gf --per-cell --adapted --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), grid = JSON.parse(fs.readFileSync(gridIn, "utf8")), pos = grid.positions.find((q) => q.loom.az === P.ACHE55.az && q.loom.el === P.ACHE55.el);
        const same = run.runs.map((r) => { const ref = pos.population.find((p) => p.rv === r.rv).trace; return { id: r.id, same: r.trace.length === ref.length && r.trace.every((x, i) => x === ref[i]), x: pos.scale * Math.max(...r.trace) / run.Lpk }; });
        console.log(`[takeLplc2Population] PART 136 (a): ${run.runs.length} runs with light adaptation (frames x 0.5 / the background), against Part 102's committed traces at (50, 11)`);
        for (const r of same) console.log(`  ${r.id.padEnd(26)} ${r.same ? "EQUAL to the bit" : "DIFFERS"}; x ${r.x.toFixed(3)}`);
        console.log(`[takeLplc2Population] THE CHECK: ${same.every((r) => r.same) ? "ADAPTED AS PREDICTED" : "THE ADAPTATION IS NOT AS DEFINED"}${same.every((r) => r.same) ? ` -- under it Part 134's reading I reads ${P.readReach134(same.map((r) => ({ id: r.id, x: r.x }))).word} on these runs (A and C were on 0.5, factor exactly 1)` : ""}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --adapted: would run Part 102's r/v 10 ms loom on 0.5 and Part 134's four bright-background looms through the right per-cell population with light adaptation, and write the traces to ${rel(out)}; pass --write to run (once: Part 136 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const grid = JSON.parse(fs.readFileSync(gridIn, "utf8")), pos = grid.positions.find((q) => q.loom.az === P.ACHE55.az && q.loom.el === P.ACHE55.el);
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), R = rightPerCellOf93(), loom102 = P.gridPositions95("R").find((q) => q.az === P.ACHE55.az && q.el === P.ACHE55.el), placed = P.placeCellsCalibrated(cal, { centre: loom102 });
    const Lpk = pos.scale * Math.max(...pos.population.find((p) => p.rv === 0.04).trace), runs = [];
    const one = (id, rv, bg) => { const tl = P.loomTimeline(rv), r = P.runLoom(rv, placed.cells, { cellOf: R.cellOf, timeline: tl, frameOf: P.adaptedFrameOf((k) => P.reachFrame(tl.theta(k), { bg })) }); runs.push({ id, rv, bg, trace: r.trace }); console.log(`[takeLplc2Population] Part 136 (a), ${id} done`); };
    one("r/v 10 on 0.5, adapted", 0.01, 0.5);
    for (const rv of P.REACH134.rvs) one(`B r/v ${rv * 1000} bright, adapted`, rv, P.REACH134.brightBg);
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 136 (a)", from: rel(gridIn) + " at (" + P.ACHE55.az + ", " + P.ACHE55.el + ")", counted: placed.cells.filter((c) => c.counted).length, level: P.ADAPT136.level, Lpk, runs }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--gf --per-cell --adapted --read)`);
    process.exit(0);
}
if (cli.flags.has("--gain-at")) {   // PART 136 (b), registered first: Part 120's budget principle on each loom; DIV against SUB on the fly's four peak times at every match
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined || ["--adapted", "--reach", "--edge-velocity", "--pop-on", "--pvlp011", "--grid", "--calibrated", "--exchange", "--crossed-medians", "--lc4-sigmoid", "--pooled", "--ache", "--delay", "--refit"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --gain-at goes with --gf --per-cell alone"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationGfGainAt.json"), gridIn = path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json"), p121In = path.join(ENG, "brain", "lplc2PopulationGfPvlp011.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --gf --per-cell --gain-at --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), fly = JSON.parse(fs.readFileSync(FLY93, "utf8")), eRead = fly.eRead / 1000, ms = (x) => (x * 1000).toFixed(1);
        const tFly = (rv) => fly.points.find((q) => Math.abs(q.rv - rv) < 1e-12).tPeakMs / 1000;
        console.log(`[takeLplc2Population] PART 136 (b): Part 120's budget principle matched on each loom; four peak times against the fly (${rel(FLY93)})`);
        const words = [];
        for (const m of run.matches) {
            if (!m.gain) { console.log(`  matched on r/v ${m.rv * 1000} ms: NO GAIN SPENDS THE BUDGET (${m.why})`); words.push({ rv: m.rv, word: null }); continue; }
            const rows = (form) => m.rows.map((r) => ({ rv: r.rv, tGF: r[form], tFly: tFly(r.rv) })), mD = meanErr93(rows("div"), "tGF"), mS = meanErr93(rows("sub"), "tGF"), w = P.readMatch136(mD, mS);
            words.push({ rv: m.rv, word: w });
            console.log(`  matched on r/v ${m.rv * 1000} ms: b ${m.gain.b.toFixed(4)}, a ${m.gain.a.toFixed(4)} (SUB = W_LPLC2 x ${(1 - m.gain.a).toFixed(4)}); DIV ${m.rows.map((r) => ms(r.div)).join(" / ")}; SUB ${m.rows.map((r) => ms(r.sub)).join(" / ")} ms`);
            console.log(`      mean |error| DIV ${ms(mD)} ms, SUB ${ms(mS)} ms -> READING 1: ${w}; Part 57's: DIV ${P.readFly57(rows("div"), eRead)}, SUB ${P.readFly57(rows("sub"), eRead)}`);
        }
        const b0 = run.matches.find((m) => m.gain).rows, rowsB = (form) => b0.map((r) => ({ rv: r.rv, tGF: r[form], tFly: tFly(r.rv) }));
        console.log(`  the fly: ${b0.map((r) => ms(tFly(r.rv))).join(" / ")} ms; reported, gain-free: BASE ${ms(meanErr93(rowsB("base"), "tGF"))} ms, NONE ${ms(meanErr93(rowsB("none"), "tGF"))} ms`);
        console.log(`[takeLplc2Population] READING 2 (over the matches): ${P.readMatches136(words)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --gain-at: would match Part 120's budget on each of the r/v ${P.ADAPT136.matches.map((r) => r * 1000).join(", ")} ms looms, check the r/v 40 match is Part 121's exactly, and write each match's gain and four peaks to ${rel(out)}; pass --write to run (once: Part 136 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const grid = JSON.parse(fs.readFileSync(gridIn, "utf8")), pos = grid.positions.find((q) => q.loom.az === P.ACHE55.az && q.loom.el === P.ACHE55.el), p121 = JSON.parse(fs.readFileSync(p121In, "utf8"));
    const lc4For = (stim) => P.sigmoidLc4Of96(stim, grid.fit, grid.sv), matches = [];
    for (const R of P.ADAPT136.matches) {
        let gain; try { gain = P.pvlpGainAt136(R, pos.population.find((p) => p.rv === R).trace, pos.scale); } catch (e) { if (!/no divisive gain spends the budget/.test(e.message)) throw e; matches.push({ rv: R, gain: null, why: e.message, rows: null }); continue; }
        const rows = pos.population.map((p) => { const stim = GF.loomStimulus(p.rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), o = { lc4Of: lc4For(stim) }, pk = (form) => P.gfWithPvlp011(p.rv, p.trace, pos.scale, { ...o, form, b: gain.b, a: gain.a }).peak.t;
            return { rv: p.rv, base: pk("base"), div: pk("div"), sub: pk("sub"), none: pk("none") }; });
        matches.push({ rv: R, gain, rows });
    }
    const m40 = matches.find((m) => m.rv === 0.04);
    if (!m40 || !m40.gain || JSON.stringify(m40.gain) !== JSON.stringify(p121.gain) || m40.rows.some((r, i) => ["base", "div", "sub", "none"].some((f) => r[f] !== p121.rows[i][f]))) { console.error("[takeLplc2Population] STOPPED (Part 136's check): the r/v 40 ms match is not Part 121's gain and peaks exactly; nothing written"); process.exit(2); }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 136 (b)", from: [rel(gridIn) + " at (" + P.ACHE55.az + ", " + P.ACHE55.el + ")", rel(p121In)], delay: P.DELAY59, scale: pos.scale, matches }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- the r/v 40 ms match reproduced Part 121's gain and four peaks exactly; commit it before reading it (--gf --per-cell --gain-at --read)`);
    process.exit(0);
}
if (cli.flags.has("--reach")) {   // PART 134 (registered first): a model-only instrument check -- looms to larger final sizes, doubled contrast, two looms at once; x = L / L_pk and, for A and B, DIV's and SUB's shares
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined || ["--adapted", "--gain-at", "--edge-velocity", "--pop-on", "--pvlp011", "--grid", "--calibrated", "--exchange", "--crossed-medians", "--lc4-sigmoid", "--pooled", "--ache", "--delay", "--refit"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --reach goes with --gf --per-cell alone"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationReach.json"), gridIn = path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json"), gainIn = path.join(ENG, "brain", "lplc2PopulationGfPvlp011.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const G = P.REACH134;
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --gf --per-cell --reach --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), f2 = (x) => x.toFixed(2), f3 = (x) => x.toFixed(3);
        console.log(`[takeLplc2Population] PART 134: ${run.runs.length} stimuli at Ache's position (${run.counted} cells); L_pk ${run.Lpk.toExponential(4)} (the r/v 40 ms loom to 90 deg); the threshold x ${G.threshold}`);
        for (const r of run.runs) console.log(`  ${r.id.padEnd(22)} x ${f3(r.x)}${r.shares ? `; DIV share ${f2(r.shares.div.share)}, SUB ${f2(r.shares.sub.share)} mV, |gap| ${f2(Math.abs(r.shares.div.share - r.shares.sub.share))}` : " (no GF: two discs)"}`);
        const r1 = P.readReach134(run.runs.map((r) => ({ id: r.id, x: r.x })));
        console.log(`[takeLplc2Population] READING I (does any stimulus reach x ${G.threshold}?): ${r1.word}${r1.reaching.length ? ` -- ${r1.reaching.join(", ")}` : ""} (largest x ${f3(Math.max(...run.runs.map((r) => r.x)))})`);
        const withShares = run.runs.filter((r) => r1.reaching.includes(r.id) && r.shares).map((r) => ({ id: r.id, gap: Math.abs(r.shares.div.share - r.shares.sub.share) }));
        console.log(`[takeLplc2Population] READING II (where it reaches, do the forms part?): ${r1.word !== "IT REACHES" ? "NOT MADE (reading I: none reaches)" : withShares.length === 0 ? "NOT MADE (only the two-disc run reaches, and it carries no shares)" : (() => { const r2 = P.readPartAt134(withShares); return `${r2.word}${r2.at.length ? ` -- ${r2.at.join(", ")}` : ""}`; })()}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --reach: would check the route reproduces Part 102's r/v 10 ms trace at Ache's position, then run 17 stimuli (the four r/v looms to ${G.finals.join(", ")} deg; the four to 90 on a background of ${G.brightBg}; two r/v ${G.twoRv * 1000} ms discs at ${G.offsets.join(" and ")} deg) and write each one's x and, for A and B, DIV's and SUB's shares to ${rel(out)}; pass --write to run (once: Part 134 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const grid = JSON.parse(fs.readFileSync(gridIn, "utf8")), pos = grid.positions.find((q) => q.loom.az === P.ACHE55.az && q.loom.el === P.ACHE55.el), gainRun = JSON.parse(fs.readFileSync(gainIn, "utf8"));
    const gain = P.pvlpGain110(pos.population.find((p) => p.rv === 0.04).trace, pos.scale);
    if (JSON.stringify(gain) !== JSON.stringify(gainRun.gain) || pos.scale !== gainRun.scale) { console.error("[takeLplc2Population] STOPPED (Part 134's check): the gain or scale is not Part 121's"); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), R = rightPerCellOf93(), loom102 = P.gridPositions95("R").find((q) => q.az === P.ACHE55.az && q.el === P.ACHE55.el), placed = P.placeCellsCalibrated(cal, { centre: loom102 });
    const ref = pos.population.find((p) => p.rv === 0.01), again = P.runLoom(0.01, placed.cells, { cellOf: R.cellOf });
    if (again.trace.length !== ref.trace.length || again.trace.some((x, i) => x !== ref.trace[i])) { console.error("[takeLplc2Population] STOPPED (Part 134's check): this route's r/v 10 ms trace is not Part 102's; nothing written"); process.exit(2); }
    console.log(`[takeLplc2Population] the route reproduced Part 102's r/v 10 ms trace at Ache's position, frame for frame (${ref.trace.length} frames, ${again.counted} cells)`);
    const Lpk = pos.scale * Math.max(...pos.population.find((p) => p.rv === 0.04).trace), runs = [];
    const shares = (rv, theta1, trace) => { const tl = P.loomTimeline(rv, { theta1 }), stim = GF.loomStimulus(rv, { theta0: P.POP.theta0, theta1 }), times = Array.from({ length: tl.n }, (_, k) => P.frameTime(tl, k)), lc4Of = P.sigmoidLc4Of96(stim, grid.fit, grid.sv);
        return Object.fromEntries(["div", "sub"].map((form) => [form, P.shareOf122(times, stim, trace, pos.scale, { form, b: gain.b, a: gain.a, lc4Of })])); };
    for (const theta1 of G.finals) for (const rv of G.rvs) {   // A: larger final sizes
        const tl = P.loomTimeline(rv, { theta1 }), r = P.runLoom(rv, placed.cells, { cellOf: R.cellOf, timeline: tl }), id = `A r/v ${rv * 1000} to ${theta1}`;
        runs.push({ id, kind: "A", rv, theta1, x: pos.scale * Math.max(...r.trace) / Lpk, shares: shares(rv, theta1, r.trace), trace: r.trace }); console.log(`[takeLplc2Population] Part 134, ${id} done`);
    }
    for (const rv of G.rvs) {   // B: doubled contrast (background 1.0), to 90
        const tl = P.loomTimeline(rv), r = P.runLoom(rv, placed.cells, { cellOf: R.cellOf, timeline: tl, frameOf: (k) => P.reachFrame(tl.theta(k), { bg: G.brightBg }) }), id = `B r/v ${rv * 1000} bright`;
        runs.push({ id, kind: "B", rv, theta1: P.POP.theta1, x: pos.scale * Math.max(...r.trace) / Lpk, shares: shares(rv, P.POP.theta1, r.trace), trace: r.trace }); console.log(`[takeLplc2Population] Part 134, ${id} done`);
    }
    {   // C: two r/v 40 ms looms at once, to 90
        const tl = P.loomTimeline(G.twoRv), r = P.runLoom(G.twoRv, placed.cells, { cellOf: R.cellOf, timeline: tl, frameOf: (k) => P.reachFrame(tl.theta(k), { offsets: [...G.offsets] }) }), id = `C two r/v ${G.twoRv * 1000}`;
        runs.push({ id, kind: "C", rv: G.twoRv, theta1: P.POP.theta1, x: pos.scale * Math.max(...r.trace) / Lpk, shares: null, trace: r.trace }); console.log(`[takeLplc2Population] Part 134, ${id} done`);
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 134", from: [rel(gridIn) + " at (" + P.ACHE55.az + ", " + P.ACHE55.el + ")", rel(gainIn)], counted: placed.cells.filter((c) => c.counted).length, delay: P.DELAY59, scale: pos.scale, gain, Lpk, threshold: G.threshold, runs }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--gf --per-cell --reach --read)`);
    process.exit(0);
}
if (cli.flags.has("--edge-velocity")) {   // PART 132 (registered first): discs growing at a constant angular velocity at Ache's position, Part 121's forms (and NONE); readings 0 and 1 (no fly number kept: S3D labels no velocity)
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined || ["--adapted", "--gain-at", "--reach", "--pop-on", "--pvlp011", "--grid", "--calibrated", "--exchange", "--crossed-medians", "--lc4-sigmoid", "--pooled", "--ache", "--delay", "--refit"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --edge-velocity goes with --gf --per-cell alone"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationGfEdgeVelocity.json"), gridIn = path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json"), gainIn = path.join(ENG, "brain", "lplc2PopulationGfPvlp011.json"), flyIn = path.join(ENG, "brain", "ache2019FigS3dS4a.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const G = P.EDGEVEL132, fly = JSON.parse(fs.readFileSync(flyIn, "utf8"));
    if (JSON.stringify(fly.velocities.S4A) !== JSON.stringify(G.velocities) || fly.stimulus.factor !== 1 || fly.stimulus.thetaStartDeg !== 0 || fly.stimulus.thetaEndDeg !== G.theta1) { console.error(`[takeLplc2Population] STOPPED (Part 132's check): ${rel(flyIn)} does not give the velocities, factor 1 and 0 to ${G.theta1} degrees this route runs`); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --gf --per-cell --edge-velocity --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), f2 = (x) => x.toFixed(2), sh = (form) => run.velocities.map((r) => r.forms[form].share), pk = (form) => run.velocities.map((r) => r.forms[form].peak), Lp = run.velocities.map((r) => r.Lpeak);
        console.log(`[takeLplc2Population] PART 132: discs growing 0 to ${G.theta1} deg at ${G.velocities.join(", ")} deg/s at Ache's position (${run.counted} cells), Part 121's gain (DIV b ${run.gain.b.toFixed(4)}, SUB W_LPLC2 x ${(1 - run.gain.a).toFixed(4)})`);
        console.log(`  L's peak as x = L / L_pk: ${Lp.map((x) => (x / run.Lpk).toFixed(3)).join(" / ")} (L_pk, the r/v 40 ms run's: ${run.Lpk.toExponential(4)})`);
        for (const f of G.forms) console.log(`  ${f.toUpperCase().padEnd(4)} share ${sh(f).map(f2).join(" / ")} mV; peak ${pk(f).map(f2).join(" / ")} mV; half velocity ${G.velocities[P.halfIndex122(sh(f), G)] ?? "none"}`);
        const r0 = P.readRange132(Lp, run.Lpk);
        console.log(`[takeLplc2Population] READING 0 (does L range?): ${r0} (smallest x ${f2(Math.min(...Lp) / run.Lpk)}, largest / smallest ${f2(Math.max(...Lp) / Math.min(...Lp))})`);
        const big = f2(Math.max(...sh("div").map((x, i) => Math.abs(x - sh("sub")[i]))));
        console.log(`[takeLplc2Population] READING 1 (do the forms part?): ${r0 === "L RANGES" ? P.readPart132(sh("div"), sh("sub")) : "NOT MADE (reading 0: L does not range)"} (largest |DIV - SUB| ${big} mV)`);
        console.log(`[takeLplc2Population] READING 2 (which is nearer the fly?): NOT MADE -- no fly number kept (${rel(flyIn)}: S3D labels no velocity, so the panels share none)`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --edge-velocity: would check the route reproduces Part 102's r/v 10 ms trace at Ache's position, then run discs growing 0 to ${G.theta1} deg at ${G.velocities.join(", ")} deg/s through the right per-cell population and write each form's peak and share, and L's peak, to ${rel(out)}; pass --write to run (once: Part 132 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const grid = JSON.parse(fs.readFileSync(gridIn, "utf8")), pos = grid.positions.find((q) => q.loom.az === P.ACHE55.az && q.loom.el === P.ACHE55.el), gainRun = JSON.parse(fs.readFileSync(gainIn, "utf8"));
    const gain = P.pvlpGain110(pos.population.find((p) => p.rv === 0.04).trace, pos.scale);
    if (JSON.stringify(gain) !== JSON.stringify(gainRun.gain) || pos.scale !== gainRun.scale) { console.error("[takeLplc2Population] STOPPED (Part 132's check): the gain or scale is not Part 121's"); process.exit(2); }
    for (const p of pos.population) {
        const stim = GF.loomStimulus(p.rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), tl = P.loomTimeline(p.rv), times = Array.from({ length: tl.n }, (_, k) => P.frameTime(tl, k)), lc4Of = P.sigmoidLc4Of96(stim, grid.fit, grid.sv);
        for (const form of P.PVLP110.forms) { const a = P.gfOnTimeline(times, stim, p.trace, pos.scale, { form, b: gain.b, a: gain.a, lc4Of }), b = P.gfWithPvlp011(p.rv, p.trace, pos.scale, { form, b: gain.b, a: gain.a, lc4Of });
            if (a.v.length !== b.v.length || a.v.some((x, i) => x !== b.v[i])) { console.error(`[takeLplc2Population] STOPPED (Part 132's check): gfOnTimeline differs from gfWithPvlp011 at r/v ${p.rv}, ${form}`); process.exit(2); } }
    }
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), R = rightPerCellOf93(), loom102 = P.gridPositions95("R").find((q) => q.az === P.ACHE55.az && q.el === P.ACHE55.el), placed = P.placeCellsCalibrated(cal, { centre: loom102 });
    const ref = pos.population.find((p) => p.rv === 0.01), again = P.runLoom(0.01, placed.cells, { cellOf: R.cellOf });
    if (again.trace.length !== ref.trace.length || again.trace.some((x, i) => x !== ref.trace[i])) { console.error("[takeLplc2Population] STOPPED (Part 132's check): this route's r/v 10 ms trace is not Part 102's; nothing written"); process.exit(2); }
    console.log(`[takeLplc2Population] the route reproduced Part 102's r/v 10 ms trace at Ache's position, frame for frame (${ref.trace.length} frames, ${again.counted} cells); gfOnTimeline equals gfWithPvlp011 on all 4 looms x 4 forms`);
    const Lpk = pos.scale * Math.max(...pos.population.find((p) => p.rv === 0.04).trace), velocities = [];
    for (const va of G.velocities) {
        const tl = P.edgeVelocityTimeline(va), run = P.runLoom(va, placed.cells, { cellOf: R.cellOf, timeline: tl }), times = Array.from({ length: tl.n }, (_, k) => tl.t(k)), stim = tl.stim, lc4Of = P.sigmoidLc4Of96(stim, grid.fit, grid.sv);
        const forms = Object.fromEntries(G.forms.map((form) => [form, P.shareOf122(times, stim, run.trace, pos.scale, { form, b: gain.b, a: gain.a, lc4Of })]));
        velocities.push({ va, Lpeak: pos.scale * Math.max(...run.trace), forms, trace: run.trace });
        console.log(`[takeLplc2Population] Part 132, ${va} deg/s done`);
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 132", from: [rel(gridIn) + " at (" + P.ACHE55.az + ", " + P.ACHE55.el + ")", rel(gainIn), rel(flyIn)], counted: placed.cells.filter((c) => c.counted).length, delay: P.DELAY59, scale: pos.scale, gain, Lpk, theta1: G.theta1, preS: P.POP.preS, postS: P.POP.postS, velocities }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--gf --per-cell --edge-velocity --read)`);
    process.exit(0);
}
if (cli.flags.has("--pop-on")) {   // PART 122 (registered first): discs that pop on at Ache's position, Part 121's three forms (and NONE), each form's LPLC2 share against the fly's (Figure S3B)
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined || ["--adapted", "--gain-at", "--reach", "--edge-velocity", "--pvlp011", "--grid", "--calibrated", "--exchange", "--crossed-medians", "--lc4-sigmoid", "--pooled", "--ache", "--delay", "--refit"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --pop-on goes with --gf --per-cell alone"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationGfPopOnLineB.json"), gridIn = path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json"), gainIn = path.join(ENG, "brain", "lplc2PopulationGfPvlp011.json"), flyIn = path.join(ENG, "brain", "ache2019FigS3BLineB.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const G = P.POPON122;
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --gf --per-cell --pop-on --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), fly = JSON.parse(fs.readFileSync(flyIn, "utf8")), f2 = (x) => x.toFixed(2);
        const flyShare = G.sizes.map((s) => fly.lplc2Share.points.find((q) => q.sizeDeg === s).mV), flyCtl = G.sizes.map((s) => fly.series.control_LC11xKir.points.find((q) => q.sizeDeg === s).mV);
        const sh = (form) => run.sizes.map((r) => r.forms[form].share), pk = (form) => run.sizes.map((r) => r.forms[form].peak);
        console.log(`[takeLplc2Population] PART 122: discs that pop on at Ache's position (${run.counted} cells), Part 121's gain (DIV b ${run.gain.b.toFixed(4)}, SUB W_LPLC2 x ${(1 - run.gain.a).toFixed(4)}); sizes ${G.sizes.join(", ")} deg`);
        for (const f of ["div", "sub", "base", "none"]) console.log(`  ${f.toUpperCase().padEnd(4)} share ${sh(f).map(f2).join(" / ")} mV; peak ${pk(f).map(f2).join(" / ")}; half size ${G.sizes[P.halfIndex122(sh(f))] ?? "none"}`);
        console.log(`  THE FLY  share ${flyShare.map(f2).join(" / ")} mV; control peak ${flyCtl.map(f2).join(" / ")}; half size ${G.sizes[P.halfIndex122(flyShare)] ?? "none"}`);
        const r1 = P.readPart122(sh("div"), sh("sub"));
        console.log(`[takeLplc2Population] READING 1 (do the forms part?): ${r1} (largest |DIV - SUB| ${f2(Math.max(...sh("div").map((x, i) => Math.abs(x - sh("sub")[i]))))} mV)`);
        console.log(`[takeLplc2Population] READING 2 (which is nearer the fly?): ${r1 === "PART" ? P.readNearer122(sh("div"), sh("sub"), flyShare) : "NOT READ (reading 1 is not PART)"} (mean |error| DIV ${f2(P.meanAbs122(sh("div"), flyShare))}, SUB ${f2(P.meanAbs122(sh("sub"), flyShare))} mV)`);
        console.log(`  reported: mean |error| BASE ${f2(P.meanAbs122(sh("base"), flyShare))}, NONE ${f2(P.meanAbs122(sh("none"), flyShare))} mV; control peaks within 1 mV of the fly's at every size: DIV ${pk("div").every((x, i) => Math.abs(x - flyCtl[i]) <= 1)}, SUB ${pk("sub").every((x, i) => Math.abs(x - flyCtl[i]) <= 1)}, BASE ${pk("base").every((x, i) => Math.abs(x - flyCtl[i]) <= 1)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --pop-on: would check the route reproduces Part 102's r/v 10 ms trace at Ache's position, then run ${G.sizes.length} pop-on discs through the right per-cell population and write each form's peak and share to ${rel(out)}; pass --write to run (once: Part 122 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const grid = JSON.parse(fs.readFileSync(gridIn, "utf8")), pos = grid.positions.find((q) => q.loom.az === P.ACHE55.az && q.loom.el === P.ACHE55.el), gainRun = JSON.parse(fs.readFileSync(gainIn, "utf8"));
    const gain = P.pvlpGain110(pos.population.find((p) => p.rv === 0.04).trace, pos.scale);
    if (JSON.stringify(gain) !== JSON.stringify(gainRun.gain) || pos.scale !== gainRun.scale) { console.error("[takeLplc2Population] STOPPED (Part 122's check): the gain or scale is not Part 121's"); process.exit(2); }
    // THE IDENTITY CHECKS: the coupling on a timeline equals Part 121's on every loom and form, and this route's population reproduces Part 102's r/v 10 ms trace
    for (const p of pos.population) {
        const stim = GF.loomStimulus(p.rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), tl = P.loomTimeline(p.rv), times = Array.from({ length: tl.n }, (_, k) => P.frameTime(tl, k)), lc4Of = P.sigmoidLc4Of96(stim, grid.fit, grid.sv);
        for (const form of P.PVLP110.forms) { const a = P.gfOnTimeline(times, stim, p.trace, pos.scale, { form, b: gain.b, a: gain.a, lc4Of }), b = P.gfWithPvlp011(p.rv, p.trace, pos.scale, { form, b: gain.b, a: gain.a, lc4Of });
            if (a.v.length !== b.v.length || a.v.some((x, i) => x !== b.v[i])) { console.error(`[takeLplc2Population] STOPPED (Part 122's check): gfOnTimeline differs from gfWithPvlp011 at r/v ${p.rv}, ${form}`); process.exit(2); } }
    }
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), R = rightPerCellOf93(), loom102 = P.gridPositions95("R").find((q) => q.az === P.ACHE55.az && q.el === P.ACHE55.el), placed = P.placeCellsCalibrated(cal, { centre: loom102 });   // the grid position as Part 102 placed it
    const ref = pos.population.find((p) => p.rv === 0.01), again = P.runLoom(0.01, placed.cells, { cellOf: R.cellOf });
    if (again.trace.length !== ref.trace.length || again.trace.some((x, i) => x !== ref.trace[i])) { console.error("[takeLplc2Population] STOPPED (Part 122's check): this route's r/v 10 ms trace is not Part 102's; nothing written"); process.exit(2); }
    console.log(`[takeLplc2Population] the route reproduced Part 102's r/v 10 ms trace at Ache's position, frame for frame (${ref.trace.length} frames, ${again.counted} cells); gfOnTimeline equals gfWithPvlp011 on all 4 looms x 4 forms`);
    const sizes = [];
    for (const size of G.sizes) {
        const tl = P.popOnTimeline(size), run = P.runLoom(0, placed.cells, { cellOf: R.cellOf, timeline: tl }), times = Array.from({ length: tl.n }, (_, k) => tl.t(k)), stim = P.popOnStimulus(size), lc4Of = P.sigmoidLc4Of96(stim, grid.fit, grid.sv);
        const forms = Object.fromEntries(G.forms.map((form) => [form, P.shareOf122(times, stim, run.trace, pos.scale, { form, b: gain.b, a: gain.a, lc4Of })]));
        sizes.push({ size, forms, trace: run.trace });
        console.log(`[takeLplc2Population] Part 122, the ${size} degree disc done`);
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 122", from: [rel(gridIn) + " at (" + P.ACHE55.az + ", " + P.ACHE55.el + ")", rel(gainIn)], counted: placed.cells.filter((c) => c.counted).length, delay: P.DELAY59, scale: pos.scale, gain, holdS: G.holdS, preS: P.POP.preS, sizes }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--gf --per-cell --pop-on --read)`);
    process.exit(0);
}
console.error("[takeLplc2PopulationB] REFUSED: no line B run named -- one of --pop-on, --edge-velocity, --reach, --adapted, --gain-at, --s3c, --fly-i1, --held50, --tail, --early, with --gf --per-cell and --write or --read");
process.exit(2);
