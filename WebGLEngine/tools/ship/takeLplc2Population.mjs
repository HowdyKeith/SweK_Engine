#!/usr/bin/env node
// WebGLEngine/tools/ship/takeLplc2Population.mjs -- UNNUMBERED (the version is chosen at ship time). Export-free on purpose: the library is brain/lplc2Population.mjs, held by its gate.
//
//   node tools/ship/takeLplc2Population.mjs            the dry run: what it would run and write
//   node tools/ship/takeLplc2Population.mjs --write    Part 42's population round, run ONCE to brain/lplc2PopulationRun.json (refused if it exists)
//   node tools/ship/takeLplc2Population.mjs --read     reads the committed file once: each r/v's peak, the fit, the reading (writes nothing)
//   node tools/ship/takeLplc2Population.mjs --gf [--write | --read]   Part 44: the committed population traces in place of Ache's V_LPLC2 (brain/lplc2PopulationGf.json, written once)
//   node tools/ship/takeLplc2Population.mjs --calibrated [--write | --read]   Part 50: the population at its calibrated angles (brain/lplc2PopulationCalibratedRun.json, written once)
//   node tools/ship/takeLplc2Population.mjs --calibrated --side L [--write --eyemap <json> | --read]   Part 52: the left population (brain/lplc2PopulationCalibratedLeftRun.json, written once)
//   node tools/ship/takeLplc2Population.mjs --calibrated --ache [--write | --read]   Part 55: the loom at Ache's position, three elevations (brain/lplc2PopulationAcheRun.json, written once)
//   node tools/ship/takeLplc2Population.mjs --gf --ache [--write | --read]   Part 57: Part 44's coupling on Part 56's elevation-11 traces, read against the fly (brain/lplc2PopulationGfAche.json, written once)
//   node tools/ship/takeLplc2Population.mjs --gf --ache --delay [--write | --read]   Part 59: the same with the population's term delayed 19 ms (brain/lplc2PopulationGfAcheDelay.json, written once)
//   node tools/ship/takeLplc2Population.mjs --gf --ache --refit [--write | --read]   Part 61: the two weights refitted, leave one out, both models (brain/lplc2PopulationGfAcheRefit.json, written once)
//   node tools/ship/takeLplc2Population.mjs --calibrated --knobs [--write | --read]   Part 63: the knobs check (brain/lplc2PopulationKnobs.json, written once)
//   node tools/ship/takeLplc2Population.mjs --calibrated --geometry [--write --eyemap <json> | --read]   Part 65: the measured sub-field geometry (brain/lplc2PopulationGeometryRun.json, written once)
//   node tools/ship/takeLplc2Population.mjs --calibrated --territory [--write --eyemap <json> | --read]   Part 67: the measured inhibitory territory (brain/lplc2PopulationTerritoryRun.json, written once)
//   node tools/ship/takeLplc2Population.mjs --gf --ache --built [--write | --read]   Part 69: the connectome-built cell through the Giant Fiber at Ache's position (brain/lplc2PopulationGfAcheBuilt.json, written once)
//   node tools/ship/takeLplc2Population.mjs --calibrated --lopsided [--write | --read]   Part 70: each sub-field its own measured offset and radius (brain/lplc2PopulationLopsidedRun.json, written once)
//   node tools/ship/takeLplc2Population.mjs --gf --ache --lopsided [--write | --read]   Part 73: Part 70's per-arm cell through the Giant Fiber at Ache's position (brain/lplc2PopulationGfAcheLopsided.json, written once)
//   node tools/ship/takeLplc2Population.mjs --calibrated --where [--write | --read]   Part 75: both cells at five loom positions from the centre to Ache's (brain/lplc2PopulationWhereCheck.json, written once)
//   node tools/ship/takeLplc2Population.mjs --calibrated --per-cell [--write | --read]   Part 76: each cell its own measured sub-fields (brain/lplc2PopulationPerCellRun.json, written once)
//   node tools/ship/takeLplc2Population.mjs --gf --ache --lc4 [--write | --read]   Part 77: a connectome-placed LC4 population in place of Ache's LC4 term (brain/lplc2PopulationGfAcheLc4.json, written once)
//   node tools/ship/takeLplc2Population.mjs --calibrated --fine [--write | --read]   Part 81: Part 75's check on the fine detector lattice (brain/lplc2PopulationFineCheck.json, written once)
//   node tools/ship/takeLplc2Population.mjs --calibrated --split-half --eyemap <json> [--write | --read]   Part 82: each cell's sites split in two (brain/lplc2PopulationSplitHalf.json, written once)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell [--write | --read]   Part 85: the per-cell population at five positions through the Giant Fiber (brain/lplc2PopulationGfPerCell.json, written once)
//   node tools/ship/takeLplc2Population.mjs --calibrated --speed [--write | --read]   Part 87: the model's LPLC2 speed tuning against Klapoetke 2017's (brain/lplc2PopulationSpeedCheck.json, written once)
//   node tools/ship/takeLplc2Population.mjs --calibrated --unrounded [--write | --read]   Part 88: the cells off the whole-degree grid (brain/lplc2PopulationUnroundedCheck.json, written once)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell --side L --eyemap <json> [--write | --read]   Part 89: the left per-cell population through the Giant Fiber (brain/lplc2PopulationGfPerCellLeft.json, written once)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell --side L --left-field | --left-runner-up --eyemap <json> [--write | --read]   Part 93: why the left differs (written once each)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell --pooled [--write | --read]   Part 94: both sides' cells pooled by mirror symmetry (brain/lplc2PopulationGfPooled.json)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell --grid [--side L] [--write | --read]   Part 95: theta* over 25 loom positions (brain/lplc2PopulationGfGridRight.json, ...Left.json)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell --lc4-sigmoid [--write | --read]   Part 96: von Reyn 2017's LC4 sigmoid (brain/lplc2PopulationGfSigmoidLc4.json)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell --pvlp011 [--write | --read]   Part 110 (the note's Part 120): PVLP011 in place of Ache's V_i1, from Part 102's committed traces at Ache's position (brain/lplc2PopulationGfPvlp011.json)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell --loom-share [--write | --read]   Part 138: LPLC2's share of the looming peak, Part 121's forms against Ache 2019's Figure 2E (brain/lplc2PopulationGfLoomShare.json)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell --exchange [--side L] [--write | --read]   Part 112 (I): each side's cells at the other's placement (...ExchangeAtRight.json, ...ExchangeAtLeft.json)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell --crossed-medians [--side L] [--write | --read]   Part 112 (II): each placement with the other side's median cell (...CrossedMediansRight.json, ...Left.json)
//   node tools/ship/takeLplc2Population.mjs --calibrated --placements [--write | --read]   Part 110: the two sides' placements about the loom compared, no loom run (brain/lplc2PopulationPlacementCheck.json)
//   node tools/ship/takeLplc2Population.mjs --calibrated --orientation [--write --eyemap <json> | --read]   Part 116: the right eye under R0, do its layers point as the fly's? no loom run (brain/lplc2PopulationRightOrientation.json)
//   node tools/ship/takeLplc2Population.mjs --calibrated --cell-geometry [--write | --read]   Part 118: the two sides' per-cell geometry compared, no loom run (brain/lplc2PopulationCellGeometry.json)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell --median-cells [--side L] [--write | --read]   Part 108: the cells' variation removed (brain/lplc2PopulationMedianCellsRight.json, ...Left.json)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell --table-s1 [--write | --read]   Part 104: von Reyn's Table S1, the unit of its LC4 constants and its LC4 delay (brain/lplc2PopulationGfTableS1.json)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell --grid --lc4-sigmoid [--side L] [--write | --read]   Part 102: the grids with von Reyn's LC4 (...GridSigmoidRight.json, ...Left.json)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell --swap-medians [--side L] [--write | --read]   Part 103: the sides' median shapes exchanged (...SwapRight.json, ...SwapLeft.json)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell --shuffled [--side L] [--write | --read]   Part 123: each side's counted cells shuffled among its own slots at Ache's position, seeds 1 to 10 (...ShuffledRight.json, ...ShuffledLeft.json)
//   node tools/ship/takeLplc2Population.mjs --t4t5-status [--read]   Part 129: the T4 and T5 cells' proofreading status, read from vendor/male-cns/t4t5-status.json (fetched by tools/maleCnsT4T5Status.py) with Part 127's control
//   node tools/ship/takeLplc2Population.mjs --reconstruction [--read]   Part 127: the two sides' LPLC2 lobula-plate inputs, proofreading and a T4/T5 control, read from vendor/male-cns/lplc2-reconstruction.json (fetched by tools/maleCnsLplc2Reconstruction.py)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell --deviations [--side L] [--write | --read]   Part 125: each cell its own side's medians with its partner's deviations (Part 114's pairing): the offsets (O), the radii (R), both (B), at the five positions (...DeviationsRight.json, ...DeviationsLeft.json)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell --vonreyn-delays [--write | --read]   Part 131: von Reyn's other two delays, the size term's delta1 and i2's delta4, on Part 106 (b)'s run (brain/lplc2PopulationGfVonReynDelays.json)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell --grid --vonreyn-i2 [--write | --read]   Part 133: Part 102's grids re-coupled with i2 at von Reyn's delta4 and LC4 at delta2, no population run (brain/lplc2PopulationGfGridVonReynI2.json, both sides)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell --lc4-inhibitor [--write | --read]   Part 134: an LC4-driven inhibitor (SAD023, PVLP010) in place of Ache's V_i2, from Part 102's traces at Ache's position (brain/lplc2PopulationGfLc4Inhibitor.json)
//   node tools/ship/takeLplc2Population.mjs --gf --per-cell --pop-on [--write | --read]   Part 122: discs that pop on, Part 121's forms on the right per-cell population at Ache's position against Ache 2019's Figure S3B (brain/lplc2PopulationGfPopOn.json)
// The registration is Part 42 of brain/FLY_RETINOTOPY_RF_WIP.md.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import * as P from "../../brain/lplc2Population.mjs";
import * as GF from "../../brain/flyGfLoomModel.mjs";

// Round E (2026-12-19) -- THE EYE-MAP GUARD COMPARES BY path.relative, NOT BY startsWith. It was an equality test or a startsWith on the root plus a separator, which on win32 (and a case-insensitive macOS)
// reads a differently-cased spelling of a path INSIDE the repository as outside it: c:\users\keith\swek_engine\eyemap.json against C:\Users\Keith\SweK_Engine says false, path.win32.relative says "eyemap.json".
// The premise that fs.realpathSync hands back the spelling it was given on win32 is Node's documented behaviour and was NOT run here (this box is Linux); the comparison is robust to it either way. One line, so
// that brain/lplc2Population-selfcheck.mjs can read it out of this file and run it against path.win32 and path.posix.
const insideRoot = (p, root) => { const r = path.relative(root, p); return r !== ".." && !r.startsWith(".." + path.sep) && !path.isAbsolute(r); };   // win32-ok: a boolean, nothing printed
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), out = path.join(ENG, "brain", "lplc2PopulationRun.json"), rel = (f) => path.relative(ENG, f).replace(/\\/g, "/");
const cli = parseOrExit("takeLplc2Population", { values: { "--side": "string", "--eyemap": "string" }, flags: ["--write", "--read", "--t4t5-status", "--reconstruction", "--deviations", "--gf", "--calibrated", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--per-cell", "--lc4", "--fine", "--split-half", "--speed", "--unrounded", "--lc4-sigmoid", "--pooled", "--grid", "--left-field", "--left-runner-up", "--swap-medians", "--table-s1", "--median-cells", "--placements", "--exchange", "--crossed-medians", "--pvlp011", "--orientation", "--cell-geometry", "--shuffled", "--vonreyn-delays", "--vonreyn-i2", "--lc4-inhibitor", "--pop-on", "--loom-share"] });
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

if (cli.flags.has("--loom-share")) {   // PART 138 (registered first): LPLC2's share of the looming peak -- Part 121's forms on Part 102's committed traces at Ache's position, against Ache 2019's Figure 2E
    const others = [...cli.flags].filter((f) => !["--loom-share", "--gf", "--per-cell", "--write", "--read"].includes(f));
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || others.length || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --loom-share goes with --gf --per-cell alone (the right side at Ache's position)"); process.exit(2); }
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationGfLoomShare.json"), gridIn = path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json"), p97In = path.join(ENG, "brain", "lplc2PopulationGfSigmoidLc4.json"), p121In = path.join(ENG, "brain", "lplc2PopulationGfPvlp011.json"), f2eIn = path.join(ENG, "brain", "ache2019Fig2E.json");
    const G = P.LOOM138, NAME = { div: "DIV", sub: "SUB", base: "BASE (Part 97, with V_i1)", none: "NONE (no inhibition)", ache: "ACHE'S MODEL (published)" }, ALL = [...G.forms, "ache"], samePk = (x, y) => x.t === y.t && x.v === y.v;
    const grid = JSON.parse(fs.readFileSync(gridIn, "utf8")), p97 = JSON.parse(fs.readFileSync(p97In, "utf8")), p121 = JSON.parse(fs.readFileSync(p121In, "utf8")), fly = JSON.parse(fs.readFileSync(f2eIn, "utf8")), fig4b = JSON.parse(fs.readFileSync(FLY93, "utf8"));
    const pos = grid.positions.find((q) => q.loom.az === P.ACHE55.az && q.loom.el === P.ACHE55.el);
    if (!pos || JSON.stringify(grid.fit) !== JSON.stringify(p97.fit) || grid.sv !== p97.sv || pos.scale !== p97.scale || grid.delay !== P.DELAY59 || p121.scale !== pos.scale || p121.delay !== P.DELAY59 || !G.rvs.every((rv) => pos.population.some((p) => p.rv === rv))) { console.error("[takeLplc2Population] STOPPED (Part 138's check): Part 102's grid at Ache's position is not Part 97's and Part 121's (position, sigmoid, s_v, scale, delay or r/v); nothing read or written"); process.exit(1); }
    if (fly.pdfSha256 !== fig4b.pdfSha256 || fly.registered !== "brain/FLY_RETINOTOPY_RF_WIP.md Part 138") { console.error("[takeLplc2Population] STOPPED (Part 138's check): brain/ache2019Fig2E.json is not Part 138's read of the article Part 57 read"); process.exit(1); }
    let common; try { common = P.commonRvs138(G.rvs, fly.points.map((q) => q.rv)); } catch (e) { console.error(`[takeLplc2Population] STOPPED (Part 138): ${e.message}`); process.exit(1); }
    const gain = P.pvlpGain110(pos.population.find((p) => p.rv === 0.04).trace, pos.scale);
    if (gain.b !== p121.gain.b || gain.a !== p121.gain.a) { console.error("[takeLplc2Population] STOPPED (Part 138's check): Part 121's gain is not the budget's on Part 102's r/v 40 ms trace"); process.exit(1); }
    const compute = () => G.rvs.map((rv) => { const p = pos.population.find((q) => q.rv === rv), stim = GF.loomStimulus(rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 });
        return { rv, ...P.loomShares138(rv, p.trace, pos.scale, { b: gain.b, a: gain.a, lc4Of: P.sigmoidLc4Of96(stim, grid.fit, grid.sv), delay: P.DELAY59 }) }; });
    const asPart121 = (rows) => rows.length === p121.rows.length && rows.every((r, i) => p121.rows[i].rv === r.rv && r.base.peak.t === p97.rows[i].peak.t && G.forms.every((f) => r[f].peak.t === p121.rows[i][f]) && r.ache.peak.t === p121.rows[i].achePeak);
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --gf --per-cell --loom-share --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), again = compute(), mv = (x) => x.toFixed(2), ms = (x) => (x * 1000).toFixed(1);
        const same = run.rows.length === again.length && run.rows.every((r, i) => r.rv === again[i].rv && ALL.every((f) => samePk(r[f].peak, again[i][f].peak) && samePk(r[f].silenced, again[i][f].silenced) && r[f].share === again[i][f].share));
        if (!same || run.gain.b !== p121.gain.b || run.gain.a !== p121.gain.a || run.delay !== P.DELAY59 || run.flySha256 !== fly.pdfSha256 || run.common.join() !== common.join() || !asPart121(again)) { console.error("[takeLplc2Population] the run is not Part 121's forms on Part 102's traces (gain, delay, the figure, the common r/v or a peak recomputed) -- no reading made"); process.exit(1); }
        const rows = run.rows.filter((r) => common.includes(r.rv)), fp = rows.map((r) => fly.points.find((q) => Math.abs(q.rv - r.rv) < 1e-12)), flyCtl = fp.map((q) => q.controlMv), flySil = fp.map((q) => q.lplc2SilencedMv), flyShare = fp.map((q) => q.controlMv - q.lplc2SilencedMv);
        const S = Object.fromEntries(ALL.map((f) => [f, rows.map((r) => r[f].share)])), E = Object.fromEntries(ALL.map((f) => [f, P.shareError138(S[f], flyShare)]));
        console.log(`[takeLplc2Population] PART 138: Part 121's forms unchanged -- DIV's b ${run.gain.b.toFixed(5)}, SUB's a ${run.gain.a.toFixed(5)} (W_LPLC2 x ${(1 - run.gain.a).toFixed(4)}), on Part 102's committed traces at Ache's position with Part 97's sigmoid, s_v, scale and delay; "LPLC2 silenced" is the same form with W_LPLC2 0; every form's control peak time IS Part 121's and the base's Part 97's (checked before writing and now); every peak recomputed (checked now). The fly: ${rel(f2eIn)} (e_read ${fly.eRead} mV); the common r/v ${common.map((r) => r * 1000).join(", ")} ms`);
        for (const [i, r] of rows.entries()) { const o = (f) => `${mv(r[f].peak.v)} at ${ms(r[f].peak.t)} ms (silenced ${mv(r[f].silenced.v)}, share ${mv(r[f].share)})`;
            console.log(`  r/v ${(r.rv * 1000).toFixed(0).padStart(2)} ms: THE FLY control ${mv(flyCtl[i])}, LPLC2 silenced ${mv(flySil[i])}, share ${mv(flyShare[i])}; DIV ${o("div")}; SUB ${o("sub")}; BASE ${o("base")}; NONE ${o("none")}; ACHE'S MODEL ${o("ache")}`); }
        const r1 = P.readPart138(S.div, S.sub), r3 = P.readCarry138(S.base, flyShare);
        console.log(`  DIV against SUB: the shares' largest difference ${r1.maxDiff.toFixed(3)} mV at r/v ${(rows[r1.at].rv * 1000).toFixed(0)} ms (the line ${G.part})`);
        console.log(`  mean |error| of the LPLC2 share against the fly's: DIV ${E.div.toFixed(3)} mV, SUB ${E.sub.toFixed(3)} mV; REPORTED, NOT READ: BASE ${E.base.toFixed(3)} mV, NONE ${E.none.toFixed(3)} mV, ACHE'S MODEL ${E.ache.toFixed(3)} mV`);
        for (const f of ALL) { const dc = rows.map((r, i) => r[f].peak.v - flyCtl[i]), ds = rows.map((r, i) => r[f].silenced.v - flySil[i]);
            console.log(`  REPORTED, NOT READ: ${NAME[f]}: control peak less the fly's ${dc.map(mv).join(", ")} mV; silenced peak less the fly's ${ds.map(mv).join(", ")} mV; its share against the fly's: ${P.readCarry138(S[f], flyShare)} (share less the fly's ${S[f].map((x, i) => mv(x - flyShare[i])).join(", ")} mV)`); }
        console.log(`[takeLplc2Population] READING 1 (do the forms part on looms?): ${r1.word}`);
        console.log(`[takeLplc2Population] READING 2 (which is nearer the fly?): ${P.readNearer138(E.div, E.sub, r1.word)} (DIV ${E.div.toFixed(3)} mV against SUB's ${E.sub.toFixed(3)} mV, the line ${G.nearer})`);
        console.log(`[takeLplc2Population] READING 3 (does the model's LPLC2 carry the fly's share? BASE): ${r3} (BASE's share less the fly's ${S.base.map((x, i) => mv(x - flyShare[i])).join(", ")} mV, the line ${G.carry})`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --loom-share: would take Part 102's committed traces at Ache's position (${rel(gridIn)}), check Part 121's gain and peak times and Part 97's, and write each form's control and LPLC2-silenced peaks at r/v ${G.rvs.map((r) => r * 1000).join(", ")} ms to ${rel(out)}; pass --write to run (once: Part 138 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const rows = compute();
    if (!asPart121(rows)) { console.error("[takeLplc2Population] STOPPED (Part 138's check): a form's control peak time is not Part 121's, or the base's not Part 97's; nothing written"); process.exit(1); }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 138", from: [rel(gridIn) + " at (" + P.ACHE55.az + ", " + P.ACHE55.el + ")", rel(p97In), rel(p121In), rel(f2eIn)], flySha256: fly.pdfSha256, rvs: G.rvs, common, delay: P.DELAY59, fit: grid.fit, sv: grid.sv, scale: pos.scale, gain: p121.gain, rows }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- Part 121's gain and peak times and Part 97's held; commit it before reading it (--gf --per-cell --loom-share --read)`);
    process.exit(0);
}
if (cli.flags.has("--pop-on")) {   // PART 122 (registered first): discs that pop on -- Part 121's forms (DIV, SUB, BASE; NONE reported) on the right per-cell population at Ache's position, against Ache 2019's Figure S3B
    const others = [...cli.flags].filter((f) => !["--pop-on", "--gf", "--per-cell", "--write", "--read"].includes(f));
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || others.length || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --pop-on goes with --gf --per-cell alone (the right side at Ache's position)"); process.exit(2); }
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationGfPopOn.json"), gridIn = path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json"), p121In = path.join(ENG, "brain", "lplc2PopulationGfPvlp011.json"), s3bIn = path.join(ENG, "brain", "ache2019FigS3B.json");
    const G = P.POPON122, NAME = { div: "DIV", sub: "SUB", base: "BASE (Part 97, with V_i1)", none: "NONE (no inhibition)" }, samePk = (x, y) => x.t === y.t && x.v === y.v;
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --gf --per-cell --pop-on --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), fly = JSON.parse(fs.readFileSync(s3bIn, "utf8")), p121 = JSON.parse(fs.readFileSync(p121In, "utf8")), mv = (x) => x.toFixed(2), ms = (x) => (x * 1000).toFixed(0);
        const again = run.rows.map((r) => P.popOnShares122(r.deg, r.trace, run.scale, { b: run.gain.b, a: run.gain.a, lc4Of: P.sigmoidLc4Of96(P.popOnStimulus(r.deg), run.fit, run.sv), delay: run.delay }));
        const same = run.rows.length === G.sizes.length && run.rows.every((r, i) => r.deg === G.sizes[i] && G.forms.every((f) => samePk(r.forms[f].peak, again[i][f].peak) && samePk(r.forms[f].silenced, again[i][f].silenced) && r.forms[f].share === again[i][f].share));
        if (!same || run.gain.b !== p121.gain.b || run.gain.a !== p121.gain.a || run.delay !== P.DELAY59 || run.flySha256 !== fly.pdfSha256 || fly.points.map((q) => q.deg).join() !== G.sizes.join()) { console.error("[takeLplc2Population] the run is not Part 121's forms on its own traces at S3B's sizes (gain, delay, sizes, the figure or a share recomputed) -- no reading made"); process.exit(1); }
        const flyCtl = fly.points.map((q) => q.controlMv), flyShare = fly.points.map((q) => q.controlMv - q.lplc2SilencedMv), S = Object.fromEntries(G.forms.map((f) => [f, run.rows.map((r) => r.forms[f].share)])), CT = Object.fromEntries(G.forms.map((f) => [f, run.rows.map((r) => r.forms[f].peak.v)]));
        console.log(`[takeLplc2Population] PART 122: Part 121's forms unchanged -- DIV's b ${run.gain.b.toFixed(5)}, SUB's a ${run.gain.a.toFixed(5)} (W_LPLC2 x ${(1 - run.gain.a).toFixed(4)}), the scale and delay Part 102's at Ache's position, von Reyn's LC4 at d1; the route's r/v 10 ms loom IS Part 102's there, frame for frame (checked before writing); every share recomputed from the committed traces (checked now). The disc: ${ms(run.preS)} ms blank, then held ${ms(run.holdS)} ms; the fly's numbers ${rel(s3bIn)} (e_read ${fly.eRead} mV)`);
        for (const [i, r] of run.rows.entries()) { const o = (f) => `${mv(r.forms[f].peak.v)} at ${ms(r.forms[f].peak.t)} ms (silenced ${mv(r.forms[f].silenced.v)}, share ${mv(r.forms[f].share)})`;
            console.log(`  ${String(r.deg).padStart(2)} deg (${r.counted} counted): THE FLY control ${mv(flyCtl[i])}, LPLC2 silenced ${mv(fly.points[i].lplc2SilencedMv)}, share ${mv(flyShare[i])}; DIV ${o("div")}; SUB ${o("sub")}; BASE ${o("base")}; NONE ${o("none")}`); }
        const r1 = P.readPart122(S.div, S.sub), E = Object.fromEntries(G.forms.map((f) => [f, P.shareError122(S[f], flyShare)])), at = (h) => (h === null ? "none" : G.sizes[h] + " deg");
        const worst = S.div.map((x, i) => Math.abs(x - S.sub[i])).indexOf(r1.maxDiff);
        console.log(`  DIV against SUB: the shares' largest difference ${r1.maxDiff.toFixed(3)} mV at ${G.sizes[worst]} deg (the line ${G.part}); the share first reaches half its largest at DIV ${at(r1.halfDiv)}, SUB ${at(r1.halfSub)}`);
        console.log(`  mean |error| of the LPLC2 share against the fly's: DIV ${E.div.toFixed(3)} mV, SUB ${E.sub.toFixed(3)} mV; REPORTED, NOT READ: BASE ${E.base.toFixed(3)} mV, NONE ${E.none.toFixed(3)} mV`);
        for (const f of G.forms) { const d = CT[f].map((x, i) => x - flyCtl[i]); console.log(`  REPORTED, NOT READ: ${NAME[f]}'s control peak less the fly's: ${d.map(mv).join(", ")} mV; mean |error| ${(d.reduce((s, x) => s + Math.abs(x), 0) / d.length).toFixed(3)} mV; within ${G.within} mV at every size: ${d.every((x) => Math.abs(x) <= G.within) ? "YES" : "NO"}`); }
        console.log(`[takeLplc2Population] READING 1 (do the forms part?): ${r1.word}`);
        console.log(`[takeLplc2Population] READING 2 (which is nearer the fly?): ${P.readNearer122(E.div, E.sub, r1.word)} (DIV ${E.div.toFixed(3)} mV against SUB's ${E.sub.toFixed(3)} mV, the line ${G.nearer})`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --pop-on: would run the right per-cell population at Ache's position on a dark disc popping on at each of Figure S3B's sizes (${G.sizes.join(", ")} degrees; ${G.preS * 1000} ms blank, then held ${G.holdS * 1000} ms), after checking that its r/v 10 ms loom is Part 102's there (${rel(gridIn)}) frame for frame and that Part 121's gain (${rel(p121In)}) is the budget's on Part 102's r/v 40 ms trace; the fly's numbers are ${rel(s3bIn)}; and write the four forms' peaks and LPLC2 shares to ${rel(out)}; pass --write to run (once: Part 122 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const grid = JSON.parse(fs.readFileSync(gridIn, "utf8")), p121 = JSON.parse(fs.readFileSync(p121In, "utf8")), fly = JSON.parse(fs.readFileSync(s3bIn, "utf8")), pos = grid.positions.find((q) => q.loom.az === P.ACHE55.az && q.loom.el === P.ACHE55.el);
    if (!pos || grid.delay !== P.DELAY59 || p121.delay !== P.DELAY59 || p121.scale !== pos.scale || fly.points.map((q) => q.deg).join() !== G.sizes.join()) { console.error("[takeLplc2Population] STOPPED (Part 122's check): Part 102's grid at Ache's position, Part 121's run and the figure do not agree (position, delay, scale or sizes); nothing written"); process.exit(1); }
    const gain = P.pvlpGain110(pos.population.find((p) => p.rv === 0.04).trace, pos.scale);
    if (gain.b !== p121.gain.b || gain.a !== p121.gain.a) { console.error("[takeLplc2Population] STOPPED (Part 122's check): Part 121's gain is not the budget's on Part 102's r/v 40 ms trace; nothing written"); process.exit(1); }
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), R = rightPerCellOf93(), placed = P.placeCellsCalibrated(cal, { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } });
    const id = P.runLoom(0.01, placed.cells, { cellOf: R.cellOf }), ref = pos.population.find((p) => p.rv === 0.01).trace;
    if (id.counted !== pos.counted || id.trace.length !== ref.length || id.trace.some((x, k) => x !== ref[k])) { console.error("[takeLplc2Population] STOPPED (Part 122's check): the route's r/v 10 ms loom is not Part 102's at Ache's position, frame for frame; nothing written"); process.exit(1); }
    console.log(`[takeLplc2Population] PART 122: the route's r/v 10 ms loom IS Part 102's at Ache's position, frame for frame (${ref.length} frames, ${id.counted} counted); Part 121's gain IS the budget's`);
    const rows = [];
    for (const deg of G.sizes) {
        const r = P.popOnRun(deg, placed.cells, { cellOf: R.cellOf }), lc4Of = P.sigmoidLc4Of96(P.popOnStimulus(deg), grid.fit, grid.sv);
        rows.push({ deg, counted: r.counted, pre: r.pre, forms: P.popOnShares122(deg, r.trace, pos.scale, { b: p121.gain.b, a: p121.gain.a, lc4Of, delay: P.DELAY59 }), trace: r.trace });
        console.log(`[takeLplc2Population] PART 122, ${deg} deg done`);
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 122", from: [rel(gridIn) + " at (" + P.ACHE55.az + ", " + P.ACHE55.el + ")", rel(p121In), rel(s3bIn), rel(CAL93)], flySha256: fly.pdfSha256, sizes: G.sizes, preS: G.preS, holdS: G.holdS, delay: P.DELAY59, fit: grid.fit, sv: grid.sv, scale: pos.scale, gain: p121.gain, identity: { rv: 0.01, frames: ref.length, counted: id.counted }, rows }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--gf --per-cell --pop-on --read)`);
    process.exit(0);
}
if (cli.flags.has("--vonreyn-i2")) {   // PART 133 (registered first): the grids with von Reyn's i2 delay -- Part 102's committed traces at every position re-coupled with Part 131's arm (b), the LC4 term at delta2; no population is run
    const others = [...cli.flags].filter((f) => !["--vonreyn-i2", "--gf", "--per-cell", "--grid", "--write", "--read"].includes(f));
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell") && cli.flags.has("--grid")) || others.length || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --vonreyn-i2 goes with --gf --per-cell --grid alone (both sides in one file)"); process.exit(2); }
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationGfGridVonReynI2.json"), gridOf = (sd) => path.join(ENG, "brain", sd === "L" ? "lplc2PopulationGfGridSigmoidLeft.json" : "lplc2PopulationGfGridSigmoidRight.json"), tabIn = path.join(ENG, "brain", "vonReyn2017TableS1.json"), p132In = path.join(ENG, "brain", "lplc2PopulationGfVonReynDelays.json");
    const samePk = (x, y) => x.t === y.t && x.v === y.v, sameRows = (xs, ys) => xs.length === ys.length && xs.every((r, i) => r.rv === ys[i].rv && samePk(r.peak, ys[i].peak) && samePk(r.achePeak, ys[i].achePeak)), atAche = (q) => q.loom.az === P.ACHE55.az && q.loom.el === P.ACHE55.el;
    const SIDE = { R: "the right", L: "the left" };
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --gf --per-cell --grid --vonreyn-i2 --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), fly = JSON.parse(fs.readFileSync(FLY93, "utf8")), eRead = fly.eRead / 1000, f1 = (x) => x.toFixed(1), meds = { B: {}, B0: {}, p107: {} };
        console.log(`[takeLplc2Population] PART 133: Part 102's committed traces re-coupled at every position, LC4 at delta2 ${(run.delta2 * 1000).toFixed(1)} ms; (B) the size term at ${(run.arms.B.dSize * 1000).toFixed(1)} ms, i2 at ${(run.arms.B.d4 * 1000).toFixed(1)} ms; (B0) at ${(run.arms.B0.dSize * 1000).toFixed(1)} and ${(run.arms.B0.d4 * 1000).toFixed(1)} ms (both checks passed before writing: Part 102's rows reproduced at all 50 positions, Part 132's base and (b) at Ache's position)`);
        for (const sd of ["R", "L"]) {
            const grid = JSON.parse(fs.readFileSync(gridOf(sd), "utf8")), S = run.sides[sd], loomsSame = S.positions.length === grid.positions.length && S.positions.every((q, i) => q.loom.az === grid.positions[i].loom.az && q.loom.el === grid.positions[i].loom.el);
            if (!loomsSame) { console.error(`[takeLplc2Population] ${SIDE[sd]}'s positions are not Part 102's, in its order -- no reading made`); process.exit(1); }
            const by = (rowsOf) => { const th = [], er = [], asFly = [], fast = []; for (let i = 0; i < grid.positions.length; i++) { const fr = flyRows93(rowsOf(i), fly); th.push(coupledFit93(rowsOf(i)).thetaStar); er.push(meanErr93(fr, "tGF") * 1000); asFly.push(P.readFly57(fr, eRead)); fast.push(P.readFastest77(fr, eRead) === "THE FASTEST LOOM COMES WITHIN ITS MARGIN"); } return { th, er, asFly, fast, nFly: asFly.filter((x) => x === "AS THE FLY").length, nFast: fast.filter(Boolean).length }; };
            const B = by((i) => S.positions[i].B), B0 = by((i) => S.positions[i].B0), O = by((i) => grid.positions[i].rows);
            meds.B[sd] = P.quantile(B.th, 0.5); meds.B0[sd] = P.quantile(B0.th, 0.5); meds.p107[sd] = P.quantile(O.th, 0.5);
            const line = (tag, X) => console.log(`[takeLplc2Population] PART 133, ${SIDE[sd]}, ${tag}: coupled theta* 10th ${f1(P.quantile(X.th, 0.1))}, median ${f1(P.quantile(X.th, 0.5))}, 90th ${f1(P.quantile(X.th, 0.9))}; mean |error| 10th ${f1(P.quantile(X.er, 0.1))}, median ${f1(P.quantile(X.er, 0.5))}, 90th ${f1(P.quantile(X.er, 0.9))} ms; AS THE FLY at ${X.nFly} of 25; the fastest loom within its margin at ${X.nFast} of 25`);
            line("(B) THE i2 DELAY", B); line("(B0) THE BASE (Part 106 (b)'s coupling, reported)", B0); line("Part 107 (Part 102's committed rows, LC4 at Ache's 19 ms, i2 at 11 ms)", O);
            for (let i = 0; i < grid.positions.length; i++) { const q = S.positions[i]; console.log(`  (${q.loom.az}, ${q.loom.el}): (B) theta* ${f1(B.th[i])}, mean |error| ${f1(B.er[i])} ms, ${B.asFly[i]}${B.fast[i] ? "" : ", the fastest loom OUTSIDE"}; (B0) ${f1(B0.th[i])}, ${f1(B0.er[i])} ms, ${B0.asFly[i]}; Part 107 ${f1(O.th[i])}, ${f1(O.er[i])} ms, ${O.asFly[i]}`); }
            const cmp = P.compareErrors133(B.er, O.er), moved = grid.positions.map((q, i) => ({ q, i })).filter(({ i }) => B.asFly[i] !== O.asFly[i]);
            console.log(`  reported: (B)'s mean |error| against Part 107's at each position: lower at ${cmp.better}, higher at ${cmp.worse}, the same at ${cmp.same}; the median change ${cmp.medianChange >= 0 ? "+" : ""}${f1(cmp.medianChange)} ms`);
            console.log(`  reported: the positions whose Part 57 reading under (B) differs from Part 107's: ${moved.length ? moved.map(({ q, i }) => `(${q.loom.az}, ${q.loom.el}) ${O.asFly[i]} -> ${B.asFly[i]}`).join("; ") : "none"}`);
            const tag = sd === P.GRIDI2_133.side ? "READING" : "REPORTED, PROVISIONAL (the left: Keith, 2026-12-09):";
            console.log(`[takeLplc2Population] ${tag} (B) (${SIDE[sd]}, the fly's size): ${P.readGridSize95(meds.B[sd])}`);
            console.log(`[takeLplc2Population] ${tag} (B) (${SIDE[sd]}, closer): ${P.readGridCloser95(P.quantile(B.er, 0.5))}`);
            console.log(`[takeLplc2Population] ${tag} (B) (${SIDE[sd]}, as the fly): ${P.readAsFlyMost102(B.nFly)}`);
            console.log(`[takeLplc2Population] REPORTED, NOT READ: (B0) (${SIDE[sd]}): ${P.readGridSize95(meds.B0[sd])}; ${P.readGridCloser95(P.quantile(B0.er, 0.5))}; ${P.readAsFlyMost102(B0.nFly)}`);
        }
        console.log(`[takeLplc2Population] REPORTED, NOT READ (the sides): (B) ${P.readSidesAgree95(meds.B.R, meds.B.L)} (medians ${f1(meds.B.R)} and ${f1(meds.B.L)}); (B0) ${P.readSidesAgree95(meds.B0.R, meds.B0.L)} (${f1(meds.B0.R)} and ${f1(meds.B0.L)}); Part 107 ${f1(meds.p107.R)} and ${f1(meds.p107.L)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --grid --vonreyn-i2: would take delta2 and delta4 from ${rel(tabIn)}, re-couple Part 102's committed traces at every position of both sides (${rel(gridOf("R"))}, ${rel(gridOf("L"))}) with Part 96's LC4 term at delta2 -- (B) i2 at delta4, (B0) i2 at Ache's 11 ms -- stop unless every position reproduces Part 102's rows and Ache's position reproduces Part 132's base and (b) (${rel(p132In)}), and write ${rel(out)}; pass --write to run (once: Part 133 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const tab = JSON.parse(fs.readFileSync(tabIn, "utf8")), p132 = JSON.parse(fs.readFileSync(p132In, "utf8")), d2 = tab.delaysMs.delta2 / 1000, arms = P.vonReynArms131(tab.delaysMs), sides = {};
    for (const sd of ["R", "L"]) {
        const grid = JSON.parse(fs.readFileSync(gridOf(sd), "utf8"));
        if (grid.side !== sd || grid.delay !== P.DELAY59 || grid.positions.length !== 25) { console.error(`[takeLplc2Population] STOPPED (Part 133's check): ${rel(gridOf(sd))} is not Part 102's ${SIDE[sd]} grid (side, delay or 25 positions); nothing written`); process.exit(1); }
        const lc4For = (stim) => P.sigmoidLc4Delayed104(stim, grid.fit, grid.sv, d2), lc4For102 = (stim) => P.sigmoidLc4Of96(stim, grid.fit, grid.sv), positions = [];
        for (const pos of grid.positions) {
            const r = P.gridPositionI2_133(pos, arms, lc4For, lc4For102);
            if (!sameRows(r.part102, pos.rows)) { console.error(`[takeLplc2Population] STOPPED (Part 133's check): ${SIDE[sd]} at (${pos.loom.az}, ${pos.loom.el}) re-coupled as Part 102 does not reproduce its committed rows; nothing written`); process.exit(1); }
            if (sd === "R" && atAche(pos) && !(sameRows(r.B0, p132.arms.base.rows) && sameRows(r.B, p132.arms.b.rows))) { console.error("[takeLplc2Population] STOPPED (Part 133's check): at Ache's position (B0) and (B) do not reproduce Part 132's base and (b) rows; nothing written"); process.exit(1); }
            positions.push({ loom: pos.loom, counted: pos.counted, scale: pos.scale, B: r.B, B0: r.B0 });
        }
        if (sd === "R" && !grid.positions.some(atAche)) { console.error("[takeLplc2Population] STOPPED (Part 133's check): the right grid has no position at Ache's (50, 11); nothing written"); process.exit(1); }
        sides[sd] = { fit: grid.fit, sv: grid.sv, positions };
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 133", from: [rel(gridOf("R")), rel(gridOf("L")), rel(tabIn), rel(p132In)], delaysMs: tab.delaysMs, delta2: d2, arms: { B: arms.b, B0: arms.base }, sides }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- Part 102's rows reproduced at all 50 positions, Part 132's base and (b) at Ache's; commit it before reading it (--gf --per-cell --grid --vonreyn-i2 --read)`);
    process.exit(0);
}
if (cli.flags.has("--lc4-inhibitor")) {   // PART 134 (registered first): an LC4-driven inhibitor (SAD023, PVLP010) in place of Ache's W_i2 V_i2, on Part 106 (b)'s coupling from Part 102's committed traces at Ache's position
    const others = [...cli.flags].filter((f) => !["--lc4-inhibitor", "--gf", "--per-cell", "--write", "--read"].includes(f));
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || others.length || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --lc4-inhibitor goes with --gf --per-cell alone (the right side at Ache's position)"); process.exit(2); }
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationGfLc4Inhibitor.json"), gridIn = path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json"), tabIn = path.join(ENG, "brain", "vonReyn2017TableS1.json"), p106In = path.join(ENG, "brain", "lplc2PopulationGfTableS1.json"), p132In = path.join(ENG, "brain", "lplc2PopulationGfVonReynDelays.json");
    const samePk = (x, y) => x.t === y.t && x.v === y.v, NAME = { lci: "LCI", base: "THE BASE (Part 106 (b))", w: "W (a smaller LC4 weight)", none: "NONE", b: "(b) (Part 132)" };
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --gf --per-cell --lc4-inhibitor --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), fly = JSON.parse(fs.readFileSync(FLY93, "utf8")), eRead = fly.eRead / 1000, ms = (x) => (x * 1000).toFixed(1), p106 = JSON.parse(fs.readFileSync(p106In, "utf8")).delayed;
        const baseSame = run.rows.length === p106.rows.length && run.rows.every((r, i) => r.rv === p106.rows[i].rv && samePk(r.base, p106.rows[i].peak) && samePk(r.achePeak, p106.rows[i].achePeak));
        if (!baseSame) { console.error("[takeLplc2Population] the base is not Part 106 (b)'s -- no reading made"); process.exit(1); }
        const rowsOf = (form) => run.rows.map((r) => { const f = fly.points.find((q) => Math.abs(q.rv - r.rv) < 1e-12); return { rv: r.rv, tGF: r[form].t, tAche: r.achePeak.t, tFly: f.tPeakMs / 1000 }; });
        const forms = ["lci", "base", "w", "none", "b"], R = Object.fromEntries(forms.map((k) => [k, rowsOf(k)])), M = Object.fromEntries(forms.map((k) => [k, meanErr93(R[k], "tGF")]));
        console.log(`[takeLplc2Population] PART 134: g ${run.gain.g.toFixed(4)} by the budget (the largest -W_i2 V_i2 on the r/v 40 ms run ${run.gain.budget.toFixed(4)} mV over the largest L4(t; delta4) ${run.gain.maxLate.toFixed(4)} mV); W_LC4 ${GF.CONSTANTS.W_LC4} - g = ${(GF.CONSTANTS.W_LC4 - run.gain.g).toFixed(4)} (W's LC4 weight); delta2 ${ms(run.delta2)} ms, delta4 ${ms(run.delta4)} ms; the base IS Part 106 (b)'s, peak for peak (checked before writing and again now), (b) Part 132's (checked before writing)`);
        for (const r of run.rows) { const f = fly.points.find((q) => Math.abs(q.rv - r.rv) < 1e-12).tPeakMs / 1000, m = P.flyMargin(f, eRead), o = (k) => `${ms(r[k].t)} (${r[k].v.toFixed(3)} mV)`;
            console.log(`  r/v ${(r.rv * 1000).toFixed(0).padStart(2)} ms: LCI ${o("lci")}${Math.abs(r.lci.t - f) > m ? " OUTSIDE" : ""}; BASE ${o("base")}; W ${o("w")}; NONE ${o("none")}; (b) ${o("b")}; Ache's model ${ms(r.achePeak.t)}; THE FLY ${ms(f)}; the margin ${ms(m)}`); }
        console.log(`  mean |error| against the fly: LCI ${ms(M.lci)} ms, BASE ${ms(M.base)} ms, W ${ms(M.w)} ms, NONE ${ms(M.none)} ms, (b) ${ms(M.b)} ms, Ache's model ${ms(meanErr93(R.lci, "tAche"))} ms`);
        for (const k of ["base", "w", "none", "b"]) console.log(`  REPORTED, NOT READ: ${NAME[k]}: against the fly ${P.readFly57(R[k], eRead)}; ${P.readFastest77(R[k], eRead)}; ${P.readCloser57(R[k])}`);
        console.log(`[takeLplc2Population] REPORTED (Part 77's, LCI): ${P.readFastest77(R.lci, eRead)}`);
        console.log(`[takeLplc2Population] READING 1 (against the fly): ${P.readFly57(R.lci, eRead)}`);
        console.log(`[takeLplc2Population] READING 2 (closer): ${P.readCloser57(R.lci)}`);
        console.log(`[takeLplc2Population] READING 3: ${P.readJob134(M.lci, M.base)} (LCI ${ms(M.lci)} ms against the base's ${ms(M.base)} ms)`);
        console.log(`[takeLplc2Population] READING 4: ${P.readWeight134(M.lci, M.w)} (LCI ${ms(M.lci)} ms against W's ${ms(M.w)} ms, apart by ${ms(Math.abs(M.lci - M.w))} against the line ${ms(P.LCI134.weightLine)})`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --lc4-inhibitor: would take Part 102's committed traces at Ache's position (${rel(gridIn)}), delta2 and delta4 from ${rel(tabIn)}, stop unless the population, s_v and base are Part 106 (b)'s (${rel(p106In)}) and (b) is Part 132's (${rel(p132In)}), set g by the budget, and write the five forms' peaks to ${rel(out)}; pass --write to run (once: Part 134 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const grid = JSON.parse(fs.readFileSync(gridIn, "utf8")), tab = JSON.parse(fs.readFileSync(tabIn, "utf8")), p106 = JSON.parse(fs.readFileSync(p106In, "utf8")).delayed, p132 = JSON.parse(fs.readFileSync(p132In, "utf8")), pos = grid.positions.find((q) => q.loom.az === P.ACHE55.az && q.loom.el === P.ACHE55.el);
    if (!pos || grid.delay !== P.DELAY59 || !P.sameFrames(noTraces93(pos.population), p106.population) || grid.sv !== p106.sv || JSON.stringify(grid.fit) !== JSON.stringify(p106.fit) || pos.scale !== p106.scale) { console.error("[takeLplc2Population] STOPPED (Part 134's check): Part 102's traces at Ache's position are not Part 106 (b)'s population (frames, s_v, sigmoid, scale or delay); nothing written"); process.exit(1); }
    const d2 = tab.delaysMs.delta2 / 1000, d4 = tab.delaysMs.delta4 / 1000, arms = P.vonReynArms131(tab.delaysMs), lc4For = (stim) => P.sigmoidLc4Delayed104(stim, grid.fit, grid.sv, d2), lateFor = (stim) => P.sigmoidLc4Delayed104(stim, grid.fit, grid.sv, d4);
    const gain = P.lciGain134(lateFor), rows = [];
    for (const p of pos.population) {
        const stim = GF.loomStimulus(p.rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), o = { lc4Of: lc4For(stim), lateOf: lateFor(stim), g: gain.g, delay: P.DELAY59 }, pk = (form) => P.gfWithLc4Inhibitor134(p.rv, p.trace, pos.scale, { ...o, form }).peak;
        rows.push({ rv: p.rv, lci: pk("lci"), base: pk("base"), w: pk("w"), none: pk("none"), b: P.gfVonReyn131(p.rv, p.trace, pos.scale, arms.b, o.lc4Of).peak, achePeak: P.gfWithPopulation(p.rv, p.trace, pos.scale, { delay: P.DELAY59, lc4Of: o.lc4Of }).achePeak });
    }
    if (rows.length !== p106.rows.length || rows.some((r, i) => r.rv !== p106.rows[i].rv || !samePk(r.base, p106.rows[i].peak) || !samePk(r.achePeak, p106.rows[i].achePeak))) { console.error("[takeLplc2Population] STOPPED (Part 134's check): the base does not reproduce Part 106 (b)'s four peaks; nothing written"); process.exit(1); }
    if (rows.length !== p132.arms.b.rows.length || rows.some((r, i) => r.rv !== p132.arms.b.rows[i].rv || !samePk(r.b, p132.arms.b.rows[i].peak))) { console.error("[takeLplc2Population] STOPPED (Part 134's check): (b) does not reproduce Part 132's (b) rows; nothing written"); process.exit(1); }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 134", from: [rel(gridIn) + " at (" + P.ACHE55.az + ", " + P.ACHE55.el + ")", rel(tabIn), rel(p106In), rel(p132In)], delaysMs: tab.delaysMs, delta2: d2, delta4: d4, delay: P.DELAY59, sv: grid.sv, scale: pos.scale, gain, rows }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- the base reproduced Part 106 (b)'s four peaks and (b) Part 132's; commit it before reading it (--gf --per-cell --lc4-inhibitor --read)`);
    process.exit(0);
}
if (cli.flags.has("--vonreyn-delays")) {   // PART 131 (registered first): von Reyn's other two delays -- the size term's delta1 and i2's delta4 -- on Part 106 (b)'s run; the grids follow iff (c) reads AS THE FLY
    const others = [...cli.flags].filter((f) => !["--vonreyn-delays", "--gf", "--per-cell", "--write", "--read"].includes(f));
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || others.length || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --vonreyn-delays goes with --gf --per-cell alone (the right side only)"); process.exit(2); }
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationGfVonReynDelays.json"), tabIn = path.join(ENG, "brain", "vonReyn2017TableS1.json"), figIn = path.join(ENG, "brain", "vonReyn2017Fig7F.json"), p106In = path.join(ENG, "brain", "lplc2PopulationGfTableS1.json");
    const NAME = { base: "THE BASE (Part 106 (b))", a: "(a) THE SIZE DELAY", b: "(b) THE i2 DELAY", c: "(c) BOTH", "a'": "(a') THE SIZE DELAY AS A WHOLE PATH", "c'": "(c') BOTH, THE SIZE DELAY AS A WHOLE PATH" };
    const samePeaks = (xs, ys) => xs.length === ys.length && xs.every((r, i) => r.rv === ys[i].rv && r.peak.t === ys[i].peak.t && r.achePeak.t === ys[i].achePeak.t);
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --gf --per-cell --vonreyn-delays --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), fly = JSON.parse(fs.readFileSync(FLY93, "utf8")), eRead = fly.eRead / 1000, p106 = JSON.parse(fs.readFileSync(p106In, "utf8")).delayed, ms = (x) => (x * 1000).toFixed(1);
        const same = P.sameFrames(run.population, p106.population), baseSame = samePeaks(run.arms.base.rows, p106.rows);
        console.log(`[takeLplc2Population] PART 131, on Part 106 (b)'s run: the population ${same ? "IS Part 106 (b)'s, frame for frame" : "DIFFERS from Part 106 (b)'s"}; the base ${baseSame ? "REPRODUCES" : "DOES NOT REPRODUCE"} Part 106 (b)'s coupled peaks and Ache's; LC4 at delta2 ${ms(run.delta2)} ms, s_v ${run.sv.toFixed(5)}`);
        if (!same || !baseSame) { console.error("[takeLplc2Population] the run is not Part 106 (b)'s -- no reading made"); process.exit(1); }
        const baseRows = flyRows93(run.arms.base.rows, fly), outside = (rows) => rows.filter((r) => Math.abs(r.tGF - r.tFly) > P.flyMargin(r.tFly, eRead));
        const arm = (k) => {
            const A = run.arms[k], rows = flyRows93(A.rows, fly), read = P.VONREYN131.read.includes(k), tag = read ? "READING" : "REPORTED, NOT READ:";
            console.log(`[takeLplc2Population] PART 131 ${NAME[k]}${read ? "" : " (REPORTED, NOT READ)"}: the size term's delay ${ms(A.dSize)} ms (${A.frames} frames of the 1 ms grid), i2's ${ms(A.d4)} ms`);
            for (const r of rows) { const o = run.arms.base.rows.find((q) => q.rv === r.rv), h = A.rows.find((q) => q.rv === r.rv), m = P.flyMargin(r.tFly, eRead); console.log(`  r/v ${(r.rv * 1000).toFixed(0).padStart(2)} ms: coupled ${ms(r.tGF)} (Part 106 (b) ${ms(o.peak.t)}; height ${h.peak.v.toFixed(3)} mV, Part 106 (b) ${o.peak.v.toFixed(3)}); Ache's model ${ms(r.tAche)}; THE FLY ${ms(r.tFly)}; off by ${ms(r.tGF - r.tFly)} against the margin ${ms(m)}${Math.abs(r.tGF - r.tFly) > m ? " (OUTSIDE)" : ""}`); }
            console.log(`  mean |error|: the coupled GF ${ms(meanErr93(rows, "tGF"))} ms (Part 106 (b) ${ms(meanErr93(baseRows, "tGF"))}), Ache's published model ${ms(meanErr93(rows, "tAche"))} ms`);
            if (read) { const ar = A.rows.map((x) => { const f = fly.points.find((q) => Math.abs(q.rv - x.rv) < 1e-12); return { rv: x.rv, tGF: x.acheArm.t, tAche: x.acheArm.t, tFly: f.tPeakMs / 1000 }; }); console.log(`  Ache's own model with this arm's delays and the LC4 term at delta2 (reported, not read): peaks ${ar.map((x) => ms(x.tGF)).join(", ")} ms, mean |error| ${ms(meanErr93(ar, "tGF"))}, against the fly ${P.readFly57(ar, eRead)}`); }
            console.log(`[takeLplc2Population] ${tag} ${NAME[k]} (the fastest loom): ${P.readFastest77(rows, eRead)}`);
            console.log(`[takeLplc2Population] ${tag} ${NAME[k]} (against the fly): ${P.readFly57(rows, eRead)}`);
            console.log(`[takeLplc2Population] ${tag} ${NAME[k]} (against Ache's model, Part 44's): ${P.readGf(rows.map((r) => ({ tPop: r.tGF, tAche: r.tAche })))}`);
            console.log(`[takeLplc2Population] ${tag} ${NAME[k]} (closer): ${P.readCloser57(rows)}`);
            return rows;
        };
        const rowsOf = {}; for (const k of [...P.VONREYN131.read, ...P.VONREYN131.reported]) rowsOf[k] = arm(k);
        const fc = P.readFly57(rowsOf.c, eRead), off = outside(rowsOf.c);
        if (fc === "AS THE FLY") console.log("[takeLplc2Population] WHAT FOLLOWS: (c) reads AS THE FLY -- the grids again with the published delays follow (Part 102's --grid --lc4-sigmoid with (c)'s delays)");
        else console.log(`[takeLplc2Population] WHAT FOLLOWS: (c) reads ${fc} -- the grids are not run; outside the margin: ${off.map((r) => `r/v ${(r.rv * 1000).toFixed(0)} ms (off by ${ms(r.tGF - r.tFly)} against ${ms(P.flyMargin(r.tFly, eRead))})`).join("; ")}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --vonreyn-delays: would take delta1, delta2 and delta4 from ${rel(tabIn)}, run the right per-cell population at Ache's position with Part 96's LC4 term (${rel(figIn)}) at delta2, stop unless it is Part 106 (b)'s (${rel(p106In)}) frame for frame, couple it with the size term at delta1 (a), i2 at delta4 (b), both (c) and the whole-path variants (a') and (c'), and write ${rel(out)}; pass --write to run (once: Part 131 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const tab = JSON.parse(fs.readFileSync(tabIn, "utf8")), fig = JSON.parse(fs.readFileSync(figIn, "utf8")), p106 = JSON.parse(fs.readFileSync(p106In, "utf8")).delayed, d2 = tab.delaysMs.delta2 / 1000, arms = P.vonReynArms131(tab.delaysMs);
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), R = rightPerCellOf93(), placed = P.placeCellsCalibrated(cal, { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } });
    const sv = P.sigmoidScale96(fig.fit), lc4For = (stim) => P.sigmoidLc4Delayed104(stim, fig.fit, sv, d2), r = perCellCoupled93(placed, R.cellOf, "Part 131", lc4For);
    if (!P.sameFrames(noTraces93(r.population), p106.population) || sv !== p106.sv) { console.error("[takeLplc2Population] the population or its s_v DIFFERS from Part 106 (b)'s -- the run stops (Part 131); nothing written"); process.exit(1); }
    const armsOut = {};
    for (const [k, A] of Object.entries(arms)) {
        const rows = r.population.map((p) => { const stim = GF.loomStimulus(p.rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), g = P.gfVonReyn131(p.rv, p.trace, r.scale, A, lc4For(stim)); return { rv: p.rv, peak: g.peak, achePeak: g.achePeak, acheArm: g.acheArm, frames: g.frames }; });
        armsOut[k] = { dSize: A.dSize, d4: A.d4, frames: rows[0].frames, rows: rows.map(({ frames, ...x }) => x) };
    }
    if (!samePeaks(armsOut.base.rows, r.rows) || !samePeaks(armsOut.base.rows, p106.rows)) { console.error("[takeLplc2Population] the base does not reproduce Part 106 (b)'s peaks -- the run stops (Part 131); nothing written"); process.exit(1); }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 131", from: [rel(tabIn), rel(figIn), rel(CAL93), rel(p106In)], delaysMs: tab.delaysMs, delta2: d2, ownLag: P.VONREYN131.ownLag, sv, counted: r.counted, scale: r.scale, population: noTraces93(r.population), arms: armsOut }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--gf --per-cell --vonreyn-delays --read)`);
    process.exit(0);
}
if (cli.flags.has("--t4t5-status")) {   // PART 129 (registered first): is "Prelim" LPLC2's alone? The T4 and T5 cells' proofreading status -- a reported check, no loom
    const others = cli.flags.size - 1 - (cli.flags.has("--read") ? 1 : 0);
    if (others || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --t4t5-status goes with --read alone (the fetch is tools/maleCnsT4T5Status.py)"); process.exit(2); }
    const recIn = path.join(ENG, "vendor", "male-cns", "lplc2-reconstruction.json"), statIn = path.join(ENG, "vendor", "male-cns", "t4t5-status.json");
    if (!cli.flags.has("--read")) { console.log(`[takeLplc2Population] --t4t5-status: would read ${rel(statIn)} with the control of ${rel(recIn)}, check the status file holds exactly the control's cells, and make Part 129's readings (I) to (IV); no loom is run; pass --read (once: Part 129 is registered)`); process.exit(0); }
    if (!fs.existsSync(statIn)) { console.error(`[takeLplc2Population] ${rel(statIn)} does not exist -- run python3 tools/maleCnsT4T5Status.py --out ${rel(statIn)} and commit it first`); process.exit(2); }
    const rec = JSON.parse(fs.readFileSync(recIn, "utf8")), stat = JSON.parse(fs.readFileSync(statIn, "utf8"));
    let r;
    try { r = P.read129(rec, stat); } catch (e) { if (/NOT LIKE FOR LIKE/.test(e.message)) { console.log(`[takeLplc2Population] THE LIKE-FOR-LIKE CHECK: ${e.message}`); console.log("[takeLplc2Population] READING: NOT LIKE FOR LIKE (no reading made)"); process.exit(0); } throw e; }
    const f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : "none"), pc = (x) => (Number.isFinite(x) ? (100 * x).toFixed(1) + " %" : "none"), side = { R: "right", L: "left" };
    const counts = (m) => Object.entries(m).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, n]) => `${k} ${n}`).join(", ");
    console.log(`[takeLplc2Population] PART 129, from ${rel(statIn)} (fetched ${stat.fetchedAt}, ${stat.dataset}) with the control of ${rel(recIn)}: right ${r.sides.R.n} T4/T5 cells, left ${r.sides.L.n}; ${r.leftOut} left out (a tie)`);
    console.log("[takeLplc2Population] THE LIKE-FOR-LIKE CHECK: the status file holds exactly the control's cells");
    for (const S of ["R", "L"]) console.log(`  the ${side[S]}: "${P.STAT129.prelim}" ${pc(r.sides[S].prelimShare)}; statusLabel ${counts(r.sides[S].labels)}; status ${counts(r.sides[S].statuses)}`);
    for (const t of r.types) console.log(`    ${t.type}: right ${pc(t.R.prelimShare)} prelim of ${t.R.n} (${counts(t.R.labels)}); left ${pc(t.L.prelimShare)} prelim of ${t.L.n} (${counts(t.L.labels)})`);
    if (r.pairs.length) for (const q of r.pairs) console.log(`  (III) ${q.type} on the ${side[q.side]}: prelim median ${f2(q.medianP)} (${q.nP} cells), others ${f2(q.medianQ)} (${q.nQ} cells), ratio ${f2(q.ratio)}`);
    else console.log(`  (III) no type on either side has ${P.STAT129.group} or more cells at each stage`);
    const st = r.readings.status, keys = [...new Set([...Object.keys(st.sharesR), ...Object.keys(st.sharesL)])].sort();
    console.log(`  statusLabel shares (points), right/left: ${keys.map((k) => `${k} ${(st.sharesR[k] || 0).toFixed(1)}/${(st.sharesL[k] || 0).toFixed(1)}`).join("; ")}; the largest difference ${st.label} ${st.points.toFixed(1)} points`);
    console.log(`[takeLplc2Population] READING (I): s_L ${pc(r.readings.sL)} (s_R ${pc(r.readings.sR)}): ${r.readings.I}`);
    console.log(`[takeLplc2Population] READING (II): ${r.readings.II}${r.readings.II === "PROOFREAD DIFFERENTLY" ? ` (${st.label}, ${st.points.toFixed(1)} points)` : ""}`);
    console.log(`[takeLplc2Population] READING (III): r_P ${r.readings.rP === null ? "none" : f2(r.readings.rP)} over ${r.pairs.length} type(s) and side(s): ${r.readings.III}`);
    console.log(`[takeLplc2Population] READING (IV): ${r.readings.IV}`);
    process.exit(0);
}
if (cli.flags.has("--reconstruction")) {   // PART 127 (registered first): is the left's difference the reconstruction? The two sides' LPLC2 inputs, proofreading and a T4/T5 control -- a reported check, no loom
    const others = cli.flags.size - 1 - (cli.flags.has("--read") ? 1 : 0);
    if (others || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --reconstruction goes with --read alone (the fetch is tools/maleCnsLplc2Reconstruction.py)"); process.exit(2); }
    const recIn = path.join(ENG, "vendor", "male-cns", "lplc2-reconstruction.json"), geomIn = path.join(ENG, "brain", "lplc2PopulationCellGeometry.json"), subIn = { R: path.join(ENG, "vendor", "male-cns", "lplc2-lop-subfields.json"), L: path.join(ENG, "vendor", "male-cns", "lplc2-lop-subfields-left.json") };
    if (!cli.flags.has("--read")) { console.log(`[takeLplc2Population] --reconstruction: would read ${rel(recIn)} with ${rel(geomIn)} and the two sub-field files, check each side's cells are the same set in all three, and make Part 127's readings (I) to (V); no loom is run; pass --read (once: Part 127 is registered)`); process.exit(0); }
    if (!fs.existsSync(recIn)) { console.error(`[takeLplc2Population] ${rel(recIn)} does not exist -- run python3 tools/maleCnsLplc2Reconstruction.py --out ${rel(recIn)} and commit it first`); process.exit(2); }
    const rec = JSON.parse(fs.readFileSync(recIn, "utf8")), geom = JSON.parse(fs.readFileSync(geomIn, "utf8")), sub = { R: JSON.parse(fs.readFileSync(subIn.R, "utf8")), L: JSON.parse(fs.readFileSync(subIn.L, "utf8")) };
    let r;
    try { r = P.read127(rec, geom, sub); } catch (e) { if (/NOT LIKE FOR LIKE/.test(e.message)) { console.log(`[takeLplc2Population] THE LIKE-FOR-LIKE CHECK: ${e.message}`); console.log("[takeLplc2Population] READING: NOT LIKE FOR LIKE (no reading made)"); process.exit(0); } throw e; }
    const f0 = (x) => (Number.isFinite(x) ? Math.round(x).toLocaleString("en-US") : "none"), f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : "none"), side = { R: "right", L: "left" };
    const sp = (s) => `median ${f0(s.median)} (10th ${f0(s.p10)}, 90th ${f0(s.p90)}; ${s.n} cells)`;
    console.log(`[takeLplc2Population] PART 127, from ${rel(recIn)} (fetched ${rec.fetchedAt}, ${rec.dataset}): right ${r.sides.R.n} LPLC2 cells, left ${r.sides.L.n}`);
    console.log("[takeLplc2Population] THE LIKE-FOR-LIKE CHECK: each side's cells ARE the same set in the fetched file, Part 118's geometry and the committed sub-field file");
    for (const [k, name] of [["lop", "the LOP input (own side's LOP post)"], ["lo", "the LO input (own side's LO post)"], ["post", "post"], ["pre", "pre"], ["upstream", "upstream"], ["size", "size"]]) console.log(`  ${name}: right ${sp(r.sides.R[k])}; left ${sp(r.sides.L[k])}; left/right ${f2(r.sides.L[k].median / r.sides.R[k].median)}`);
    for (const S of ["R", "L"]) console.log(`  the ${side[S]}: the placed share (committed placed sites over the fetched LOP input, median) ${f2(r.sides[S].placedShare)}; rho of the LOP input against the radius ${f2(r.sides[S].rhoRadius)}, against the mean reach ${f2(r.sides[S].rhoReach)}, against the mean absolute radius deviation ${f2(r.sides[S].rhoAbsDev)}`);
    console.log(`  the ROI totals, left/right: ${Object.entries(r.rois).map(([k, v]) => `${k} ${f2(v)}`).join("; ")}`);
    console.log(`  the T4/T5 control (pooled, a cell's side where it has more LOP post): right ${sp(r.control.R)}; left ${sp(r.control.L)}; ${r.control.leftOut} cells left out (a tie)`);
    for (const t of r.control.types) console.log(`    ${t.type}: right ${f0(t.R)} (${t.nR} cells), left ${f0(t.L)} (${t.nL} cells), left/right ${t.R && t.L !== null ? f2(t.L / t.R) : "none"}; ${t.leftOut} left out`);
    const tally = (xs) => Object.entries(xs.reduce((m, x) => { const k = x === null || x === undefined || x === "" ? "(none)" : String(x); m[k] = (m[k] || 0) + 1; return m; }, {})).sort().map(([k, n]) => `${k} ${n}`).join(", ");
    for (const S of ["R", "L"]) console.log(`  the ${side[S]}'s statuses: status ${tally(r.sides[S].statuses)}; statusLabel ${tally(r.sides[S].labels)}`);
    const st = r.readings.status, keys = [...new Set([...Object.keys(st.sharesR), ...Object.keys(st.sharesL)])].sort();
    console.log(`  statusLabel shares (points), right/left: ${keys.map((k) => `${k} ${(st.sharesR[k] || 0).toFixed(1)}/${(st.sharesL[k] || 0).toFixed(1)}`).join("; ")}; the largest difference ${st.label} ${st.points.toFixed(1)} points`);
    console.log(`[takeLplc2Population] READING (I): r_I ${f2(r.readings.rI)}: ${r.readings.I}`);
    console.log(`[takeLplc2Population] READING (II): r_C ${f2(r.readings.rC)}: ${r.readings.II}`);
    console.log(`[takeLplc2Population] READING (III): ${r.readings.III}${r.readings.III === "PROOFREAD DIFFERENTLY" ? ` (${st.label}, ${st.points.toFixed(1)} points)` : ""}`);
    console.log(`[takeLplc2Population] READING (IV): the right, rho ${f2(r.sides.R.rhoRadius)}: ${r.readings.IVR}; the left, rho ${f2(r.sides.L.rhoRadius)}: ${r.readings.IVL}`);
    console.log(`[takeLplc2Population] READING (V): ${r.readings.V}`);
    process.exit(0);
}
if (cli.flags.has("--deviations")) {   // PART 125 (registered first): the deviations exchanged -- each cell its own side's medians with its partner's deviations: the offsets (O), the radii (R), both (B)
    const side = cli.values["--side"] === "L" ? "L" : "R";
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || (cli.values["--side"] !== undefined && cli.values["--side"] !== "L") || cli.values["--eyemap"] !== undefined || ["--shuffled", "--pvlp011", "--exchange", "--crossed-medians", "--placements", "--orientation", "--cell-geometry", "--median-cells", "--table-s1", "--swap-medians", "--lc4-sigmoid", "--pooled", "--grid", "--left-field", "--left-runner-up", "--calibrated", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--lc4", "--fine", "--split-half", "--speed", "--unrounded"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --deviations goes with --gf --per-cell [--side L] alone"); process.exit(2); }
    const outOf = (sd) => path.join(ENG, "brain", sd === "L" ? "lplc2PopulationDeviationsLeft.json" : "lplc2PopulationDeviationsRight.json"), V = P.DEV125.variants;
    const NAME125 = { O: "offsets'", R: "radii's", B: "offsets' and radii's" };
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const thOf125 = (pop) => P.fitPeaks(pop.map((p) => ({ rv: p.rv, tPeak: p.tPeak }))).thetaStar;
    if (cli.flags.has("--read")) {
        if (cli.values["--side"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --deviations --read reads both sides at once (no --side)"); process.exit(2); }
        for (const sd of ["R", "L"]) if (!fs.existsSync(outOf(sd))) { console.error(`[takeLplc2Population] ${rel(outOf(sd))} does not exist -- run --gf --per-cell --deviations${sd === "L" ? " --side L" : ""} --write and commit it first`); process.exit(2); }
        const f2 = (x) => (Number.isFinite(x) ? x.toFixed(2) : "none"), run = { R: JSON.parse(fs.readFileSync(outOf("R"), "utf8")), L: JSON.parse(fs.readFileSync(outOf("L"), "utf8")) }, own = { R: JSON.parse(fs.readFileSync(RIGHT86, "utf8")), L: JSON.parse(fs.readFileSync(LEFT91, "utf8")) };
        const p114 = JSON.stringify(JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationExchangeAtRight.json"), "utf8")).pairing);
        const same = ["R", "L"].every((sd) => run[sd].side === sd && JSON.stringify(run[sd].pairing) === p114 && run[sd].positions.length === own[sd].positions.length
            && run[sd].positions.every((q, i) => q.f === own[sd].positions[i].f && V.every((v) => q.variants[v] && q.variants[v].counted === own[sd].positions[i].counted)));
        const m = {}, mv = { R: {}, L: {} }; let fitless = false;
        for (const sd of ["R", "L"]) {
            const th0 = own[sd].positions.map((q) => thOf125(q.population)); m[sd] = P.quantile(th0, 0.5);
            for (const v of V) {
                const th = run[sd].positions.map((q) => thOf125(q.variants[v].population)), ct = run[sd].positions.map((q) => coupledFit93(q.variants[v].rows).thetaStar); if (!th.every(Number.isFinite)) fitless = true; mv[sd][v] = th.every(Number.isFinite) ? P.quantile(th, 0.5) : NaN;
                console.log(`[takeLplc2Population] PART 125 (${v}), the ${sd === "R" ? "right" : "left"} cells with their ${sd === "R" ? "left" : "right"} partners' ${NAME125[v]} deviations (fractions ${run[sd].positions.map((q) => q.f).join(", ")}): theta* ${th.map(f2).join(", ")} (its own: ${th0.map(f2).join(", ")}); median ${f2(mv[sd][v])} against its own ${f2(m[sd])}; coupled (Ache's linear LC4) ${ct.map(f2).join(", ")}; values taken to 0 ${run[sd].zeroed[v]}`);
            }
            if (sd === "L") console.log(`  the left's filled partners' cells counted: ${run.L.positions.map((q) => q.filledCounted).join(", ")}`);
        }
        console.log(`[takeLplc2Population] THE LIKE-FOR-LIKE CHECK: ${same ? "the counted ARE Parts 86 and 91's at every position in every variant, and the pairing IS Part 114's" : "the counted DIFFER from Parts 86 and 91's, or the pairing is not Part 114's"}`);
        if (!same) { console.log("[takeLplc2Population] READING: NOT LIKE FOR LIKE (no reading made)"); process.exit(0); }
        if (fitless) { console.log("[takeLplc2Population] READING: NONE -- a variant has no theta* at some position (no fit), so its median is not made and no reading is made"); process.exit(0); }
        const G = m.R - m.L, down = {}, up = {}, s = {};
        for (const v of V) { down[v] = m.R - mv.R[v]; up[v] = mv.L[v] - m.L; s[v] = (down[v] + up[v]) / 2; }
        console.log(`  the gap G ${f2(G)} (right ${f2(m.R)}, left ${f2(m.L)}); half ${f2(G * P.DEV125.half)}, a quarter ${f2(G * P.DEV125.quarter)}; ${V.map((v) => `(${v}) the right down ${f2(down[v])}, the left up ${f2(up[v])}, the mean move ${f2(s[v])}`).join("; ")}; the interaction s_B - s_O - s_R ${f2(s.B - s.O - s.R)}`);
        const rB = P.readDeviations125(down.B, up.B, G, "THE DEVIATIONS");
        console.log(`[takeLplc2Population] READING (I): ${rB}`);
        console.log(`[takeLplc2Population] READING (II): ${P.readDeviations125(down.O, up.O, G, "THE OFFSETS' DEVIATIONS")}`);
        console.log(`[takeLplc2Population] READING (III): ${P.readDeviations125(down.R, up.R, G, "THE RADII'S DEVIATIONS")}`);
        console.log(`[takeLplc2Population] READING (IV): ${P.readWhichPart125(rB, s.O, s.R, s.B)}`);
        process.exit(0);
    }
    const out = outOf(side);
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --deviations${side === "L" ? " --side L" : ""}: would give each ${side === "L" ? "left" : "right"} cell its own side's medians with its ${side === "L" ? "right" : "left"} partner's deviations (Part 114's pairing, mirrored): the offsets (O), the radii (R) and both (B), run each at the five positions and write ${rel(out)} once (Part 125 is registered); add --write`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), R = rightPerCellOf93(), Lc = leftPerCellOf93(R.field), plan = P.exchangePlan112(cal), medR = P.armsFromLayers(R.perLayer), medL = P.armsFromLayers(Lc.model.perLayer);
    const rightArms = (id) => { const g = R.byId.get(id); if (!g) throw new Error(`no geometry for right cell ${id}`); return P.perCellArms(g, R.perLayer, "rule").arms; }, leftArms = (id) => { if (!Lc.byId.has(id)) throw new Error(`no geometry for left cell ${id}`); return Lc.armsOf(id); };
    const ownArms = side === "R" ? rightArms : leftArms, ownMed = side === "R" ? medR : medL, partnerMed = P.mirrorArms(side === "R" ? medL : medR);
    const partnerArms = (id) => { const pid = side === "R" ? plan.leftOfRight.get(id) : plan.rightOfLeft.get(id); if (pid === undefined) throw new Error(`no partner for ${side === "R" ? "right" : "left"} cell ${id}`); return P.mirrorArms(side === "R" ? leftArms(pid) : rightArms(pid)); };
    const built = { O: new Map(), R: new Map(), B: new Map() }, zeroed = { O: 0, R: 0, B: 0 }, filled = new Set(plan.leftover);
    const cellOf = (v) => (c) => { if (!built[v].has(c.bodyId)) { const x = P.exchangeDeviations125(ownArms(c.bodyId), ownMed, partnerArms(c.bodyId), partnerMed, v); zeroed[v] += x.zeroed; built[v].set(c.bodyId, P.cellOptionsWith({ arms: x.arms, field: R.field })); } return built[v].get(c.bodyId); };
    const from = side === "L" ? JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationCalibratedLeftRun.json"), "utf8")).centre : cal.population.centre, to = side === "L" ? P.LEFT89.ache : { az: P.ACHE55.az, el: P.ACHE55.el, inside: true }, positions = [];
    for (const f of P.WHERE75.fractions) {
        const loom = P.slerpDir(from, to, f), placed = P.placeCellsCalibrated(cal, side === "L" ? { side: "L", centre: loom } : { centre: loom }), variants = {};
        for (const v of V) { const r = perCellCoupled93(placed, cellOf(v), `Part 125 (${side}) ${v} f ${f}`); variants[v] = { counted: r.counted, scale: r.scale, population: noTraces93(r.population), rows: r.rows }; }
        positions.push({ f, loom: { az: loom.az, el: loom.el }, ...(side === "L" ? { filledCounted: placed.cells.filter((c) => c.counted && filled.has(c.bodyId)).length } : {}), variants });
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 125", side, field: R.field, pairing: { leftOfRight: [...plan.leftOfRight], fill: plan.fill, leftover: plan.leftover }, medians: { own: ownMed, partner: partnerMed }, zeroed, positions }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--gf --per-cell --deviations --read, once both sides are committed)`);
    process.exit(0);
}
if (cli.flags.has("--shuffled")) {   // PART 123 (registered first): each side's cells shuffled among its own slots at Ache's position
    const side = cli.values["--side"] === "L" ? "L" : "R";
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || (cli.values["--side"] !== undefined && cli.values["--side"] !== "L") || cli.values["--eyemap"] !== undefined || ["--pvlp011", "--exchange", "--crossed-medians", "--placements", "--orientation", "--cell-geometry", "--median-cells", "--table-s1", "--swap-medians", "--lc4-sigmoid", "--pooled", "--grid", "--left-field", "--left-runner-up", "--calibrated", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--lc4", "--fine", "--split-half", "--speed", "--unrounded"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --shuffled goes with --gf --per-cell [--side L] alone"); process.exit(2); }
    const outOf = (sd) => path.join(ENG, "brain", sd === "L" ? "lplc2PopulationShuffledLeft.json" : "lplc2PopulationShuffledRight.json"), ownOf = (sd) => JSON.parse(fs.readFileSync(sd === "L" ? LEFT91 : RIGHT86, "utf8")).positions.find((q) => q.f === 1);
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const thOf123 = (pop) => P.fitPeaks(pop.map((p) => ({ rv: p.rv, tPeak: p.tPeak }))).thetaStar;
    if (cli.flags.has("--read")) {
        if (cli.values["--side"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --shuffled --read reads both sides at once (no --side)"); process.exit(2); }
        for (const sd of ["R", "L"]) if (!fs.existsSync(outOf(sd))) { console.error(`[takeLplc2Population] ${rel(outOf(sd))} does not exist -- run --gf --per-cell --shuffled${sd === "L" ? " --side L" : ""} --write and commit it first`); process.exit(2); }
        const f2 = (x) => x.toFixed(2), run = { R: JSON.parse(fs.readFileSync(outOf("R"), "utf8")), L: JSON.parse(fs.readFileSync(outOf("L"), "utf8")) }, own = { R: ownOf("R"), L: ownOf("L") };
        const geo = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), "utf8")), lg = JSON.parse(fs.readFileSync(LEFT91, "utf8")).geometry;
        const reachOf = { R: new Map(geo.cells.map((c) => [c.bodyId, P.cellMeasures118(c, geo.model.perLayer).meanReach])), L: new Map(lg.perCell.map((c) => [c.bodyId, P.cellMeasures118(c, lg.model.perLayer).meanReach])) };
        const same = ["R", "L"].every((sd) => { const ids = run[sd].slots.map((s) => s.bodyId); return run[sd].side === sd && run[sd].identity.counted === own[sd].counted && ids.length === own[sd].counted && run[sd].seeds.length === P.SHUF123.seeds.length
            && run[sd].seeds.every((q, i) => q.seed === P.SHUF123.seeds[i] && q.counted === own[sd].counted && P.isArrangement123(ids.slice().sort((a, b) => a - b), q.cells, ids)); });
        const th = {}, sm = {}, thOwn = {};
        for (const sd of ["R", "L"]) {
            const ids = run[sd].slots.map((s) => s.bodyId);
            thOwn[sd] = thOf123(own[sd].population); th[sd] = run[sd].seeds.map((q) => thOf123(q.population)); sm[sd] = P.seedSummary123(th[sd], thOwn[sd]);
            const ct = run[sd].seeds.map((q) => coupledFit93(q.rows).thetaStar), byCell = (q) => { const m = new Map(ids.map((id, i) => [id, q.cells[i]])); return (id) => m.get(id); };
            const near = [P.nearReach123(run[sd].slots, (id) => id, (c) => reachOf[sd].get(c)), ...run[sd].seeds.map((q) => P.nearReach123(run[sd].slots, byCell(q), (c) => reachOf[sd].get(c)))], thAll = [thOwn[sd], ...th[sd]];
            console.log(`[takeLplc2Population] PART 123, the ${sd === "R" ? "right" : "left"} at Ache's position (${run[sd].slots.length} slots; counted ${run[sd].seeds.map((q) => q.counted).join(", ")}): the own arrangement ${f2(thOwn[sd])} (the identity run reproduced ${sd === "R" ? "Part 86" : "Part 91"}: ${run[sd].identity.reproduces})`);
            for (const [i, q] of run[sd].seeds.entries()) console.log(`  seed ${q.seed}: theta* ${f2(th[sd][i])}; coupled (Ache's linear LC4) ${f2(ct[i])}; cells left in their own slot ${q.fixed}; the near cells' reach (median of ${near[i + 1].n}) ${f2(near[i + 1].median)}`);
            console.log(`  the seeds: median ${f2(sm[sd].median)}, range ${f2(sm[sd].range)}; ${sm[sd].above} above the own and ${sm[sd].below} below; the move under the shuffle (median less own) ${f2(sm[sd].median - thOwn[sd])}; the own arrangement's near reach ${f2(near[0].median)}; Spearman's rho (near reach against theta*, ${thAll.length} arrangements) ${f2(P.spearman123(near.map((x) => x.median), thAll))}`);
        }
        const ov = P.overlap123(th.R, th.L);
        console.log(`[takeLplc2Population] the overlap: ${ov.n} of ${ov.of} pairs have the right's seed at or below the left's`);
        console.log(`[takeLplc2Population] THE LIKE-FOR-LIKE CHECK: the counted ${same ? "ARE Parts 86 and 91's in every run, and every seed is an arrangement of its side's counted cells" : "DIFFER from Parts 86 and 91's, or a seed is not an arrangement of its side's cells"}`);
        if (!same) { console.log("[takeLplc2Population] READING: NOT LIKE FOR LIKE (no reading made)"); process.exit(0); }
        const G = thOwn.R - thOwn.L;
        console.log(`  the gap at Ache's position G ${f2(G)} (right ${f2(thOwn.R)}, left ${f2(thOwn.L)}); half ${f2(G * P.SHUF123.half)}, a quarter ${f2(G * P.SHUF123.quarter)}, three quarters ${f2(G * P.SHUF123.stays)}; the shuffled gap G' ${f2(sm.R.median - sm.L.median)} (${f2((sm.R.median - sm.L.median) / G)} of G)`);
        console.log(`[takeLplc2Population] READING (I): ${P.readArrangement123(sm.R.range, sm.L.range, G)}`);
        console.log(`[takeLplc2Population] READING (II): ${P.readGap123(sm.R.median, sm.L.median, G)}`);
        process.exit(0);
    }
    const out = outOf(side);
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --shuffled${side === "L" ? " --side L" : ""}: would run the ${side === "L" ? "left" : "right"} per-cell population at Ache's position with its own arrangement (checked against ${side === "L" ? "Part 91" : "Part 86"} first), then with its counted cells shuffled among their own slots, seeds ${P.SHUF123.seeds.join(", ")}, and write ${rel(out)}; pass --write to run (once: Part 123 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), R = rightPerCellOf93(), Lc = leftPerCellOf93(R.field), ownAt = ownOf(side), built = new Map();
    const armsOf = side === "R" ? (id) => { const g = R.byId.get(id); if (!g) throw new Error(`no geometry for right cell ${id}`); return P.perCellArms(g, R.perLayer, "rule").arms; } : (id) => { if (!Lc.byId.has(id)) throw new Error(`no geometry for left cell ${id}`); return Lc.armsOf(id); };
    const cellById = (id) => { if (!built.has(id)) built.set(id, P.cellOptionsWith({ arms: armsOf(id), field: R.field })); return built.get(id); };
    const from = side === "L" ? JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationCalibratedLeftRun.json"), "utf8")).centre : cal.population.centre, to = side === "L" ? P.LEFT89.ache : { az: P.ACHE55.az, el: P.ACHE55.el, inside: true };
    const loom = P.slerpDir(from, to, 1), placed = P.placeCellsCalibrated(cal, side === "L" ? { side: "L", centre: loom } : { centre: loom }), counted = placed.cells.filter((c) => c.counted), ids = counted.map((c) => c.bodyId);
    const slots = counted.slice().sort((a, b) => a.bodyId - b.bodyId).map((c) => ({ bodyId: c.bodyId, d: c.d }));
    const id0 = perCellCoupled93(placed, (c) => cellById(c.bodyId), `Part 123 (${side}) the own arrangement`);
    const reproduces = id0.counted === ownAt.counted && id0.population.length === ownAt.population.length && id0.population.every((p, i) => p.rv === ownAt.population[i].rv && p.tPeak === ownAt.population[i].tPeak)
        && id0.rows.length === ownAt.rows.length && id0.rows.every((r, i) => r.rv === ownAt.rows[i].rv && r.peak.t === ownAt.rows[i].peak.t);
    if (!reproduces) { console.error(`[takeLplc2Population] REFUSED: THE IDENTITY CHECK FAILED -- the own arrangement through this route is not ${side === "L" ? "Part 91" : "Part 86"}'s at Ache's position, peak for peak; the round STOPS and nothing is written`); process.exit(1); }
    console.log(`[takeLplc2Population] the identity check: the own arrangement IS ${side === "L" ? "Part 91" : "Part 86"}'s at Ache's position, peak for peak`);
    const seeds = [];
    for (const s of P.SHUF123.seeds) {
        const sh = P.shuffle123(ids, s), at = new Map(sh.slots.map((id, i) => [id, sh.cells[i]])), r = perCellCoupled93(placed, (c) => cellById(at.get(c.bodyId)), `Part 123 (${side}) seed ${s}`);
        seeds.push({ seed: s, cells: sh.cells, fixed: sh.slots.filter((id, i) => sh.cells[i] === id).length, counted: r.counted, scale: r.scale, population: noTraces93(r.population), rows: r.rows });
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 123", side, loom: { az: loom.az, el: loom.el }, field: R.field, slots, identity: { counted: id0.counted, scale: id0.scale, reproduces, population: noTraces93(id0.population), rows: id0.rows }, seeds }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--gf --per-cell --shuffled --read, once both sides are committed)`);
    process.exit(0);
}
if (cli.flags.has("--pvlp011")) {   // PART 110 (registered first): PVLP011 -- divisive, population-driven, at LPLC2's terminals -- in place of Ache's W_i1 V_i1, on Part 97's coupling from Part 102's committed traces
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined || ["--placements", "--orientation", "--cell-geometry", "--exchange", "--crossed-medians", "--median-cells", "--table-s1", "--swap-medians", "--lc4-sigmoid", "--pooled", "--grid", "--left-field", "--left-runner-up", "--calibrated", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--lc4", "--fine", "--split-half", "--speed", "--unrounded"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --pvlp011 goes with --gf --per-cell alone"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationGfPvlp011.json"), gridIn = path.join(ENG, "brain", "lplc2PopulationGfGridSigmoidRight.json"), p97In = path.join(ENG, "brain", "lplc2PopulationGfSigmoidLc4.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --gf --per-cell --pvlp011 --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), fly = JSON.parse(fs.readFileSync(FLY93, "utf8")), eRead = fly.eRead / 1000, ms = (x) => (x * 1000).toFixed(1);
        const rowsOf = (form) => run.rows.map((r) => { const f = fly.points.find((q) => Math.abs(q.rv - r.rv) < 1e-12); return { rv: r.rv, tGF: r[form], tAche: r.achePeak, tFly: f.tPeakMs / 1000 }; });
        const D = rowsOf("div"), B = rowsOf("base"), mD = meanErr93(D, "tGF"), mB = meanErr93(B, "tGF");
        console.log(`[takeLplc2Population] PART 110: the budget ${run.gain.budget.toFixed(4)} mV (D ${run.gain.D.toFixed(4)} in the term's units, L_pk ${run.gain.Lpk.toFixed(4)}); DIV's b ${run.gain.b.toFixed(5)}, SUB's a ${run.gain.a.toFixed(5)} (W_LPLC2 x ${(1 - run.gain.a).toFixed(4)}); the base IS Part 97's, peak for peak (checked before writing)`);
        for (const r of run.rows) { const f = fly.points.find((q) => Math.abs(q.rv - r.rv) < 1e-12).tPeakMs / 1000;
            console.log(`  r/v ${(r.rv * 1000).toFixed(0).padStart(2)} ms: DIV ${ms(r.div)}; BASE (Part 97) ${ms(r.base)}; SUB ${ms(r.sub)}; NONE ${ms(r.none)} (V_i1 moves it ${ms(r.base - r.none)}); Ache's model ${ms(r.achePeak)}; THE FLY ${ms(f)}; the margin ${ms(P.flyMargin(f, eRead))}`); }
        console.log(`  mean |error| against the fly: DIV ${ms(mD)} ms, BASE ${ms(mB)} ms, SUB ${ms(meanErr93(rowsOf("sub"), "tGF"))} ms, NONE ${ms(meanErr93(rowsOf("none"), "tGF"))} ms, Ache's model ${ms(meanErr93(D, "tAche"))} ms`);
        console.log(`  reported: against the fly SUB ${P.readFly57(rowsOf("sub"), eRead)}, NONE ${P.readFly57(rowsOf("none"), eRead)}, BASE ${P.readFly57(B, eRead)}; the fastest loom: DIV ${P.readFastest77(D, eRead)}, BASE ${P.readFastest77(B, eRead)}, SUB ${P.readFastest77(rowsOf("sub"), eRead)}, NONE ${P.readFastest77(rowsOf("none"), eRead)}`);
        console.log(`[takeLplc2Population] READING 1 (against the fly): ${P.readFly57(D, eRead)}`);
        console.log(`[takeLplc2Population] READING 2 (closer): ${P.readCloser57(D)}`);
        console.log(`[takeLplc2Population] READING 3: ${mD <= mB + 1e-12 ? "PVLP011 DOES V_i1'S JOB AS WELL OR BETTER" : "IT DOES NOT"} (DIV ${ms(mD)} ms against the base's ${ms(mB)} ms)`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --pvlp011: would take Part 102's committed traces at Ache's position (${rel(gridIn)}), check the base reproduces Part 97 (${rel(p97In)}), and write the four forms' peaks to ${rel(out)}; pass --write to run (once: Part 110 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const grid = JSON.parse(fs.readFileSync(gridIn, "utf8")), p97 = JSON.parse(fs.readFileSync(p97In, "utf8")), pos = grid.positions.find((q) => q.loom.az === P.ACHE55.az && q.loom.el === P.ACHE55.el);
    if (!pos || JSON.stringify(grid.fit) !== JSON.stringify(p97.fit) || grid.sv !== p97.sv || pos.scale !== p97.scale || grid.delay !== P.DELAY59) { console.error("[takeLplc2Population] STOPPED (Part 110's check): Part 102's grid at Ache's position is not Part 97's (position, sigmoid, s_v, scale or delay)"); process.exit(2); }
    const lc4For = (stim) => P.sigmoidLc4Of96(stim, grid.fit, grid.sv), gain = P.pvlpGain110(pos.population.find((p) => p.rv === 0.04).trace, pos.scale), rows = [];
    for (const p of pos.population) {
        const stim = GF.loomStimulus(p.rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), o = { lc4Of: lc4For(stim) }, pk = (form) => P.gfWithPvlp011(p.rv, p.trace, pos.scale, { ...o, form, b: gain.b, a: gain.a }).peak.t;
        rows.push({ rv: p.rv, base: pk("base"), div: pk("div"), sub: pk("sub"), none: pk("none"), achePeak: P.gfWithPopulation(p.rv, p.trace, pos.scale, { delay: P.DELAY59, ...o }).achePeak.t });
    }
    const p97t = p97.rows.map((r) => r.peak.t);
    if (rows.length !== p97t.length || rows.some((r, i) => r.base !== p97t[i])) { console.error("[takeLplc2Population] STOPPED (Part 110's check): the base does not reproduce Part 97's four peaks; nothing written"); process.exit(2); }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 110", from: [rel(gridIn) + " at (" + P.ACHE55.az + ", " + P.ACHE55.el + ")", rel(p97In)], delay: P.DELAY59, scale: pos.scale, gain, rows }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- the base reproduced Part 97's four peaks; commit it before reading it (--gf --per-cell --pvlp011 --read)`);
    process.exit(0);
}
if (cli.flags.has("--cell-geometry")) {   // PART 118 (registered first): what in the cells differs -- the two sides' per-cell geometry, a reported check, no loom
    if (!cli.flags.has("--calibrated") || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined || ["--gf", "--pvlp011", "--per-cell", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--lc4", "--fine", "--split-half", "--speed", "--unrounded", "--lc4-sigmoid", "--pooled", "--grid", "--left-field", "--left-runner-up", "--swap-medians", "--table-s1", "--median-cells", "--placements", "--exchange", "--crossed-medians", "--orientation"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --cell-geometry goes with --calibrated alone (both sides at once)"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationCellGeometry.json"), geoIn = path.join(ENG, "brain", "lplc2PopulationGeometryRun.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const atAcheOf118 = () => { const own = { R: JSON.parse(fs.readFileSync(RIGHT86, "utf8")), L: JSON.parse(fs.readFileSync(LEFT91, "utf8")) }; return { R: own.R.positions.find((q) => q.f === 1), L: own.L.positions.find((q) => q.f === 1) }; };
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --calibrated --cell-geometry --write and commit it first`); process.exit(2); }
        const f2 = (x) => x.toFixed(2), run = JSON.parse(fs.readFileSync(out, "utf8")), ache = atAcheOf118();
        const sp = (s) => `median ${f2(s.median)} (10th ${f2(s.p10)}, 90th ${f2(s.p90)}; width ${f2(s.width)})`;
        const line = (name, c) => console.log(`  ${name}: left ${sp(c.left)}; right ${sp(c.right)}; medians left/right ${f2(c.left.median / c.right.median)} ${c.median}; widths left/right ${f2(c.left.width / c.right.width)} ${c.width}; KS D ${f2(c.D)}${c.differ ? " (the distributions differ)" : ""}`);
        const show = (label, cmp) => {
            console.log(`[takeLplc2Population] PART 118, ${label}: left ${cmp.n.left} cells, right ${cmp.n.right}; layers from the median: left ${cmp.borrowed.left} of ${cmp.borrowed.leftOf}, right ${cmp.borrowed.right} of ${cmp.borrowed.rightOf}`);
            for (const Ly of [1, 2, 3, 4]) for (const k of ["offset", "radius", "reach"]) line(`layer ${Ly} ${k}`, cmp.layers[Ly][k]);
            line("the mean reach (the cell's size)", cmp.meanReach);
            for (const [k, name] of [["lopAz", "azimuth lopsidedness (layer 1's offset minus 2's)"], ["lopEl", "elevation lopsidedness (layer 3's minus 4's)"]]) console.log(`  ${name}: left ${sp(cmp.lop[k].left)}; right ${sp(cmp.lop[k].right)}; KS D ${f2(cmp.lop[k].D)}${cmp.lop[k].D >= P.GEOM118.ks - 1e-12 ? " (the distributions differ)" : ""}`);
        };
        const R = run.cells.R, L = run.cells.L, all = P.compareSides118(L, R), cR = new Set(run.atAche.R.counted), cL = new Set(run.atAche.L.counted), at = P.compareSides118(L.filter((c) => cL.has(c.bodyId)), R.filter((c) => cR.has(c.bodyId)));
        show("every cell with geometry", all);
        show("the cells counted at Ache's position (reported)", at);
        console.log(`  (reported, the counted cells' words: ${at.readings.size}; ${at.readings.variation}; ${at.readings.reach}; ${at.readings.varies})`);
        const same = run.atAche.R.counted.length === ache.R.counted && run.atAche.L.counted.length === ache.L.counted && R.length === run.n.R && L.length === run.n.L;
        console.log(`[takeLplc2Population] THE LIKE-FOR-LIKE CHECK: the counted at Ache's position ${same ? `ARE Parts 86 and 91's (right ${ache.R.counted}, left ${ache.L.counted})` : "DIFFER from Parts 86 and 91's"}`);
        if (!same) { console.log("[takeLplc2Population] READING: NOT LIKE FOR LIKE (no reading made)"); process.exit(0); }
        console.log(`[takeLplc2Population] READING (every cell with geometry): (a) ${all.readings.size}; (b) ${all.readings.variation}; (c1) ${all.readings.reach}; (c2) ${all.readings.varies}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --calibrated --cell-geometry: would build every right cell (${rel(geoIn)}) and every left cell (${rel(LEFT91)}) by Part 70's rule, cell by cell, measure each layer's offset, radius and reach, list the cells counted at Ache's position on each side, and write ${rel(out)}; no loom is run; pass --write to run (once: Part 118 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the check is run once`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), geo = JSON.parse(fs.readFileSync(geoIn, "utf8")), lg = JSON.parse(fs.readFileSync(LEFT91, "utf8")).geometry, ache = atAcheOf118();
    const cells = { R: geo.cells.map((c) => P.cellMeasures118(c, geo.model.perLayer)), L: lg.perCell.map((c) => P.cellMeasures118(c, lg.model.perLayer)) };
    const looms = { R: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true }, L: P.LEFT89.ache }, atAche = {};
    for (const sd of ["R", "L"]) {
        const lm = looms[sd], own = ache[sd], placed = P.placeCellsCalibrated(cal, sd === "L" ? { side: "L", centre: lm } : { centre: lm }), counted = placed.cells.filter((c) => c.counted).map((c) => c.bodyId), has = new Set(cells[sd].map((c) => c.bodyId));
        if (own.loom.az !== lm.az || own.loom.el !== lm.el || counted.length !== own.counted || !counted.every((id) => has.has(id))) { console.error(`[takeLplc2Population] REFUSED: the ${sd === "R" ? "right" : "left"} cells counted at Ache's position (${counted.length} at ${lm.az}, ${lm.el}) are not ${sd === "R" ? "Part 86's" : "Part 91's"} (${own.counted} at ${own.loom.az}, ${own.loom.el}), or one has no geometry`); process.exit(2); }
        atAche[sd] = { loom: { az: lm.az, el: lm.el }, counted };
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 118", from: [rel(geoIn), rel(LEFT91), rel(CAL93), rel(RIGHT86)], rule: "Part 70's rule, cell by cell (perCellArms, rule)", n: { R: cells.R.length, L: cells.L.length }, atAche, cells }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--calibrated --cell-geometry --read)`);
    process.exit(0);
}
if (cli.flags.has("--orientation")) {   // PART 116 (registered first): the right eye under R0 -- do its layers point as the fly's? A reported check, no loom
    if (!cli.flags.has("--calibrated") || cli.values["--side"] !== undefined || ["--gf", "--pvlp011", "--per-cell", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--lc4", "--fine", "--split-half", "--speed", "--unrounded", "--lc4-sigmoid", "--pooled", "--grid", "--left-field", "--left-runner-up", "--swap-medians", "--table-s1", "--median-cells", "--placements", "--exchange", "--crossed-medians"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --orientation goes with --calibrated alone (and --eyemap to write)"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationRightOrientation.json"), geoIn = path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), subIn = path.join(ENG, "vendor", "male-cns", "lplc2-lop-subfields.json"), lmIn = path.join(ENG, "vendor", "male-cns", "eye-lattice-landmarks.json"), O = P.ORIENT116;
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --calibrated --orientation --write --eyemap <json> and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), geo = JSON.parse(fs.readFileSync(geoIn, "utf8")), f1 = (x) => x.toFixed(1), f2 = (x) => x.toFixed(2);
        console.log(`[takeLplc2Population] PART 116: the right eye under ${run.r0s.fit.g} + (${run.r0s.fit.t}) (Part 48's, the control; reproduced: ${Object.entries(run.r0s.reproduced).map(([k, v]) => `${k} ${v}`).join(", ")}) and under ${run.r0.T.g} + (${run.r0.T.t}) (the DRA's own choice, Part 47)`);
        for (const [name, o, cells] of [["R0S", run.r0s, geo.cells], ["R0", run.r0, run.r0.cells]]) {
            const sh = P.shareAsFly116(cells);
            console.log(`  ${name}: the DRA ${o.dra.on} of ${o.dra.of} columns on Zhao's, mean distance ${f2(o.dra.meanDist)} columns; ${o.dra.cover} of Zhao's ${o.dra.zhao} columns covered; the right centre azimuth ${f2(o.centre.az)}, elevation ${f2(o.centre.el)}; sites outside the map ${o.outsideSites} of ${o.sites}`);
            for (const L of [1, 2, 3, 4]) { const q = o.model.perLayer[L]; console.log(`    layer ${L}: ${q.n} cells, offset ${f1(q.offset)}, RMS ${f1(q.rms)}, east ${f1(q.east)}, north ${f1(q.north)}: the arm ${P.armOf116(q)} (the fly's ${O.fly[L]}), ${f1(P.angleOff116(q, O.fly[L]))} degrees off it; ${sh[L].asFly} of ${sh[L].n} cells' own offsets take the fly's arm`); }
        }
        console.log(`  each right LPLC2 cell under R0 against R0S: moved a median ${f1(run.move.median)} degrees (90th percentile ${f1(run.move.p90)}); inside the map ${run.move.insideR0S} (R0S) and ${run.move.insideR0} (R0) of ${run.move.n}`);
        console.log(`[takeLplc2Population] READING (R0S, the control): ${P.readLayers116(run.r0s.model.perLayer)}`);
        console.log(`[takeLplc2Population] READING (R0): ${P.readLayers116(run.r0.model.perLayer)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --calibrated --orientation: would rebuild the right's sub-field geometry (${rel(subIn)}) under Part 48's R0S (the control, which must reproduce ${rel(geoIn)}) and under ${O.r0.g} + (${O.r0.t}), through Zhao's map (--eyemap, outside this repository), and write ${rel(out)}; no loom is run; pass --write --eyemap <json> (once: Part 116 is registered)`); process.exit(0); }
    const em = cli.values["--eyemap"];
    if (!em) { console.error("[takeLplc2Population] REFUSED: --orientation --write needs --eyemap <json> (tools/flyEyemapRead.py's output, outside this repository)"); process.exit(2); }
    const emReal = fs.realpathSync(path.resolve(em)), root = fs.realpathSync(path.resolve(ENG, ".."));
    if (insideRoot(emReal, root)) { console.error(`[takeLplc2Population] REFUSED: --eyemap ${em} is inside this repository; Zhao's values are kept outside it (Part 46) (Part 116)`); process.exit(2); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const C = await import("../../brain/flyLatticeCalibration.mjs"), eyemap = JSON.parse(fs.readFileSync(emReal, "utf8"));
    if (eyemap.commit !== C.CAL.eyemapCommit) { console.error(`[takeLplc2Population] REFUSED: the map is from commit ${eyemap.commit}, Part 46 names ${C.CAL.eyemapCommit}`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), lm = JSON.parse(fs.readFileSync(lmIn, "utf8")), map = C.makeMap(eyemap.columns), DATA = data(), geo = JSON.parse(fs.readFileSync(geoIn, "utf8")), sub = JSON.parse(fs.readFileSync(subIn, "utf8"));
    const A = C.alignSide48(lm.mi1Columns.R, lm.draColumns.R, map), rec = cal.sides.R.fit;
    if (!A.fit || A.fit.g !== rec.g || A.fit.t[0] !== rec.t[0] || A.fit.t[1] !== rec.t[1]) { console.error(`[takeLplc2Population] REFUSED: the recomputed right fit (Part 116) is not Part 48's recorded ${rec.g} + (${rec.t})`); process.exit(2); }
    const g0 = C.SYMMETRIES.find((s) => s.name === O.r0.g);
    if (!g0) { console.error(`[takeLplc2Population] REFUSED: no symmetry ${O.r0.g}`); process.exit(2); }
    const B = { asGiven: true, T: { g: g0, t: [O.r0.t[0], O.r0.t[1]] } };
    const dirUnder = (side) => { const memo = new Map(); return (x, y) => { const k = x + "," + y; if (!memo.has(k)) { const d = C.directionAt(map, C.mapPoint(side.T, C.conv(side, [x, y]))); memo.set(k, { dir: d.dir, inside: d.inside }); } return memo.get(k); }; };
    const cellsOf = (side) => { const dirOf = dirUnder(side); return sub.cells.map((c) => ({ bodyId: c.bodyId, ...P.subfieldGeometry(c.counts, dirOf) })); };
    const R2 = DATA.cells.filter((c) => c.type === "LPLC2" && c.side === "R" && c.lop), cx = R2.reduce((a, c) => a + c.lop.x, 0) / R2.length, cy = R2.reduce((a, c) => a + c.lop.y, 0) / R2.length;
    const sideOf = (side) => { const cells = cellsOf(side); return { cells, model: P.modelGeometry(cells), dra: P.draOf116(C, map, side, lm.mi1Columns.R, lm.draColumns.R), centre: C.cellAngles(map, side, [cx, cy], false), dirs: P.rightCellsUnder116(C, map, side, DATA), sites: cells.reduce((a, c) => a + c.sites, 0), outsideSites: cells.reduce((a, c) => a + c.outsideSites, 0) }; };
    const S0 = sideOf(A), S1 = sideOf(B), committed = cal.cells.filter((c) => c.type === "LPLC2" && c.side === "R" && c.at === "lop");
    const reproduced = { geometry: P.sameGeometry116(S0.cells, geo.cells), dra: S0.dra.on === rec.draOn && S0.dra.cover === rec.cover && Math.abs(S0.dra.meanDist - rec.draMeanDist) <= O.tol,
        centre: S0.centre.az === cal.population.centre.az && S0.centre.el === cal.population.centre.el, cells: S0.dirs.length === committed.length && S0.dirs.every((c, i) => c.bodyId === committed[i].bodyId && c.az === committed[i].az && c.el === committed[i].el && c.inside === committed[i].inside) };
    if (!Object.values(reproduced).every(Boolean)) { console.error(`[takeLplc2Population] REFUSED: under Part 48's fit the recomputation does not reproduce the committed runs (${JSON.stringify(reproduced)})`); process.exit(2); }
    if (S1.dirs.length !== S0.dirs.length || S1.dirs.some((c, i) => c.bodyId !== S0.dirs[i].bodyId)) { console.error("[takeLplc2Population] REFUSED: the right cells under R0 are not the same cells"); process.exit(2); }
    const moved = S0.dirs.map((c, i) => C.azelAngle(c, S1.dirs[i]));
    const move = { n: moved.length, median: P.median(moved), p90: P.quantile(moved, 0.9), insideR0S: S0.dirs.filter((c) => c.inside).length, insideR0: S1.dirs.filter((c) => c.inside).length };
    const keep = (S) => ({ dra: S.dra, centre: S.centre, model: S.model, sites: S.sites, outsideSites: S.outsideSites });
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 116", from: [rel(CAL93), rel(subIn), rel(geoIn), rel(lmIn)], fly: O.fly,
        r0s: { fit: { g: A.fit.g, t: A.fit.t }, reproduced, ...keep(S0) }, r0: { T: { g: O.r0.g, t: B.T.t }, ...keep(S1), cells: S1.cells, cellDirs: S1.dirs }, move }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--calibrated --orientation --read)`);
    process.exit(0);
}
if (cli.flags.has("--exchange")) {   // PART 112 (I) (registered first): the placements exchanged -- each side's cells, own shapes kept, at the other side's placement
    const side = cli.values["--side"] === "L" ? "L" : "R";
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || (cli.values["--side"] !== undefined && cli.values["--side"] !== "L") || cli.values["--eyemap"] !== undefined || ["--pvlp011", "--crossed-medians", "--placements", "--median-cells", "--table-s1", "--swap-medians", "--lc4-sigmoid", "--pooled", "--grid", "--left-field", "--left-runner-up", "--calibrated", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--lc4", "--fine", "--split-half", "--speed", "--unrounded"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --exchange goes with --gf --per-cell [--side L] alone"); process.exit(2); }
    const outOf = (sd) => path.join(ENG, "brain", sd === "L" ? "lplc2PopulationExchangeAtLeft.json" : "lplc2PopulationExchangeAtRight.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const thOf112 = (pop) => P.fitPeaks(pop.map((p) => ({ rv: p.rv, tPeak: p.tPeak }))).thetaStar;
    if (cli.flags.has("--read")) {
        if (cli.values["--side"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --exchange --read reads both placements at once (no --side)"); process.exit(2); }
        for (const sd of ["R", "L"]) if (!fs.existsSync(outOf(sd))) { console.error(`[takeLplc2Population] ${rel(outOf(sd))} does not exist -- run --gf --per-cell --exchange${sd === "L" ? " --side L" : ""} --write and commit it first`); process.exit(2); }
        const f2 = (x) => x.toFixed(2), run = { R: JSON.parse(fs.readFileSync(outOf("R"), "utf8")), L: JSON.parse(fs.readFileSync(outOf("L"), "utf8")) }, own = { R: JSON.parse(fs.readFileSync(RIGHT86, "utf8")), L: JSON.parse(fs.readFileSync(LEFT91, "utf8")) };
        const same = ["R", "L"].every((sd) => run[sd].positions.length === own[sd].positions.length && run[sd].positions.every((q, i) => q.f === own[sd].positions[i].f && q.counted === own[sd].positions[i].counted));
        const m = {}, mx = {};
        for (const sd of ["R", "L"]) {
            const th = run[sd].positions.map((q) => thOf112(q.population)), th0 = own[sd].positions.map((q) => thOf112(q.population)), ct = run[sd].positions.map((q) => coupledFit93(q.rows).thetaStar);
            mx[sd] = P.quantile(th, 0.5); m[sd] = P.quantile(th0, 0.5);
            console.log(`[takeLplc2Population] PART 112 (${sd === "R" ? "A), the left's cells at the right's placement" : "B), the right's cells at the left's placement"} (fractions ${run[sd].positions.map((q) => q.f).join(", ")}): theta* ${th.map(f2).join(", ")} (this placement's own cells: ${th0.map(f2).join(", ")}); median ${f2(mx[sd])} against ${f2(m[sd])}; coupled (Ache's linear LC4) ${ct.map(f2).join(", ")}; counted ${run[sd].positions.map((q) => q.counted).join(", ")}${sd === "L" ? `; filled slots counted ${run.L.positions.map((q) => q.filledCounted).join(", ")}` : ""}`);
        }
        const thD = run.L.dropped.map((q) => thOf112(q.population));
        console.log(`[takeLplc2Population] (B') reported, the unpaired slots empty: theta* ${thD.map(f2).join(", ")}; median ${f2(P.quantile(thD, 0.5))}; counted ${run.L.dropped.map((q) => q.counted).join(", ")}`);
        console.log(`[takeLplc2Population] THE LIKE-FOR-LIKE CHECK: the counted ${same ? "ARE Parts 86 and 91's at every position" : "DIFFER from Parts 86 and 91's"}`);
        if (!same) { console.log("[takeLplc2Population] READING: NOT LIKE FOR LIKE (no reading made)"); process.exit(0); }
        console.log(`  the sides' own: right ${f2(m.R)}, left ${f2(m.L)}, the gap ${f2(m.R - m.L)}; the right's cells at the left's placement ${f2(mx.L)} (down ${f2(m.R - mx.L)}); the left's cells at the right's placement ${f2(mx.R)} (up ${f2(mx.R - m.L)})`);
        console.log(`[takeLplc2Population] READING: ${P.readExchange112(mx.L, mx.R, m.R, m.L)}`);
        process.exit(0);
    }
    const out = outOf(side);
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --exchange${side === "L" ? " --side L" : ""}: would place the ${side === "L" ? "right's cells at the left's placement (and the variant with its unpaired slots empty)" : "left's cells at the right's placement"}, run it at the five positions and write ${rel(out)}; pass --write to run (once: Part 112 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), R = rightPerCellOf93(), Lc = leftPerCellOf93(R.field), plan = P.exchangePlan112(cal), built = new Map(), filled = new Set(plan.leftover);
    const cellOf = side === "R"
        ? (c) => { if (!built.has(c.bodyId)) { const id = plan.leftOfRight.get(c.bodyId); if (id === undefined) throw new Error(`no left cell for right slot ${c.bodyId}`); built.set(c.bodyId, P.cellOptionsWith({ arms: P.mirrorArms(Lc.armsOf(id)), field: R.field })); } return built.get(c.bodyId); }
        : (c) => { if (!built.has(c.bodyId)) { const id = plan.rightOfLeft.get(c.bodyId), g = R.byId.get(id); if (!g) throw new Error(`no right cell for left slot ${c.bodyId}`); built.set(c.bodyId, P.cellOptionsWith({ arms: P.mirrorArms(P.perCellArms(g, R.perLayer, "rule").arms), field: R.field })); } return built.get(c.bodyId); };
    const from = side === "L" ? JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationCalibratedLeftRun.json"), "utf8")).centre : cal.population.centre, to = side === "L" ? P.LEFT89.ache : { az: P.ACHE55.az, el: P.ACHE55.el, inside: true }, positions = [], dropped = [];
    for (const f of P.WHERE75.fractions) {
        const loom = P.slerpDir(from, to, f), placed = P.placeCellsCalibrated(cal, side === "L" ? { side: "L", centre: loom } : { centre: loom }), r = perCellCoupled93(placed, cellOf, `Part 112 (${side === "L" ? "B" : "A"}) f ${f}`);
        positions.push({ f, loom: { az: loom.az, el: loom.el }, counted: r.counted, ...(side === "L" ? { filledCounted: placed.cells.filter((c) => c.counted && filled.has(c.bodyId)).length } : {}), scale: r.scale, population: noTraces93(r.population), rows: r.rows });
        if (side === "L") { const r2 = perCellCoupled93({ ...placed, cells: placed.cells.filter((c) => !filled.has(c.bodyId)) }, cellOf, `Part 112 (B') f ${f}`); dropped.push({ f, counted: r2.counted, scale: r2.scale, population: noTraces93(r2.population), rows: r2.rows }); }
    }
    const pairing = { leftOfRight: [...plan.leftOfRight], fill: plan.fill, leftover: plan.leftover };
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 112 (I)", placement: side, cells: side === "L" ? "R" : "L", field: R.field, pairing, positions, ...(side === "L" ? { dropped } : {}) }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--gf --per-cell --exchange --read, once both placements are committed)`);
    process.exit(0);
}
if (cli.flags.has("--crossed-medians")) {   // PART 112 (II) (registered first): the median cells crossed -- each side's placement with the other side's median cell
    const side = cli.values["--side"] === "L" ? "L" : "R";
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || (cli.values["--side"] !== undefined && cli.values["--side"] !== "L") || cli.values["--eyemap"] !== undefined || ["--pvlp011", "--exchange", "--placements", "--median-cells", "--table-s1", "--swap-medians", "--lc4-sigmoid", "--pooled", "--grid", "--left-field", "--left-runner-up", "--calibrated", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--lc4", "--fine", "--split-half", "--speed", "--unrounded"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --crossed-medians goes with --gf --per-cell [--side L] alone"); process.exit(2); }
    const outOf = (sd) => path.join(ENG, "brain", sd === "L" ? "lplc2PopulationCrossedMediansLeft.json" : "lplc2PopulationCrossedMediansRight.json"), p108Of = (sd) => path.join(ENG, "brain", sd === "L" ? "lplc2PopulationMedianCellsLeft.json" : "lplc2PopulationMedianCellsRight.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const thOf112 = (pop) => P.fitPeaks(pop.map((p) => ({ rv: p.rv, tPeak: p.tPeak }))).thetaStar;
    if (cli.flags.has("--read")) {
        if (cli.values["--side"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --crossed-medians --read reads both placements at once (no --side)"); process.exit(2); }
        for (const sd of ["R", "L"]) if (!fs.existsSync(outOf(sd))) { console.error(`[takeLplc2Population] ${rel(outOf(sd))} does not exist -- run --gf --per-cell --crossed-medians${sd === "L" ? " --side L" : ""} --write and commit it first`); process.exit(2); }
        const f2 = (x) => x.toFixed(2), run = { R: JSON.parse(fs.readFileSync(outOf("R"), "utf8")), L: JSON.parse(fs.readFileSync(outOf("L"), "utf8")) }, p108 = { R: JSON.parse(fs.readFileSync(p108Of("R"), "utf8")), L: JSON.parse(fs.readFileSync(p108Of("L"), "utf8")) };
        const same = ["R", "L"].every((sd) => run[sd].positions.length === p108[sd].positions.length && run[sd].positions.every((q, i) => q.f === p108[sd].positions[i].f && q.counted === p108[sd].positions[i].counted));
        const mc = {}, m8 = {};
        for (const sd of ["R", "L"]) {
            const th = run[sd].positions.map((q) => thOf112(q.population)), th8 = p108[sd].positions.map((q) => thOf112(q.population)), ct = run[sd].positions.map((q) => coupledFit93(q.rows).thetaStar);
            mc[sd] = P.quantile(th, 0.5); m8[sd] = P.quantile(th8, 0.5);
            console.log(`[takeLplc2Population] PART 112 (${sd === "R" ? "C), the right's placement with the left's median cell" : "D), the left's placement with the right's median cell"} (fractions ${run[sd].positions.map((q) => q.f).join(", ")}): theta* ${th.map(f2).join(", ")} (with its own median cell, Part 108: ${th8.map(f2).join(", ")}); median ${f2(mc[sd])} against ${f2(m8[sd])}; coupled (Ache's linear LC4) ${ct.map(f2).join(", ")}; counted ${run[sd].positions.map((q) => q.counted).join(", ")}`);
        }
        console.log(`[takeLplc2Population] THE LIKE-FOR-LIKE CHECK: the counted ${same ? "ARE Part 108's at every position" : "DIFFER from Part 108's"}`);
        if (!same) { console.log("[takeLplc2Population] READING: NOT LIKE FOR LIKE (no reading made)"); process.exit(0); }
        const e = P.crossedEffects112(m8.R, m8.L, mc.R, mc.L);
        console.log(`  theta(R, R) ${f2(m8.R)}, theta(L, L) ${f2(m8.L)}, theta(R, L) ${f2(mc.R)}, theta(L, R) ${f2(mc.L)}: the gap' ${f2(e.gap)}; the placement's effect ${f2(e.placement)}, the shape's ${f2(e.shape)}; the interaction ${f2(e.interaction)}`);
        console.log(`[takeLplc2Population] READING: ${P.readCrossed112(m8.R, m8.L, mc.R, mc.L)}`);
        process.exit(0);
    }
    const out = outOf(side);
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --crossed-medians${side === "L" ? " --side L" : ""}: would give every counted cell at the ${side === "L" ? "left's placement the right's" : "right's placement the left's"} median cell (mirrored), run it at the five positions and write ${rel(out)}; pass --write to run (once: Part 112 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), R = rightPerCellOf93(), Lg = JSON.parse(fs.readFileSync(LEFT91, "utf8")).geometry;
    const med = P.mirrorArms(side === "L" ? P.armsFromLayers(R.perLayer) : P.armsFromLayers(Lg.model.perLayer)), medCell = P.cellOptionsWith({ arms: med, field: R.field }), cellOf = () => medCell;
    const from = side === "L" ? JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationCalibratedLeftRun.json"), "utf8")).centre : cal.population.centre, to = side === "L" ? P.LEFT89.ache : { az: P.ACHE55.az, el: P.ACHE55.el, inside: true }, positions = [];
    for (const f of P.WHERE75.fractions) {
        const loom = P.slerpDir(from, to, f), placed = P.placeCellsCalibrated(cal, side === "L" ? { side: "L", centre: loom } : { centre: loom }), r = perCellCoupled93(placed, cellOf, `Part 112 (${side === "L" ? "D" : "C"}) f ${f}`);
        positions.push({ f, loom: { az: loom.az, el: loom.el }, counted: r.counted, scale: r.scale, population: noTraces93(r.population), rows: r.rows });
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 112 (II)", placement: side, medianCellOf: side === "L" ? "R" : "L", arms: med, field: R.field, positions }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--gf --per-cell --crossed-medians --read, once both placements are committed)`);
    process.exit(0);
}
if (cli.flags.has("--placements")) {   // PART 110 (registered first): the two sides' placements about the loom compared -- a reported check, no loom run
    if (!cli.flags.has("--calibrated") || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined || ["--pvlp011", "--gf", "--per-cell", "--median-cells", "--table-s1", "--swap-medians", "--lc4-sigmoid", "--pooled", "--grid", "--left-field", "--left-runner-up", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--lc4", "--fine", "--split-half", "--speed", "--unrounded"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --placements goes with --calibrated alone (both sides at once)"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationPlacementCheck.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --calibrated --placements --write and commit it first`); process.exit(2); }
        const f2 = (x) => x.toFixed(2), run = JSON.parse(fs.readFileSync(out, "utf8")), own = { R: JSON.parse(fs.readFileSync(RIGHT86, "utf8")), L: JSON.parse(fs.readFileSync(LEFT91, "utf8")) };
        const same = ["R", "L"].every((sd) => run.sides[sd].positions.length === own[sd].positions.length && run.sides[sd].positions.every((q, i) => q.f === own[sd].positions[i].f && q.counted === own[sd].positions[i].counted));
        const stats = {};
        for (const sd of ["R", "L"]) stats[sd] = run.sides[sd].positions.map((q) => {
            const c = q.cells.filter((x) => x.counted), near = q.cells.map((x) => ({ ...x, counted: x.counted && x.d <= P.PLACE110.edge }));
            return { f: q.f, counted: c.length, nn: P.quantile(P.nearestSpacing110(q.cells), 0.5), d: c.map((x) => x.d), deg: P.quantile(c.map((x) => x.degPerCol), 0.5), bands: P.bandsOf110(q.cells), within: near.filter((x) => x.counted).length, nnWithin: P.quantile(P.nearestSpacing110(near), 0.5), degWithin: P.quantile(near.filter((x) => x.counted).map((x) => x.degPerCol), 0.5) };
        });
        for (const sd of ["R", "L"]) for (const s of stats[sd]) console.log(`[takeLplc2Population] PART 110, ${sd === "R" ? "right" : "left"} f ${s.f}: counted ${s.counted}; nearest-neighbour spacing median ${f2(s.nn)}; distance from the loom median ${f2(P.quantile(s.d, 0.5))}; degrees a column median ${f2(s.deg)}; bands ${s.bands.map((b) => `${b.lo}-${b.hi} ${b.n} (${f2(b.per1000)}/1000)`).join(", ")}; within ${P.PLACE110.edge}: ${s.within}, spacing ${f2(s.nnWithin)}, degrees a column ${f2(s.degWithin)}`);
        const dens = [], loom = [], cols = [];
        for (let i = 0; i < stats.R.length; i++) {
            const r = stats.R[i], l = stats.L[i], lo = P.loomOf110(l.d, r.d);
            dens.push(P.ratioOf110(l.nn, r.nn)); loom.push(lo.word); cols.push(P.ratioOf110(l.deg, r.deg));
            console.log(`  f ${r.f}: spacing left/right ${f2(l.nn / r.nn)} ${dens[i]}; about the loom D ${f2(lo.D)}, median left ${f2(lo.mL)} right ${f2(lo.mR)} ${loom[i]}; degrees a column left/right ${f2(l.deg / r.deg)} ${cols[i]}`);
        }
        const pd = run.pairing.pairs.map((q) => q.deg);
        console.log(`[takeLplc2Population] THE MIRRORED PAIRING (reported): ${run.pairing.nRight} right with ${run.pairing.nLeft} left (mirrored); pair distance median ${f2(P.quantile(pd, 0.5))}, largest ${f2(Math.max(...pd))}; left over: ${run.pairing.leftover.map((c) => `${c.side} ${c.bodyId} at ${f2(c.fromAche)} from Ache's position`).join("; ")}`);
        console.log(`[takeLplc2Population] THE LIKE-FOR-LIKE CHECK: the counted ${same ? "ARE Parts 86 and 91's at every position" : "DIFFER from Parts 86 and 91's"}`);
        if (!same) { console.log("[takeLplc2Population] READING: NOT LIKE FOR LIKE (no reading made)"); process.exit(0); }
        console.log(`[takeLplc2Population] READING: ${P.readMost110(dens, P.WORDS110.density)}; ${P.readMost110(loom, P.WORDS110.loom)}; ${P.readMost110(cols, P.WORDS110.columns)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --calibrated --placements: would place both sides' cells at their five positions (no loom), pair them mirrored and write ${rel(out)}; pass --write to run (once: Part 110 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the check is run once`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), leftCentre = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationCalibratedLeftRun.json"), "utf8")).centre;
    const degOf = new Map(cal.cells.filter((c) => c.type === "LPLC2" && c.at === "lop").map((c) => [c.bodyId, c.degPerCol])), sides = {};
    for (const side of ["R", "L"]) {
        const from = side === "L" ? leftCentre : cal.population.centre, to = side === "L" ? P.LEFT89.ache : { az: P.ACHE55.az, el: P.ACHE55.el, inside: true }, positions = [];
        for (const f of P.WHERE75.fractions) {
            const loom = P.slerpDir(from, to, f), placed = P.placeCellsCalibrated(cal, side === "L" ? { side: "L", centre: loom } : { centre: loom });
            positions.push({ f, loom: { az: loom.az, el: loom.el }, counted: placed.cells.filter((c) => c.counted).length, cells: placed.cells.map((c) => ({ bodyId: c.bodyId, x: c.x, y: c.y, d: c.d, counted: c.counted, degPerCol: degOf.get(c.bodyId) })) });
        }
        sides[side] = { from: { az: from.az, el: from.el }, to: { az: to.az, el: to.el }, positions };
    }
    const pairing = P.pairMirrored110(cal), ache = { az: P.ACHE55.az, el: P.ACHE55.el };
    pairing.leftover = pairing.leftover.map((c) => ({ ...c, fromAche: P.angleBetween110(c, ache) }));
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 110", from: rel(CAL93), sides, pairing }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--calibrated --placements --read)`);
    process.exit(0);
}
if (cli.flags.has("--median-cells")) {   // PART 108 (registered first): the cells' variation removed -- every counted cell its side's median cell, each side's own placement and five positions
    const side = cli.values["--side"] === "L" ? "L" : "R";
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || (cli.values["--side"] !== undefined && cli.values["--side"] !== "L") || cli.values["--eyemap"] !== undefined || ["--table-s1", "--swap-medians", "--lc4-sigmoid", "--pooled", "--grid", "--left-field", "--left-runner-up", "--calibrated", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--lc4", "--fine", "--split-half", "--speed", "--unrounded"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --median-cells goes with --gf --per-cell [--side L] alone"); process.exit(2); }
    const outOf = (sd) => path.join(ENG, "brain", sd === "L" ? "lplc2PopulationMedianCellsLeft.json" : "lplc2PopulationMedianCellsRight.json"), whereIn = path.join(ENG, "brain", "lplc2PopulationWhereCheck.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const thOf108 = (pop) => P.fitPeaks(pop.map((p) => ({ rv: p.rv, tPeak: p.tPeak }))).thetaStar;
    if (cli.flags.has("--read")) {
        if (cli.values["--side"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --median-cells --read reads both sides at once (no --side)"); process.exit(2); }
        for (const sd of ["R", "L"]) if (!fs.existsSync(outOf(sd))) { console.error(`[takeLplc2Population] ${rel(outOf(sd))} does not exist -- run --gf --per-cell --median-cells${sd === "L" ? " --side L" : ""} --write and commit it first`); process.exit(2); }
        const f2 = (x) => x.toFixed(2), run = { R: JSON.parse(fs.readFileSync(outOf("R"), "utf8")), L: JSON.parse(fs.readFileSync(outOf("L"), "utf8")) }, own = { R: JSON.parse(fs.readFileSync(RIGHT86, "utf8")), L: JSON.parse(fs.readFileSync(LEFT91, "utf8")) }, where = JSON.parse(fs.readFileSync(whereIn, "utf8"));
        const sameR = run.R.positions.length === where.positions.length && run.R.positions.every((q, i) => q.f === where.positions[i].f && P.sameFrames(q.population, where.positions[i].arm));
        const sameL = run.L.positions.length === own.L.positions.length && run.L.positions.every((q, i) => q.f === own.L.positions[i].f && q.counted === own.L.positions[i].counted);
        const m = {}, mp = {};
        for (const sd of ["R", "L"]) {
            const th = run[sd].positions.map((q) => thOf108(q.population)), th0 = own[sd].positions.map((q) => thOf108(q.population)), ct = run[sd].positions.map((q) => coupledFit93(q.rows).thetaStar);
            mp[sd] = P.quantile(th, 0.5); m[sd] = P.quantile(th0, 0.5);
            console.log(`[takeLplc2Population] PART 108, the ${sd === "R" ? "right" : "left"} median cells (fractions ${run[sd].positions.map((q) => q.f).join(", ")}): the population's theta* ${th.map(f2).join(", ")} (its own per-cell: ${th0.map(f2).join(", ")}); median ${f2(mp[sd])} against its own ${f2(m[sd])}; coupled (Ache's linear LC4) ${ct.map(f2).join(", ")}; counted ${run[sd].positions.map((q) => q.counted).join(", ")}`);
        }
        console.log(`[takeLplc2Population] THE LIKE-FOR-LIKE CHECK: the right ${sameR ? "IS Part 80's per-arm populations, frame for frame" : "DIFFERS from Part 80's per-arm populations"}; the left's counted ${sameL ? "ARE Part 91's" : "DIFFER from Part 91's"}`);
        if (!(sameR && sameL)) { console.log("[takeLplc2Population] READING: NOT LIKE FOR LIKE (no reading made)"); process.exit(0); }
        console.log(`  the gap with each cell's own shape ${f2(m.R - m.L)}; with the median cells ${f2(mp.R - mp.L)}`);
        console.log(`[takeLplc2Population] READING: ${P.readMedianCells108(mp.R, mp.L, m.R, m.L)}`);
        process.exit(0);
    }
    const out = outOf(side);
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --median-cells${side === "L" ? " --side L" : ""}: would give every counted ${side === "L" ? "left" : "right"} cell its side's median shape, run it at its five positions and write ${rel(out)}; pass --write to run (once: Part 108 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), R = rightPerCellOf93(), Lg = JSON.parse(fs.readFileSync(LEFT91, "utf8")).geometry;
    const med = side === "L" ? P.armsFromLayers(Lg.model.perLayer) : P.armsFromLayers(R.perLayer), medCell = P.cellOptionsWith({ arms: med, field: R.field }), cellOf = () => medCell;
    const from = side === "L" ? JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationCalibratedLeftRun.json"), "utf8")).centre : cal.population.centre, to = side === "L" ? P.LEFT89.ache : { az: P.ACHE55.az, el: P.ACHE55.el, inside: true }, positions = [];
    for (const f of P.WHERE75.fractions) {
        const loom = P.slerpDir(from, to, f), placed = P.placeCellsCalibrated(cal, side === "L" ? { side: "L", centre: loom } : { centre: loom }), r = perCellCoupled93(placed, cellOf, `Part 108 ${side} f ${f}`);
        positions.push({ f, loom: { az: loom.az, el: loom.el }, counted: r.counted, scale: r.scale, population: noTraces93(r.population), rows: r.rows });
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 108", side, arms: med, field: R.field, positions }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--gf --per-cell --median-cells --read, once both sides are committed)`);
    process.exit(0);
}
if (cli.flags.has("--table-s1")) {   // PART 104 (registered first): von Reyn's Table S1 -- (a) the unit of its LC4 constants against the figure; (b) its LC4 delay, the figure's shape; (c) as published, only if (a) reconciles
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined || ["--lc4-sigmoid", "--swap-medians", "--pooled", "--grid", "--left-field", "--left-runner-up", "--calibrated", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--lc4", "--fine", "--split-half", "--speed", "--unrounded"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --table-s1 goes with --gf --per-cell alone"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationGfTableS1.json"), tabIn = path.join(ENG, "brain", "vonReyn2017TableS1.json"), figIn = path.join(ENG, "brain", "vonReyn2017Fig7F.json"), p97In = path.join(ENG, "brain", "lplc2PopulationGfSigmoidLc4.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const RECONCILES104 = "A STATED UNIT RECONCILES THE TABLE WITH THE FIGURE";
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --gf --per-cell --table-s1 --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), fly = JSON.parse(fs.readFileSync(FLY93, "utf8")), eRead = fly.eRead / 1000, p97 = JSON.parse(fs.readFileSync(p97In, "utf8")), ms = (x) => (x * 1000).toFixed(1);
        const unitReading = P.readUnit104(run.unit.bestRmsMV);
        if ((unitReading === RECONCILES104) !== (run.published !== null)) { console.error("[takeLplc2Population] the file's (c) does not follow its (a)"); process.exit(1); }
        console.log(`[takeLplc2Population] PART 104 (a): Table S1's C11 to C14 against the figure's ${run.unitPoints} drawn points, RMS in mV by unit: ${run.unit.units.map((u) => `${u.name} ${u.rmsMV.toFixed(3)}`).join("; ")}`);
        console.log(`  the best: ${run.unit.best} (${run.unit.bestRmsMV.toFixed(3)} mV); the free scale (reported, NOT used): ${run.unit.free.degPerSPerUnit.toFixed(1)} degrees/s per unit, RMS ${run.unit.free.rmsMV.toFixed(3)} mV`);
        console.log(`[takeLplc2Population] READING (a, the unit): ${unitReading}`);
        const arm = (a, name, base) => {
            const same = P.sameFrames(a.population, p97.population), rows = flyRows93(a.rows, fly);
            console.log(`[takeLplc2Population] PART 104 ${name}: the delay ${ms(run.delta2)} ms; C13 ${a.fit.C13.toFixed(1)}, C14 ${a.fit.C14.toExponential(4)} (Part 96's form); s_v ${a.sv.toFixed(5)}; the population ${same ? "IS Part 97's, frame for frame" : "DIFFERS from Part 97's"}`);
            for (const r of rows) { const o = base.find((q) => q.rv === r.rv); console.log(`  r/v ${(r.rv * 1000).toFixed(0).padStart(2)} ms: coupled ${ms(r.tGF)} (Part 97 ${ms(o.peak.t)}); Ache's model ${ms(r.tAche)}; THE FLY ${ms(r.tFly)}; the margin ${ms(P.flyMargin(r.tFly, eRead))}`); }
            const ar = a.acheSigmoid.map((x) => { const f = fly.points.find((q) => Math.abs(q.rv - x.rv) < 1e-12); return { rv: x.rv, tGF: x.peak.t, tAche: x.peak.t, tFly: f.tPeakMs / 1000 }; });
            console.log(`  mean |error|: the coupled GF ${ms(meanErr93(rows, "tGF"))} ms (Part 97 ${ms(meanErr93(flyRows93(base, fly), "tGF"))}), Ache's model ${ms(meanErr93(rows, "tAche"))} ms; Ache's own model with this LC4 term: peaks ${ar.map((x) => ms(x.tGF)).join(", ")} ms, mean |error| ${ms(meanErr93(ar, "tGF"))}, against the fly ${P.readFly57(ar, eRead)}`);
            console.log(`[takeLplc2Population] READING ${name} (the fastest loom): ${P.readFastest77(rows, eRead)}`);
            console.log(`[takeLplc2Population] READING ${name} (against the fly): ${P.readFly57(rows, eRead)}`);
            console.log(`[takeLplc2Population] READING ${name} (against Ache's model, Part 44's): ${P.readGf(rows.map((r) => ({ tPop: r.tGF, tAche: r.tAche })))}`);
            console.log(`[takeLplc2Population] READING ${name} (closer): ${P.readCloser57(rows)}`);
        };
        arm(run.delayed, "(b) THE PUBLISHED DELAY", p97.rows);
        if (run.published) arm(run.published, "(c) AS PUBLISHED", p97.rows); else console.log(`[takeLplc2Population] PART 104 (c): NOT RUN -- ${run.notRun}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --table-s1: would check Table S1's LC4 constants (${rel(tabIn)}) against the figure's drawn points (${rel(figIn)}) in eight stated units, couple Part 96's term with von Reyn's delta2 to the right per-cell population at Ache's position, the table's own constants too if a unit reconciles, and write ${rel(out)}; pass --write to run (once: Part 104 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const tab = JSON.parse(fs.readFileSync(tabIn, "utf8")), fig = JSON.parse(fs.readFileSync(figIn, "utf8")), d2 = tab.delaysMs.delta2 / 1000;
    const unit = P.unitCheck104(tab.constants, fig.check), reconciled = P.readUnit104(unit.bestRmsMV) === RECONCILES104;
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), R = rightPerCellOf93(), placed = P.placeCellsCalibrated(cal, { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } });
    const lc4Of = (fitX, sv) => (stim) => P.sigmoidLc4Delayed104(stim, fitX, sv, d2);
    const acheWith = (pop, scale, lc4For) => pop.map((p) => { const stim = GF.loomStimulus(p.rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), g = P.gfWithPopulation(p.rv, p.trace, scale, { lplc2Of: (t) => GF.components(stim, t).lplc2, lc4Of: lc4For(stim) }); return { rv: p.rv, peak: g.peak }; });
    const svB = P.sigmoidScale96(fig.fit), r = perCellCoupled93(placed, R.cellOf, "Part 104 (b)", lc4Of(fig.fit, svB));
    const delayed = { fit: fig.fit, sv: svB, counted: r.counted, scale: r.scale, population: noTraces93(r.population), rows: r.rows, acheSigmoid: acheWith(r.population, r.scale, lc4Of(fig.fit, svB)) };
    let published = null;
    if (reconciled) {
        const fitC = P.tableAsFit104(tab.constants, unit.bestPerDegS), svC = P.sigmoidScale96(fitC), lc4C = lc4Of(fitC, svC);
        const rowsC = r.population.map((p) => { const stim = GF.loomStimulus(p.rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), g = P.gfWithPopulation(p.rv, p.trace, r.scale, { delay: P.DELAY59, lc4Of: lc4C(stim) }); return { rv: p.rv, peak: g.peak, achePeak: g.achePeak }; });
        published = { fit: fitC, unit: unit.best, sv: svC, counted: r.counted, scale: r.scale, population: noTraces93(r.population), rows: rowsC, acheSigmoid: acheWith(r.population, r.scale, lc4C) };
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 104", from: [rel(tabIn), rel(figIn), rel(CAL93)], delta2: d2, unitPoints: fig.check.length, unit, delayed, published, notRun: reconciled ? null : "(a) read NO STATED UNIT DOES" }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--gf --per-cell --table-s1 --read)`);
    process.exit(0);
}
if (cli.flags.has("--grid") && cli.flags.has("--lc4-sigmoid")) {   // PART 102 (registered first): Part 95's grids with Part 96's LC4 sigmoid, the traces kept
    const side = cli.values["--side"] === "L" ? "L" : "R";
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || (cli.values["--side"] !== undefined && cli.values["--side"] !== "L") || cli.values["--eyemap"] !== undefined || ["--pooled", "--left-field", "--left-runner-up", "--swap-medians", "--calibrated", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--lc4", "--fine", "--split-half", "--speed", "--unrounded"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --grid --lc4-sigmoid goes with --gf --per-cell [--side L] alone"); process.exit(2); }
    const outOf = (sd) => path.join(ENG, "brain", sd === "L" ? "lplc2PopulationGfGridSigmoidLeft.json" : "lplc2PopulationGfGridSigmoidRight.json"), p95Of = (sd) => path.join(ENG, "brain", sd === "L" ? "lplc2PopulationGfGridLeft.json" : "lplc2PopulationGfGridRight.json"), figIn = path.join(ENG, "brain", "vonReyn2017Fig7F.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (cli.values["--side"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --grid --lc4-sigmoid --read reads both sides at once (no --side)"); process.exit(2); }
        for (const sd of ["R", "L"]) if (!fs.existsSync(outOf(sd))) { console.error(`[takeLplc2Population] ${rel(outOf(sd))} does not exist -- run --gf --per-cell --grid --lc4-sigmoid${sd === "L" ? " --side L" : ""} --write and commit it first`); process.exit(2); }
        const fly = JSON.parse(fs.readFileSync(FLY93, "utf8")), eRead = fly.eRead / 1000, meds = {}, f1 = (x) => x.toFixed(1);
        for (const sd of ["R", "L"]) {
            const run = JSON.parse(fs.readFileSync(outOf(sd), "utf8")), p95 = JSON.parse(fs.readFileSync(p95Of(sd), "utf8")), same = run.positions.every((q, i) => P.sameFrames(noTraces93(q.population), p95.positions[i].population));
            const th = run.positions.map((q) => coupledFit93(q.rows).thetaStar), er = run.positions.map((q) => meanErr93(flyRows93(q.rows, fly), "tGF") * 1000), asFly = run.positions.filter((q) => P.readFly57(flyRows93(q.rows, fly), eRead) === "AS THE FLY").length, fast = run.positions.filter((q) => P.readFastest77(flyRows93(q.rows, fly), eRead) === "THE FASTEST LOOM COMES WITHIN ITS MARGIN").length;
            meds[sd] = P.quantile(th, 0.5);
            console.log(`[takeLplc2Population] PART 102, the ${sd === "R" ? "right" : "left"}: the populations ${same ? "ARE Part 95's, frame for frame" : "DIFFER from Part 95's"}; coupled theta* 10th ${f1(P.quantile(th, 0.1))}, median ${f1(meds[sd])}, 90th ${f1(P.quantile(th, 0.9))}; mean |error| 10th ${f1(P.quantile(er, 0.1))}, median ${f1(P.quantile(er, 0.5))}, 90th ${f1(P.quantile(er, 0.9))} ms; AS THE FLY at ${asFly} of 25; the fastest loom within its margin at ${fast} of 25`);
            console.log(`[takeLplc2Population] READING (${sd === "R" ? "the right" : "the left"}, the fly's size): ${P.readGridSize95(meds[sd])}`);
            console.log(`[takeLplc2Population] READING (${sd === "R" ? "the right" : "the left"}, closer): ${P.readGridCloser95(P.quantile(er, 0.5))}`);
            console.log(`[takeLplc2Population] READING (${sd === "R" ? "the right" : "the left"}, as the fly): ${P.readAsFlyMost102(asFly)}`);
        }
        console.log(`[takeLplc2Population] READING (the sides): ${P.readSidesAgree95(meds.R, meds.L)}`);
        process.exit(0);
    }
    const out = outOf(side);
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --grid --lc4-sigmoid${side === "L" ? " --side L" : ""}: would run Part 95's ${side === "L" ? "left" : "right"} grid again with Part 96's LC4 sigmoid (${rel(figIn)}), keep the traces, and write ${rel(out)}; pass --write to run (once: Part 102 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const fig = JSON.parse(fs.readFileSync(figIn, "utf8")).fit, sv = P.sigmoidScale96(fig), lc4For = (stim) => P.sigmoidLc4Of96(stim, fig, sv);
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), R = rightPerCellOf93(), cellOf = side === "L" ? leftPerCellOf93(R.field).cellOf : R.cellOf, positions = [];
    for (const loom of P.gridPositions95(side)) {
        const placed = P.placeCellsCalibrated(cal, side === "L" ? { side: "L", centre: loom } : { centre: loom }), r = perCellCoupled93(placed, cellOf, `Part 102 ${side} ${loom.az}, ${loom.el}`, lc4For);
        positions.push({ loom: { az: loom.az, el: loom.el }, counted: r.counted, scale: r.scale, population: r.population, rows: r.rows });
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 102", side, fit: fig, sv, grid: P.GRID95, field: R.field, delay: P.DELAY59, positions }) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--gf --per-cell --grid --lc4-sigmoid --read, once both sides are committed)`);
    process.exit(0);
}
if (cli.flags.has("--swap-medians")) {   // PART 103 (registered first): each side's cells with the other side's median shapes, their own deviations kept
    const side = cli.values["--side"] === "L" ? "L" : "R";
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || (cli.values["--side"] !== undefined && cli.values["--side"] !== "L") || cli.values["--eyemap"] !== undefined || ["--pooled", "--grid", "--lc4-sigmoid", "--left-field", "--left-runner-up", "--calibrated", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--lc4", "--fine", "--split-half", "--speed", "--unrounded"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --swap-medians goes with --gf --per-cell [--side L] alone"); process.exit(2); }
    const outOf = (sd) => path.join(ENG, "brain", sd === "L" ? "lplc2PopulationSwapLeft.json" : "lplc2PopulationSwapRight.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const fitOf = (peaks) => P.fitPeaks(peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak })));
    if (cli.flags.has("--read")) {
        if (cli.values["--side"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --swap-medians --read reads both sides at once (no --side)"); process.exit(2); }
        for (const sd of ["R", "L"]) if (!fs.existsSync(outOf(sd))) { console.error(`[takeLplc2Population] ${rel(outOf(sd))} does not exist -- run --gf --per-cell --swap-medians${sd === "L" ? " --side L" : ""} --write and commit it first`); process.exit(2); }
        const f1 = (x) => x.toFixed(2), own = { R: JSON.parse(fs.readFileSync(RIGHT86, "utf8")), L: JSON.parse(fs.readFileSync(LEFT91, "utf8")) }, m = {}, ms = {};
        for (const sd of ["R", "L"]) {
            const run = JSON.parse(fs.readFileSync(outOf(sd), "utf8")), th = run.positions.map((q) => fitOf(q.population).thetaStar), th0 = own[sd].positions.map((q) => fitOf(q.population).thetaStar), ct = run.positions.map((q) => coupledFit93(q.rows).thetaStar);
            m[sd] = P.quantile(th0, 0.5); ms[sd] = P.quantile(th, 0.5);
            console.log(`[takeLplc2Population] PART 103, the ${sd === "R" ? "right cells with the left's medians" : "left cells with the right's medians"}: the population's theta* ${th.map(f1).join(", ")} (its own: ${th0.map(f1).join(", ")}); median ${f1(ms[sd])} against its own ${f1(m[sd])}; coupled (Ache's linear LC4) ${ct.map(f1).join(", ")}; ${run.zeroed} values taken to 0`);
        }
        console.log(`  the gap ${f1(m.R - m.L)}; the right moved ${f1(m.R - ms.R)} down, the left ${f1(ms.L - m.L)} up`);
        console.log(`[takeLplc2Population] READING: ${P.readSwap103(ms.R, ms.L, m.R, m.L)}`);
        process.exit(0);
    }
    const out = outOf(side);
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --swap-medians${side === "L" ? " --side L" : ""}: would give each ${side === "L" ? "left" : "right"} cell the ${side === "L" ? "right" : "left"} side's median shape (mirrored), its own deviations kept, run it at its five positions and write ${rel(out)}; pass --write to run (once: Part 103 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), R = rightPerCellOf93(), Lg = JSON.parse(fs.readFileSync(LEFT91, "utf8")).geometry, medR = P.armsFromLayers(R.perLayer), medL = P.armsFromLayers(Lg.model.perLayer);
    const ownGeo = side === "L" ? new Map(Lg.perCell.map((c) => [c.bodyId, c])) : R.byId, ownPerLayer = side === "L" ? Lg.model.perLayer : R.perLayer, ownMed = side === "L" ? medL : medR, otherMed = side === "L" ? P.mirrorArms(medR) : P.mirrorArms(medL);
    const built = new Map(); let zeroed = 0;
    const cellOf = (c) => { if (!built.has(c.bodyId)) { const g = ownGeo.get(c.bodyId); if (!g) throw new Error(`no geometry for counted cell ${c.bodyId}`); const sw = P.swapArms103(P.perCellArms(g, ownPerLayer, "rule").arms, ownMed, otherMed); zeroed += sw.zeroed; built.set(c.bodyId, P.cellOptionsWith({ arms: sw.arms, field: R.field })); } return built.get(c.bodyId); };
    const from = side === "L" ? JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationCalibratedLeftRun.json"), "utf8")).centre : cal.population.centre, to = side === "L" ? P.LEFT89.ache : { az: P.ACHE55.az, el: P.ACHE55.el, inside: true }, positions = [];
    for (const f of P.WHERE75.fractions) {
        const loom = P.slerpDir(from, to, f), placed = P.placeCellsCalibrated(cal, side === "L" ? { side: "L", centre: loom } : { centre: loom }), r = perCellCoupled93(placed, cellOf, `Part 103 ${side} f ${f}`);
        positions.push({ f, loom: { az: loom.az, el: loom.el }, counted: r.counted, scale: r.scale, population: noTraces93(r.population), rows: r.rows });
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 103", side, medians: { own: ownMed, other: otherMed }, zeroed, field: R.field, positions }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--gf --per-cell --swap-medians --read, once both sides are committed)`);
    process.exit(0);
}
if (cli.flags.has("--left-field") || cli.flags.has("--left-runner-up")) {   // PART 93 (registered first): why the left differs -- (a) its own LPi field, (b) the runner-up left fit
    const which = cli.flags.has("--left-field") ? "field" : "runnerUp";
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell") && cli.values["--side"] === "L") || (cli.flags.has("--left-field") && cli.flags.has("--left-runner-up")) || ["--lc4-sigmoid", "--pooled", "--grid", ..."--calibrated", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--lc4", "--fine", "--split-half", "--speed", "--unrounded"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --left-field or --left-runner-up goes with --gf --per-cell --side L alone (and --eyemap to write)"); process.exit(2); }
    const out = path.join(ENG, "brain", which === "field" ? "lplc2PopulationGfLeftField.json" : "lplc2PopulationGfLeftRunnerUp.json"), part = which === "field" ? "Part 93 (a)" : "Part 93 (b)";
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const fitOf = (peaks) => P.fitPeaks(peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak })));
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run it with --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), fly = JSON.parse(fs.readFileSync(FLY93, "utf8")), eRead = fly.eRead / 1000, l91 = JSON.parse(fs.readFileSync(LEFT91, "utf8")), ms = (x) => (x * 1000).toFixed(1), f1 = (x) => (x === null ? "none" : x.toFixed(1));
        const ref = coupledFit93(l91.positions.find((q) => q.f === 1).rows).thetaStar, cps = [];
        console.log(`[takeLplc2Population] ${part.toUpperCase()}: ${which === "field" ? `the left's own radially opposing field, median ${f1(run.field)} degrees (${run.fields.withField} of ${run.fields.cells} cells with one; the right's 46.9)` : `the runner-up fit ${run.fit.g} + (${run.fit.t}); the left centre azimuth ${run.centre.az.toFixed(2)}, elevation ${run.centre.el.toFixed(2)} (Part 52's -62.34, 8.18); the arms ${["+x", "-x", "+y", "-y"].map((a) => `${a} layer ${run.arms[a].layer}`).join(", ")}`}`);
        for (const q of run.positions) { const cf = coupledFit93(q.rows); cps.push(cf); console.log(`  fraction ${q.f} (azimuth ${q.loom.az.toFixed(2)}, elevation ${q.loom.el.toFixed(2)}; ${q.counted} counted): the population's theta* ${f1(fitOf(q.population).thetaStar)}; the coupled peaks ${q.rows.map((r) => ms(r.peak.t)).join(", ")} ms, theta* ${f1(cf.thetaStar)}`); }
        const at = run.positions.find((q) => q.f === 1), rows = flyRows93(at.rows, fly);
        printRows93(rows, eRead, ms);
        console.log(`  mean |error|: ${ms(meanErr93(rows, "tGF"))} ms (Ache's model ${ms(meanErr93(rows, "tAche"))}; Part 91 13.0); the coupled theta* at Ache's mirrored ${f1(cps[run.positions.indexOf(at)].thetaStar)} against Part 91's ${f1(ref)}`);
        const closer = P.readCloser57(rows), size = P.readFlySize85(cps[run.positions.indexOf(at)]);
        console.log(`[takeLplc2Population] READING (against the fly): ${P.readFly57(rows, eRead)}`);
        console.log(`[takeLplc2Population] READING (against Ache's model, Part 44's): ${P.readGf(rows.map((r) => ({ tPop: r.tGF, tAche: r.tAche })))}`);
        console.log(`[takeLplc2Population] READING (closer): ${closer}`);
        console.log(`[takeLplc2Population] READING (the fly's size): ${size}`);
        console.log(`[takeLplc2Population] READING (across positions): ${P.readAcross85(cps)}`);
        console.log(`[takeLplc2Population] READING (${which === "field" ? "the left's own field" : "the calibration"}): ${P.readMoves93(cps[run.positions.indexOf(at)], ref, which === "field" ? "THE LEFT'S OWN FIELD MOVES IT" : "THE CALIBRATION MOVES THE LEFT")}`);
        console.log(`[takeLplc2Population] READING (the replication): ${P.readLeft89(closer, size)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --side L --${which === "field" ? "left-field" : "left-runner-up"}: would ${which === "field" ? "measure the left's own radially opposing LPi field (vendor/male-cns/lplc2-lpi-inputs-left.json) and run Part 89's left population with it" : "recompute the left cells, centre and sites under Part 48's runner-up fit and run the left per-cell population"} at five positions to azimuth ${P.LEFT89.ache.az}, elevation ${P.LEFT89.ache.el}, coupled, and write ${rel(out)}; pass --write to run (once: Part 93 is registered)`); process.exit(0); }
    const em = cli.values["--eyemap"];
    if (!em) { console.error("[takeLplc2Population] REFUSED: --left-field and --left-runner-up need --eyemap <json> to write (outside this repository)"); process.exit(2); }
    const emReal = fs.realpathSync(path.resolve(em)), root = fs.realpathSync(path.resolve(ENG, ".."));
    if (insideRoot(emReal, root)) { console.error(`[takeLplc2Population] REFUSED: --eyemap ${em} is inside this repository; Zhao's values are kept outside it (Part 46) (Part 93)`); process.exit(2); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const C = await import("../../brain/flyLatticeCalibration.mjs"), eyemap = JSON.parse(fs.readFileSync(emReal, "utf8"));
    if (eyemap.commit !== C.CAL.eyemapCommit) { console.error(`[takeLplc2Population] REFUSED: the map is from commit ${eyemap.commit}, Part 46 names ${C.CAL.eyemapCommit}`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), lm = JSON.parse(fs.readFileSync(path.join(ENG, "vendor", "male-cns", "eye-lattice-landmarks.json"), "utf8")), map = C.makeMap(eyemap.columns), DATA93 = JSON.parse(fs.readFileSync(path.join(ENG, "vendor", "male-cns", "giant-fiber-visual-retinotopy.json"), "utf8"));
    const A = C.alignSide48(lm.mi1Columns.L, lm.draColumns.L, map), rec = cal.sides.L.fit;
    if (!A.fit || A.fit.g !== rec.g || A.fit.t[0] !== rec.t[0] || A.fit.t[1] !== rec.t[1]) { console.error(`[takeLplc2Population] REFUSED: the recomputed left fit (Part 93) is not Part 48's recorded ${rec.g} + (${rec.t})`); process.exit(2); }
    const mine = P.leftCellsUnder(C, map, A, DATA93), committed = cal.cells.filter((c) => c.type === "LPLC2" && c.side === "L" && c.at === "lop");
    if (mine.length !== committed.length || mine.some((c, i) => c.bodyId !== committed[i].bodyId || c.az !== committed[i].az || c.el !== committed[i].el || c.inside !== committed[i].inside)) { console.error("[takeLplc2Population] REFUSED: the left cells recomputed under Part 48's fit are not its run's, angle for angle"); process.exit(2); }
    const dirUnder = (side) => { const memo = new Map(); return (x, y) => { const k = x + "," + y; if (!memo.has(k)) { const d = C.directionAt(map, C.mapPoint(side.T, C.conv(side, [x, y]))); memo.set(k, { dir: P.mirrorDir(d.dir), inside: d.inside }); } return memo.get(k); }; };
    const sub = JSON.parse(fs.readFileSync(path.join(ENG, "vendor", "male-cns", "lplc2-lop-subfields-left.json"), "utf8")), from91 = JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationCalibratedLeftRun.json"), "utf8")).centre;
    let field, fields = null, calUse = cal, centre = from91, geoCells, model, extra = {};
    if (which === "field") {
        const lpi = JSON.parse(fs.readFileSync(path.join(ENG, "vendor", "male-cns", "lplc2-lpi-inputs-left.json"), "utf8")), lpiById = {}, partnersOf = {}, dirOf = dirUnder(A);
        for (const c of lpi.lpi) lpiById[c.bodyId] = c;
        for (const [l, j, t, w] of lpi.partners) (partnersOf[l] = partnersOf[l] || []).push({ lpi: j, type: t, w });
        const per = sub.cells.map((c) => ({ bodyId: c.bodyId, field: P.territoryField(c.counts, partnersOf[c.bodyId] || [], lpiById, dirOf, P.TERR67.opposing) })), m = P.modelTerritory(per.map((c) => c.field));
        field = m.field; fields = { cells: per.length, withField: per.filter((c) => c.field).length, model: m };
        const lg = JSON.parse(fs.readFileSync(LEFT91, "utf8")).geometry; geoCells = lg.perCell; model = lg.model;
    } else {
        if (!A.runnerUp) { console.error("[takeLplc2Population] REFUSED: Part 48's left fit has no runner-up"); process.exit(2); }
        const SR = { asGiven: true, T: { g: C.SYMMETRIES[A.runnerUp.gi], t: A.runnerUp.t } }, L2 = DATA93.cells.filter((c) => c.type === "LPLC2" && c.side === "L" && c.lop), cx = L2.reduce((a, c) => a + c.lop.x, 0) / L2.length, cy = L2.reduce((a, c) => a + c.lop.y, 0) / L2.length;
        centre = C.cellAngles(map, SR, [cx, cy], true);
        if (!centre.inside || !(centre.az < 0)) { console.error(`[takeLplc2Population] REFUSED: the runner-up's left centre is outside the map or not on the left (${centre.az})`); process.exit(2); }
        calUse = { ...cal, cells: P.leftCellsUnder(C, map, SR, DATA93) };
        const dirOf = dirUnder(SR); geoCells = sub.cells.map((c) => ({ bodyId: c.bodyId, ...P.subfieldGeometry(c.counts, dirOf) })); model = P.modelGeometry(geoCells);
        field = P.builtCellValues(JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), "utf8")), JSON.parse(fs.readFileSync(path.join(ENG, "brain", "lplc2PopulationTerritoryRun.json"), "utf8"))).field;
        extra = { fit: { g: A.runnerUp.g, t: A.runnerUp.t }, centre: { az: centre.az, el: centre.el }, arms: P.armsFromLayers(model.perLayer), geometry: { model, perCell: geoCells } };
    }
    const byId = new Map(geoCells.map((c) => [c.bodyId, c])), built = new Map(), cellOf = (c) => { if (!built.has(c.bodyId)) { const g = byId.get(c.bodyId); if (!g) throw new Error(`no geometry for counted left cell ${c.bodyId}`); built.set(c.bodyId, P.cellOptionsWith({ arms: P.perCellArms(g, model.perLayer, "rule").arms, field })); } return built.get(c.bodyId); };
    const positions = [];
    for (const f of P.WHERE75.fractions) {
        const loom = P.slerpDir(centre, P.LEFT89.ache, f), placed = P.placeCellsCalibrated(calUse, { side: "L", centre: loom }), r = perCellCoupled93(placed, cellOf, `${part} f ${f}`);
        positions.push({ f, loom: { az: loom.az, el: loom.el }, counted: r.counted, scale: r.scale, population: noTraces93(r.population), rows: r.rows });
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: `brain/FLY_RETINOTOPY_RF_WIP.md ${part}`, field, fields, ...extra, delay: P.DELAY59, positions }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it`);
    process.exit(0);
}
if (cli.flags.has("--lc4-sigmoid")) {   // PART 96 (registered first): von Reyn 2017's saturating LC4 term beside the right per-cell population at Ache's position
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined || ["--pooled", "--grid", "--left-field", "--left-runner-up", ..."--calibrated", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--lc4", "--fine", "--split-half", "--speed", "--unrounded"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --lc4-sigmoid goes with --gf --per-cell alone"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationGfSigmoidLc4.json"), figIn = path.join(ENG, "brain", "vonReyn2017Fig7F.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --gf --per-cell --lc4-sigmoid --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), fly = JSON.parse(fs.readFileSync(FLY93, "utf8")), eRead = fly.eRead / 1000, r86 = JSON.parse(fs.readFileSync(RIGHT86, "utf8")), ms = (x) => (x * 1000).toFixed(1);
        const same = P.sameFrames(run.population, r86.positions.find((q) => q.f === 1).population), rows = flyRows93(run.rows, fly), old = r86.positions.find((q) => q.f === 1).rows;
        console.log(`[takeLplc2Population] PART 96: the sigmoid C11 ${run.fit.C11.toFixed(4)}, C12 ${run.fit.C12.toFixed(4)}, C13 ${run.fit.C13.toFixed(1)}, C14 ${run.fit.C14.toExponential(4)}; s_v ${run.sv.toFixed(5)}; the population ${same ? "IS Part 85's at Ache's position, frame for frame" : "DIFFERS from Part 85's"}`);
        for (const r of rows) { const o = old.find((q) => q.rv === r.rv); console.log(`  r/v ${(r.rv * 1000).toFixed(0).padStart(2)} ms: coupled ${ms(r.tGF)} (Part 86 ${ms(o.peak.t)}); Ache's model ${ms(r.tAche)}; THE FLY ${ms(r.tFly)}; the margin ${ms(P.flyMargin(r.tFly, eRead))}`); }
        const ar = run.acheSigmoid.map((x) => { const f = fly.points.find((q) => Math.abs(q.rv - x.rv) < 1e-12); return { rv: x.rv, tGF: x.peak.t, tAche: x.peak.t, tFly: f.tPeakMs / 1000 }; });
        console.log(`  mean |error|: the coupled GF ${ms(meanErr93(rows, "tGF"))} ms (Part 86 6.5), Ache's model ${ms(meanErr93(rows, "tAche"))} ms; Ache's own model with this LC4 term: peaks ${ar.map((x) => ms(x.tGF)).join(", ")} ms, mean |error| ${ms(meanErr93(ar, "tGF"))}, against the fly ${P.readFly57(ar, eRead)}`);
        console.log(`[takeLplc2Population] READING (the fastest loom): ${P.readFastest77(rows, eRead)}`);
        console.log(`[takeLplc2Population] READING (against the fly): ${P.readFly57(rows, eRead)}`);
        console.log(`[takeLplc2Population] READING (against Ache's model, Part 44's): ${P.readGf(rows.map((r) => ({ tPop: r.tGF, tAche: r.tAche })))}`);
        console.log(`[takeLplc2Population] READING (closer): ${P.readCloser57(rows)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --lc4-sigmoid: would put von Reyn 2017's LC4 sigmoid (${rel(figIn)}), scaled to Ache's term at r/v 40, in place of Ache's LC4 term beside the right per-cell population at azimuth ${P.ACHE55.az}, elevation ${P.ACHE55.el}, and write ${rel(out)}; pass --write to run (once: Part 96 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const fig = JSON.parse(fs.readFileSync(figIn, "utf8")).fit, sv = P.sigmoidScale96(fig), cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), R = rightPerCellOf93(), placed = P.placeCellsCalibrated(cal, { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } });
    const lc4For = (stim) => P.sigmoidLc4Of96(stim, fig, sv), r = perCellCoupled93(placed, R.cellOf, "Part 96", lc4For);
    const acheSigmoid = r.population.map((p) => { const stim = GF.loomStimulus(p.rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), g = P.gfWithPopulation(p.rv, p.trace, r.scale, { lplc2Of: (t) => GF.components(stim, t).lplc2, lc4Of: lc4For(stim) }); return { rv: p.rv, peak: g.peak }; });
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 96", from: [rel(figIn), rel(CAL93)], fit: fig, sv, delay: P.DELAY59, counted: r.counted, scale: r.scale, population: noTraces93(r.population), rows: r.rows, acheSigmoid }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--gf --per-cell --lc4-sigmoid --read)`);
    process.exit(0);
}
if (cli.flags.has("--pooled")) {   // PART 94 (registered first): both sides' cells pooled by mirror symmetry, at Part 75's positions
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined || ["--lc4-sigmoid", "--grid", "--left-field", "--left-runner-up", ..."--calibrated", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--lc4", "--fine", "--split-half", "--speed", "--unrounded"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --pooled goes with --gf --per-cell alone"); process.exit(2); }
    const out = path.join(ENG, "brain", "lplc2PopulationGfPooled.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const fitOf = (peaks) => P.fitPeaks(peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak })));
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --gf --per-cell --pooled --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(out, "utf8")), fly = JSON.parse(fs.readFileSync(FLY93, "utf8")), eRead = fly.eRead / 1000, r86 = JSON.parse(fs.readFileSync(RIGHT86, "utf8")), l91 = JSON.parse(fs.readFileSync(LEFT91, "utf8")), ms = (x) => (x * 1000).toFixed(1), f1 = (x) => (x === null ? "none" : x.toFixed(1)), cps = [];
        for (const q of run.positions) { const cf = coupledFit93(q.rows); cps.push(cf); console.log(`[takeLplc2Population] PART 94, fraction ${q.f} (azimuth ${q.loom.az.toFixed(2)}, elevation ${q.loom.el.toFixed(2)}; ${q.counted} counted, ${q.countedLeft} of them left): the population's theta* ${f1(fitOf(q.population).thetaStar)}; coupled ${q.rows.map((r) => ms(r.peak.t)).join(", ")} ms, theta* ${f1(cf.thetaStar)} (the right's ${f1(coupledFit93(r86.positions.find((x) => x.f === q.f).rows).thetaStar)}, the left's ${f1(coupledFit93(l91.positions.find((x) => x.f === q.f).rows).thetaStar)})`); }
        const at = run.positions.find((q) => q.f === 1), rows = flyRows93(at.rows, fly);
        printRows93(rows, eRead, ms);
        console.log(`  mean |error|: ${ms(meanErr93(rows, "tGF"))} ms (Ache's model ${ms(meanErr93(rows, "tAche"))}; the right 6.5, the left 13.0)`);
        console.log(`[takeLplc2Population] READING (against the fly): ${P.readFly57(rows, eRead)}`);
        console.log(`[takeLplc2Population] READING (against Ache's model, Part 44's): ${P.readGf(rows.map((r) => ({ tPop: r.tGF, tAche: r.tAche })))}`);
        console.log(`[takeLplc2Population] READING (closer): ${P.readCloser57(rows)}`);
        console.log(`[takeLplc2Population] READING (the fly's size): ${P.readFlySize85(cps[run.positions.indexOf(at)])}`);
        console.log(`[takeLplc2Population] READING (across positions): ${P.readAcross85(cps)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --pooled: would pool the right cells and the left cells mirrored into the right eye (each its own sub-fields, the left's arms mirrored), run them at Part 75's ${P.WHERE75.fractions.length} positions, couple, and write ${rel(out)}; pass --write to run (once: Part 94 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), pooled = P.poolCal(cal), R = rightPerCellOf93(), Lf = leftPerCellOf93(R.field), built = new Map();
    const cellOf = (c) => { if (!built.has(c.bodyId)) { if (R.byId.has(c.bodyId)) built.set(c.bodyId, R.cellOf(c)); else if (Lf.byId.has(c.bodyId)) built.set(c.bodyId, P.cellOptionsWith({ arms: P.mirrorArms(Lf.armsOf(c.bodyId)), field: R.field })); else throw new Error(`no geometry for pooled cell ${c.bodyId}`); } return built.get(c.bodyId); };
    const leftIds = new Set(pooled.cells.filter((c) => c.mirroredFrom === "L").map((c) => c.bodyId)), from = cal.population.centre, to = { az: P.ACHE55.az, el: P.ACHE55.el, inside: true }, positions = [];
    for (const f of P.WHERE75.fractions) {
        const loom = P.slerpDir(from, to, f), placed = P.placeCellsCalibrated(pooled, { centre: loom }), r = perCellCoupled93(placed, cellOf, `Part 94 f ${f}`);
        positions.push({ f, loom: { az: loom.az, el: loom.el }, counted: r.counted, countedLeft: placed.cells.filter((c) => c.counted && leftIds.has(c.bodyId)).length, scale: r.scale, population: noTraces93(r.population), rows: r.rows });
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 94", from: [rel(CAL93), rel(LEFT91)], field: R.field, delay: P.DELAY59, positions }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--gf --per-cell --pooled --read)`);
    process.exit(0);
}
if (cli.flags.has("--grid")) {   // PART 95 (registered first): each side's per-cell population over 25 loom positions about Ache's
    const side = cli.values["--side"] === "L" ? "L" : "R";
    if (!(cli.flags.has("--gf") && cli.flags.has("--per-cell")) || (cli.values["--side"] !== undefined && cli.values["--side"] !== "L") || cli.values["--eyemap"] !== undefined || ["--lc4-sigmoid", "--pooled", "--left-field", "--left-runner-up", ..."--calibrated", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--lc4", "--fine", "--split-half", "--speed", "--unrounded"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --grid goes with --gf --per-cell [--side L] alone"); process.exit(2); }
    const outOf = (sd) => path.join(ENG, "brain", sd === "L" ? "lplc2PopulationGfGridLeft.json" : "lplc2PopulationGfGridRight.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (cli.values["--side"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --grid --read reads both sides at once (no --side)"); process.exit(2); }
        for (const sd of ["R", "L"]) if (!fs.existsSync(outOf(sd))) { console.error(`[takeLplc2Population] ${rel(outOf(sd))} does not exist -- run --gf --per-cell --grid${sd === "L" ? " --side L" : ""} --write and commit it first`); process.exit(2); }
        const fly = JSON.parse(fs.readFileSync(FLY93, "utf8")), meds = {}, f1 = (x) => x.toFixed(1), fitOf = (peaks) => P.fitPeaks(peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak })));
        for (const sd of ["R", "L"]) {
            const run = JSON.parse(fs.readFileSync(outOf(sd), "utf8")), th = run.positions.map((q) => coupledFit93(q.rows).thetaStar), er = run.positions.map((q) => meanErr93(flyRows93(q.rows, fly), "tGF") * 1000), pth = run.positions.map((q) => fitOf(q.population).thetaStar);
            const iMax = th.indexOf(Math.max(...th)), iMin = th.indexOf(Math.min(...th)); meds[sd] = P.quantile(th, 0.5);
            console.log(`[takeLplc2Population] PART 95, the ${sd === "R" ? "right" : "left"}: coupled theta* 10th ${f1(P.quantile(th, 0.1))}, median ${f1(meds[sd])}, 90th ${f1(P.quantile(th, 0.9))} (largest ${f1(th[iMax])} at ${run.positions[iMax].loom.az}, ${run.positions[iMax].loom.el}; smallest ${f1(th[iMin])} at ${run.positions[iMin].loom.az}, ${run.positions[iMin].loom.el}); the mean |error| 10th ${f1(P.quantile(er, 0.1))}, median ${f1(P.quantile(er, 0.5))}, 90th ${f1(P.quantile(er, 0.9))} ms; the population's own theta* median ${f1(P.quantile(pth, 0.5))}`);
            console.log(`[takeLplc2Population] READING (${sd === "R" ? "the right" : "the left"}, the fly's size): ${P.readGridSize95(meds[sd])}`);
            console.log(`[takeLplc2Population] READING (${sd === "R" ? "the right" : "the left"}, closer): ${P.readGridCloser95(P.quantile(er, 0.5))}`);
        }
        console.log(`[takeLplc2Population] READING (the sides): ${P.readSidesAgree95(meds.R, meds.L)}`);
        process.exit(0);
    }
    const out = outOf(side);
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --grid${side === "L" ? " --side L" : ""}: would run the ${side === "L" ? "left" : "right"} per-cell population at ${P.gridPositions95(side).length} loom positions (azimuth ${side === "L" ? "-60 to -40" : "40 to 60"}, elevation 1 to 21, every 5 degrees), couple each, and write ${rel(out)}; pass --write to run (once: Part 95 is registered)`); process.exit(0); }
    if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(CAL93, "utf8")), R = rightPerCellOf93(), cellOf = side === "L" ? leftPerCellOf93(R.field).cellOf : R.cellOf, positions = [];
    for (const loom of P.gridPositions95(side)) {
        const placed = P.placeCellsCalibrated(cal, side === "L" ? { side: "L", centre: loom } : { centre: loom }), r = perCellCoupled93(placed, cellOf, `Part 95 ${side} ${loom.az}, ${loom.el}`);
        positions.push({ loom: { az: loom.az, el: loom.el }, counted: r.counted, scale: r.scale, population: noTraces93(r.population), rows: r.rows });
    }
    fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 95", side, grid: P.GRID95, field: R.field, delay: P.DELAY59, positions }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--gf --per-cell --grid --read, once both sides are committed)`);
    process.exit(0);
}
if (cli.flags.has("--per-cell") && cli.flags.has("--gf") && cli.values["--side"] === "L") {   // PART 89 (registered first): the left per-cell population through the Giant Fiber, a replication of Part 86
    if (["--calibrated", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--lc4", "--fine", "--split-half", "--speed", "--unrounded"].some((f) => cli.flags.has(f))) { console.error("[takeLplc2Population] REFUSED: --gf --per-cell --side L goes alone (and --eyemap to write)"); process.exit(2); }
    const outL = path.join(ENG, "brain", "lplc2PopulationGfPerCellLeft.json"), calIn = path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), subIn = path.join(ENG, "vendor", "male-cns", "lplc2-lop-subfields-left.json"), geoIn = path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), terIn = path.join(ENG, "brain", "lplc2PopulationTerritoryRun.json");
    const flyIn = path.join(ENG, "brain", "ache2019Fig4b.json"), leftIn = path.join(ENG, "brain", "lplc2PopulationCalibratedLeftRun.json"), ref86 = path.join(ENG, "brain", "lplc2PopulationGfPerCell.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const fitOf = (peaks) => P.fitPeaks(peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak })));
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(outL)) { console.error(`[takeLplc2Population] ${rel(outL)} does not exist -- run --gf --per-cell --side L --eyemap <json> --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(outL, "utf8")), right = JSON.parse(fs.readFileSync(geoIn, "utf8")).model.perLayer, fly = JSON.parse(fs.readFileSync(flyIn, "utf8")), eRead = fly.eRead / 1000, r86 = JSON.parse(fs.readFileSync(ref86, "utf8")), ms = (x) => (x * 1000).toFixed(1), f1 = (x) => (x === null ? "none" : x.toFixed(1));
        console.log(`[takeLplc2Population] PART 89, the left geometry: ${run.geometry.cells} cells, ${run.geometry.model.layersUsed} layers used; per layer (left / right) ${[1, 2, 3, 4].map((L) => `${L}: offset ${f1(run.geometry.model.perLayer[L].offset)} / ${f1(right[L].offset)}, RMS ${f1(run.geometry.model.perLayer[L].rms)} / ${f1(right[L].rms)}, east ${f1(run.geometry.model.perLayer[L].east)}, north ${f1(run.geometry.model.perLayer[L].north)}`).join("; ")}`);
        console.log(`  the arms: ${["+x", "-x", "+y", "-y"].map((a) => `${a} layer ${run.arms[a].layer}`).join(", ")} (the right's: +x 1, -x 2, +y 3, -y 4)`);
        const cps = [];
        for (const q of run.positions) { const pf = fitOf(q.population), cf = P.fitPeaks(q.rows.map((r) => ({ rv: r.rv, tPeak: r.peak.t }))); cps.push(cf); console.log(`[takeLplc2Population] PART 89, fraction ${q.f} (azimuth ${q.loom.az.toFixed(2)}, elevation ${q.loom.el.toFixed(2)}; ${q.counted} counted): the population's theta* ${f1(pf.thetaStar)}; the coupled peaks ${q.rows.map((r) => ms(r.peak.t)).join(", ")} ms, their theta* ${f1(cf.thetaStar)} (the right's ${f1(P.fitPeaks(r86.positions.find((x) => x.f === q.f).rows.map((r) => ({ rv: r.rv, tPeak: r.peak.t }))).thetaStar)})`); }
        const at = run.positions.find((q) => q.f === 1), rows = at.rows.map((r) => { const f = fly.points.find((q) => Math.abs(q.rv - r.rv) < 1e-12); return { rv: r.rv, tGF: r.peak.t, tAche: r.achePeak.t, tFly: f.tPeakMs / 1000 }; });
        for (const r of rows) console.log(`  at Ache's position mirrored, r/v ${(r.rv * 1000).toFixed(0).padStart(2)} ms: coupled ${ms(r.tGF)}; Ache's model ${ms(r.tAche)}; THE FLY ${ms(r.tFly)}; the margin ${ms(P.flyMargin(r.tFly, eRead))}`);
        const mean = (k) => rows.reduce((a, r) => a + Math.abs(r[k] - r.tFly), 0) / rows.length;
        console.log(`  mean |error|: the left coupled GF ${ms(mean("tGF"))} ms, Ache's model ${ms(mean("tAche"))} ms (the right, Part 86: 6.5)`);
        const closer = P.readCloser57(rows), size = P.readFlySize85(cps[run.positions.indexOf(at)]);
        console.log(`[takeLplc2Population] READING (against the fly, at Ache's position mirrored): ${P.readFly57(rows, eRead)}`);
        console.log(`[takeLplc2Population] READING (against Ache's model, Part 44's): ${P.readGf(rows.map((r) => ({ tPop: r.tGF, tAche: r.tAche })))}`);
        console.log(`[takeLplc2Population] READING (closer): ${closer}`);
        console.log(`[takeLplc2Population] READING (the fly's size): ${size}`);
        console.log(`[takeLplc2Population] READING (across positions): ${P.readAcross85(cps)}`);
        console.log(`[takeLplc2Population] READING (the replication): ${P.readLeft89(closer, size)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell --side L: would measure the left cells' sub-fields in ${rel(subIn)} through Part 48's left fit and Zhao's map (--eyemap, outside this repository), mirrored; run the left per-cell population at five positions from the left centre to azimuth ${P.LEFT89.ache.az}, elevation ${P.LEFT89.ache.el}; couple each with Part 59's ${P.DELAY59 * 1000} ms delay; and write ${rel(outL)}; pass --write to run (once: Part 89 is registered)`); process.exit(0); }
    const em = cli.values["--eyemap"];
    if (!em) { console.error("[takeLplc2Population] REFUSED: --gf --per-cell --side L --write needs --eyemap <json> (tools/flyEyemapRead.py's output, outside this repository)"); process.exit(2); }
    const emReal = fs.realpathSync(path.resolve(em)), root = fs.realpathSync(path.resolve(ENG, ".."));
    if (insideRoot(emReal, root)) { console.error(`[takeLplc2Population] REFUSED: --eyemap ${em} is inside this repository; Zhao's values are kept outside it (Part 46) (left per-cell)`); process.exit(2); }
    if (fs.existsSync(outL)) { console.error(`[takeLplc2Population] REFUSED: ${rel(outL)} exists -- the round is run once`); process.exit(2); }
    const C = await import("../../brain/flyLatticeCalibration.mjs"), eyemap = JSON.parse(fs.readFileSync(emReal, "utf8"));
    if (eyemap.commit !== C.CAL.eyemapCommit) { console.error(`[takeLplc2Population] REFUSED: the map is from commit ${eyemap.commit}, Part 46 names ${C.CAL.eyemapCommit}`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(calIn, "utf8")), lm = JSON.parse(fs.readFileSync(path.join(ENG, "vendor", "male-cns", "eye-lattice-landmarks.json"), "utf8")), map = C.makeMap(eyemap.columns);
    const A = C.alignSide48(lm.mi1Columns.L, lm.draColumns.L, map), rec = cal.sides.L.fit;
    if (!A.fit || A.fit.g !== rec.g || A.fit.t[0] !== rec.t[0] || A.fit.t[1] !== rec.t[1]) { console.error(`[takeLplc2Population] REFUSED: the recomputed left fit (left per-cell) is not Part 48's recorded ${rec.g} + (${rec.t})`); process.exit(2); }
    const memo = new Map(), dirOf = (x, y) => { const k = x + "," + y; if (!memo.has(k)) { const d = C.directionAt(map, C.mapPoint(A.T, C.conv(A, [x, y]))); memo.set(k, { dir: P.mirrorDir(d.dir), inside: d.inside }); } return memo.get(k); };
    const sub = JSON.parse(fs.readFileSync(subIn, "utf8")), geoCells = sub.cells.map((c) => ({ bodyId: c.bodyId, ...P.subfieldGeometry(c.counts, dirOf) })), model = P.modelGeometry(geoCells), arms = P.armsFromLayers(model.perLayer);
    const field = P.builtCellValues(JSON.parse(fs.readFileSync(geoIn, "utf8")), JSON.parse(fs.readFileSync(terIn, "utf8"))).field, byId = new Map(geoCells.map((c) => [c.bodyId, c])), built = new Map();
    const cellOfLeft = (c) => { if (!built.has(c.bodyId)) { const g = byId.get(c.bodyId); if (!g) throw new Error(`no geometry for counted left cell ${c.bodyId}`); built.set(c.bodyId, P.cellOptionsWith({ arms: P.perCellArms(g, model.perLayer, "rule").arms, field })); } return built.get(c.bodyId); };
    const from = JSON.parse(fs.readFileSync(leftIn, "utf8")).centre, to = P.LEFT89.ache, positions = [];
    for (const f of P.WHERE75.fractions) {
        const loom = P.slerpDir(from, to, f), placed = P.placeCellsCalibrated(cal, { side: "L", centre: loom }), population = [];
        for (const rv of P.POP.rvs) { const r = P.runLoom(rv, placed.cells, { cellOf: cellOfLeft }), pk = P.peakOf(r, rv); population.push({ rv, k: pk.k, tPeak: pk.tPeak, theta: pk.theta, height: pk.height, inMotion: pk.inMotion, trace: r.trace }); console.log(`[takeLplc2Population] --gf --per-cell --side L f ${f}, r/v ${rv * 1000} ms done`); }
        const scale = P.gfScale(population.find((p) => p.rv === 0.04).height), rows = population.map((p) => { const g = P.gfWithPopulation(p.rv, p.trace, scale, { delay: P.DELAY59 }); return { rv: p.rv, peak: g.peak, achePeak: g.achePeak }; });
        positions.push({ f, loom: { az: loom.az, el: loom.el }, counted: placed.cells.filter((c) => c.counted).length, scale, population: population.map(({ trace, ...rest }) => rest), rows });
    }
    fs.writeFileSync(outL, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 89", from: [rel(subIn), rel(calIn), rel(leftIn), rel(geoIn), rel(terIn)], leftFit: rec, field, geometry: { cells: geoCells.length, model, perCell: geoCells }, arms, delay: P.DELAY59, positions }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(outL)} -- commit it before reading it (--gf --per-cell --side L --read)`);
    process.exit(0);
}
if (cli.flags.has("--speed")) {   // PART 87 (a reported check, its method written first): the model's LPLC2 speed tuning against Klapoetke 2017's
    if (!cli.flags.has("--calibrated") || cli.flags.has("--unrounded") || ["--gf", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--per-cell", "--lc4", "--fine", "--split-half"].some((f) => cli.flags.has(f)) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --speed goes with --calibrated alone"); process.exit(2); }
    const outV = path.join(ENG, "brain", "lplc2PopulationSpeedCheck.json"), geoIn = path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), terIn = path.join(ENG, "brain", "lplc2PopulationTerritoryRun.json"), p85 = path.join(ENG, "brain", "lplc2PopulationGfPerCell.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(outV)) { console.error(`[takeLplc2Population] ${rel(outV)} does not exist -- run --calibrated --speed --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(outV, "utf8")), mx = Math.max(...run.cell.map((p) => p.height)), f = Object.fromEntries(run.cell.map((p) => [p.rv, p.height / mx])), fly = P.SPEED87.flyCell;
        console.log(`[takeLplc2Population] PART 87, the single cell (Part 70's per-arm cell, the loom centred on it): ${run.cell.map((p) => `r/v ${(p.rv * 1000).toFixed(0)} ms ${f[p.rv].toFixed(2)}${fly[p.rv] !== undefined ? " (the fly's " + fly[p.rv].toFixed(2) + ")" : ""}`).join("; ")}`);
        console.log(`  the population's r/v 10 over 40 ms peak height (Part 85's per-cell runs): ${run.q.map((x) => `fraction ${x.f} ${x.q.toFixed(3)}`).join(", ")}; the median ${P.median(run.q.map((x) => x.q)).toFixed(3)} (the fly's ${P.SPEED87.flyPop.toFixed(3)})`);
        console.log(`[takeLplc2Population] READING A (the single cell): ${P.readSpeedCell87(f[0.01])}`);
        console.log(`[takeLplc2Population] READING B (the population): ${P.readSpeedPop87(P.median(run.q.map((x) => x.q)))}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --calibrated --speed: would run Part 70's per-arm cell alone, the loom centred on it, at r/v ${P.SPEED87.rvs.map((r) => r * 1000).join(", ")} ms, take the r/v 10 to 40 ms ratio from ${rel(p85)}, and write ${rel(outV)}; pass --write to run (once: Part 87 is written first)`); process.exit(0); }
    if (fs.existsSync(outV)) { console.error(`[takeLplc2Population] REFUSED: ${rel(outV)} exists -- the check is run once`); process.exit(2); }
    const geo = JSON.parse(fs.readFileSync(geoIn, "utf8")), ter = JSON.parse(fs.readFileSync(terIn, "utf8")), cell = P.cellOptionsWith(P.lopsidedCell(geo, ter)), one = [{ bodyId: 0, x: 0, y: 0, d: 0, counted: true }];
    const cellPeaks = P.SPEED87.rvs.map((rv) => { const r = P.runLoom(rv, one, { cell }), pk = P.peakOf(r, rv); console.log(`[takeLplc2Population] --speed the single cell, r/v ${rv * 1000} ms done`); return { rv, k: pk.k, tPeak: pk.tPeak, theta: pk.theta, height: pk.height, inMotion: pk.inMotion }; });
    const q = JSON.parse(fs.readFileSync(p85, "utf8")).positions.map((x) => ({ f: x.f, q: x.population.find((p) => p.rv === 0.01).height / x.population.find((p) => p.rv === 0.04).height }));
    fs.writeFileSync(outV, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 87", from: [rel(geoIn), rel(terIn), rel(p85)], fly: P.SPEED87, cell: cellPeaks, q }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(outV)} -- commit it before reading it (--calibrated --speed --read)`);
    process.exit(0);
}
if (cli.flags.has("--unrounded")) {   // PART 88 (a reported check, its method written first): the cells off the whole-degree grid at Part 75's positions
    if (!cli.flags.has("--calibrated") || cli.flags.has("--speed") || ["--gf", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--per-cell", "--lc4", "--fine", "--split-half"].some((f) => cli.flags.has(f)) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --unrounded goes with --calibrated alone"); process.exit(2); }
    const outU = path.join(ENG, "brain", "lplc2PopulationUnroundedCheck.json"), calIn = path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), geoIn = path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), terIn = path.join(ENG, "brain", "lplc2PopulationTerritoryRun.json");
    const ref75 = path.join(ENG, "brain", "lplc2PopulationWhereCheck.json"), ref85 = path.join(ENG, "brain", "lplc2PopulationGfPerCell.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const fitOf = (peaks) => P.fitPeaks(peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak }))), spread = (xs) => Math.max(...xs) - Math.min(...xs);
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(outU)) { console.error(`[takeLplc2Population] ${rel(outU)} does not exist -- run --calibrated --unrounded --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(outU, "utf8")), w75 = JSON.parse(fs.readFileSync(ref75, "utf8")), r85 = JSON.parse(fs.readFileSync(ref85, "utf8")), f1 = (x) => (x === null ? "none" : x.toFixed(1)), rows = [];
        for (const q of run.positions) {
            const iso = fitOf(q.iso).thetaStar, pc = fitOf(q.perCell).thetaStar, iso0 = fitOf(w75.positions.find((x) => x.f === q.f).iso).thetaStar, pc0 = fitOf(r85.positions.find((x) => x.f === q.f).population).thetaStar;
            rows.push({ iso, pc, iso0, pc0 });
            console.log(`[takeLplc2Population] PART 88, fraction ${q.f}: isotropic theta* ${f1(iso)} (rounded ${f1(iso0)}); per-cell ${f1(pc)} (rounded ${f1(pc0)}); peaks iso ${q.iso.map((p) => (p.tPeak * 1000).toFixed(1)).join(", ")}; per-cell ${q.perCell.map((p) => (p.tPeak * 1000).toFixed(1)).join(", ")} ms`);
        }
        const sI = spread(rows.map((r) => r.iso)), sI0 = spread(rows.map((r) => r.iso0)), sP = spread(rows.map((r) => r.pc)), sP0 = spread(rows.map((r) => r.pc0)), sizes = new Set(run.positions.flatMap((q) => [q.iso, q.perCell]).map((ps) => ps.find((p) => p.rv === 0.08).theta.toFixed(2))).size;
        console.log(`  the isotropic spread: unrounded ${sI.toFixed(2)}, rounded ${sI0.toFixed(2)}; the per-cell spread: unrounded ${sP.toFixed(2)}, rounded ${sP0.toFixed(2)}; distinct r/v 80 ms peak sizes over the ten runs ${sizes}`);
        console.log(`[takeLplc2Population] READING (the isotropic cell): ${P.readUnrounded88(sI, sI0)}`);
        console.log(`[takeLplc2Population] READING (the per-cell population): ${P.readUnrounded88(sP, sP0)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --calibrated --unrounded: would run the isotropic built cell and Part 76's per-cell population, every cell at its exact position (bilinear windows), at Part 75's ${P.WHERE75.fractions.length} positions, and write ${rel(outU)}; pass --write to run (once: Part 88 is written first)`); process.exit(0); }
    if (fs.existsSync(outU)) { console.error(`[takeLplc2Population] REFUSED: ${rel(outU)} exists -- the check is run once`); process.exit(2); }
    const geo = JSON.parse(fs.readFileSync(geoIn, "utf8")), ter = JSON.parse(fs.readFileSync(terIn, "utf8")), cal = JSON.parse(fs.readFileSync(calIn, "utf8")), field = P.builtCellValues(geo, ter).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c])), built = new Map();
    const isoCell = P.cellOptionsWith(P.builtCellValues(geo, ter)), cellOf = (c) => { if (!built.has(c.bodyId)) { const g = byId.get(c.bodyId); if (!g) throw new Error(`no geometry for counted cell ${c.bodyId}`); built.set(c.bodyId, P.cellOptionsWith({ arms: P.perCellArms(g, geo.model.perLayer, "rule").arms, field })); } return built.get(c.bodyId); };
    const from = cal.population.centre, to = { az: P.ACHE55.az, el: P.ACHE55.el, inside: true }, positions = [];
    for (const f of P.WHERE75.fractions) {
        const loom = P.slerpDir(from, to, f), placed = P.placeCellsUnrounded(cal, { centre: loom }), go = (opt, name) => P.POP.rvs.map((rv) => { const r = P.runLoomAt(rv, placed.cells, opt), pk = P.peakOf(r, rv); console.log(`[takeLplc2Population] --unrounded f ${f} ${name}, r/v ${rv * 1000} ms done`); return { rv, k: pk.k, tPeak: pk.tPeak, theta: pk.theta, height: pk.height, inMotion: pk.inMotion }; });
        positions.push({ f, loom: { az: loom.az, el: loom.el }, counted: placed.cells.filter((c) => c.counted).length, iso: go({ cell: isoCell }, "isotropic"), perCell: go({ cellOf }, "per-cell") });
    }
    fs.writeFileSync(outU, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 88", from: [rel(geoIn), rel(terIn), rel(calIn)], field, positions }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(outU)} -- commit it before reading it (--calibrated --unrounded --read)`);
    process.exit(0);
}
if (cli.flags.has("--per-cell") && cli.flags.has("--gf") && !cli.flags.has("--calibrated")) {   // PART 85 (registered first): the per-cell population at Part 75's five positions through Part 59's delayed coupling, against the fly
    if (["--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--lc4", "--fine", "--split-half"].some((f) => cli.flags.has(f)) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --gf --per-cell goes alone (it uses Part 59's delay itself)"); process.exit(2); }
    const outP = path.join(ENG, "brain", "lplc2PopulationGfPerCell.json"), calIn = path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), geoIn = path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), terIn = path.join(ENG, "brain", "lplc2PopulationTerritoryRun.json"), flyIn = path.join(ENG, "brain", "ache2019Fig4b.json");
    const ref76 = path.join(ENG, "brain", "lplc2PopulationPerCellRun.json"), ref74 = path.join(ENG, "brain", "lplc2PopulationGfAcheLopsided.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const fitOf = (peaks) => P.fitPeaks(peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak })));
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(outP)) { console.error(`[takeLplc2Population] ${rel(outP)} does not exist -- run --gf --per-cell --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(outP, "utf8")), fly = JSON.parse(fs.readFileSync(flyIn, "utf8")), eRead = fly.eRead / 1000, r76 = JSON.parse(fs.readFileSync(ref76, "utf8")), old = JSON.parse(fs.readFileSync(ref74, "utf8")), ms = (x) => (x * 1000).toFixed(1), f1 = (x) => (x === null ? "none" : x.toFixed(1));
        const ends = { centred: P.sameFrames(run.positions.find((q) => q.f === 0).population, r76.runs.find((q) => q.position === "centred" && q.variant === "rule").peaks), ache: P.sameFrames(run.positions.find((q) => q.f === 1).population, r76.runs.find((q) => q.position === "ache" && q.variant === "rule").peaks) };
        const pops = [], cps = [];
        for (const q of run.positions) {
            const pf = fitOf(q.population), cf = P.fitPeaks(q.rows.map((r) => ({ rv: r.rv, tPeak: r.peak.t }))); pops.push(pf.thetaStar); cps.push(cf);
            console.log(`[takeLplc2Population] PART 85, fraction ${q.f} (azimuth ${q.loom.az.toFixed(2)}, elevation ${q.loom.el.toFixed(2)}; ${q.counted} counted): the population's theta* ${f1(pf.thetaStar)}; the coupled peaks ${q.rows.map((r) => ms(r.peak.t)).join(", ")} ms, their theta* ${f1(cf.thetaStar)} (R^2 ${cf.r2.toFixed(4)})`);
        }
        console.log(`  the ends against Part 76's runs: centred ${ends.centred ? "the same frames" : "DIFFERENT"}, at Ache's position ${ends.ache ? "the same frames" : "DIFFERENT"}; the population's spread over the five ${(Math.max(...pops) - Math.min(...pops)).toFixed(2)}; the coupled spread ${(Math.max(...cps.map((c) => c.thetaStar)) - Math.min(...cps.map((c) => c.thetaStar))).toFixed(2)}`);
        const at = run.positions.find((q) => q.f === 1), rows = at.rows.map((r) => { const f = fly.points.find((q) => Math.abs(q.rv - r.rv) < 1e-12), o = old.rows.find((q) => q.rv === r.rv); return { rv: r.rv, tGF: r.peak.t, tAche: r.achePeak.t, tFly: f.tPeakMs / 1000, t74: o.peak.t }; });
        for (const r of rows) console.log(`  at Ache's position, r/v ${(r.rv * 1000).toFixed(0).padStart(2)} ms: coupled ${ms(r.tGF)} (Part 74 ${ms(r.t74)}); Ache's model ${ms(r.tAche)}; THE FLY ${ms(r.tFly)}; the margin ${ms(P.flyMargin(r.tFly, eRead))}`);
        const mean = (k) => rows.reduce((a, r) => a + Math.abs(r[k] - r.tFly), 0) / rows.length;
        console.log(`  mean |error| at Ache's position: the coupled GF ${ms(mean("tGF"))} ms, Ache's model ${ms(mean("tAche"))} ms (Part 74: ${ms(mean("t74"))})`);
        console.log(`[takeLplc2Population] READING (against the fly, at Ache's position): ${P.readFly57(rows, eRead)}`);
        console.log(`[takeLplc2Population] READING (against Ache's model, Part 44's): ${P.readGf(rows.map((r) => ({ tPop: r.tGF, tAche: r.tAche })))}`);
        console.log(`[takeLplc2Population] READING (closer): ${P.readCloser57(rows)}`);
        console.log(`[takeLplc2Population] READING (the fly's size, at Ache's position): ${P.readFlySize85(cps[run.positions.indexOf(at)])}`);
        console.log(`[takeLplc2Population] READING (across positions): ${P.readAcross85(cps)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --per-cell: would run Part 76's per-cell population at Part 75's ${P.WHERE75.fractions.length} positions, couple each with Part 59's ${P.DELAY59 * 1000} ms delay and write ${rel(outP)}; pass --write to run (once: Part 85 is registered)`); process.exit(0); }
    if (fs.existsSync(outP)) { console.error(`[takeLplc2Population] REFUSED: ${rel(outP)} exists -- the round is run once`); process.exit(2); }
    const geo = JSON.parse(fs.readFileSync(geoIn, "utf8")), field = P.builtCellValues(geo, JSON.parse(fs.readFileSync(terIn, "utf8"))).field, cal = JSON.parse(fs.readFileSync(calIn, "utf8")), byId = new Map(geo.cells.map((c) => [c.bodyId, c])), built = new Map();
    const cellOf = (c) => { if (!built.has(c.bodyId)) { const g = byId.get(c.bodyId); if (!g) throw new Error(`no geometry for counted cell ${c.bodyId}`); built.set(c.bodyId, P.cellOptionsWith({ arms: P.perCellArms(g, geo.model.perLayer, "rule").arms, field })); } return built.get(c.bodyId); };
    const from = cal.population.centre, to = { az: P.ACHE55.az, el: P.ACHE55.el, inside: true }, positions = [];
    for (const f of P.WHERE75.fractions) {
        const loom = P.slerpDir(from, to, f), placed = P.placeCellsCalibrated(cal, { centre: loom }), population = [];
        for (const rv of P.POP.rvs) { const r = P.runLoom(rv, placed.cells, { cellOf }), pk = P.peakOf(r, rv); population.push({ rv, k: pk.k, tPeak: pk.tPeak, theta: pk.theta, height: pk.height, inMotion: pk.inMotion, trace: r.trace }); console.log(`[takeLplc2Population] --gf --per-cell f ${f}, r/v ${rv * 1000} ms done`); }
        const scale = P.gfScale(population.find((p) => p.rv === 0.04).height), rows = population.map((p) => { const g = P.gfWithPopulation(p.rv, p.trace, scale, { delay: P.DELAY59 }); return { rv: p.rv, peak: g.peak, achePeak: g.achePeak }; });
        positions.push({ f, loom: { az: loom.az, el: loom.el }, counted: placed.cells.filter((c) => c.counted).length, scale, population: population.map(({ trace, ...rest }) => rest), rows });
    }
    fs.writeFileSync(outP, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 85", from: [rel(geoIn), rel(terIn), rel(calIn)], field, delay: P.DELAY59, positions }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(outP)} -- commit it before reading it (--gf --per-cell --read)`);
    process.exit(0);
}
if (cli.flags.has("--fine")) {   // PART 81 (a reported check, its method written first): Part 75's positions and cells on the fine detector lattice
    if (!cli.flags.has("--calibrated") || cli.flags.has("--split-half") || ["--gf", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--per-cell", "--lc4"].some((f) => cli.flags.has(f)) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --fine goes with --calibrated alone"); process.exit(2); }
    const outF = path.join(ENG, "brain", "lplc2PopulationFineCheck.json"), coarseIn = path.join(ENG, "brain", "lplc2PopulationWhereCheck.json"), calIn = path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), geoIn = path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), terIn = path.join(ENG, "brain", "lplc2PopulationTerritoryRun.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const fitOf = (peaks) => P.fitPeaks(peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak }))), spread = (xs) => Math.max(...xs) - Math.min(...xs);
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(outF)) { console.error(`[takeLplc2Population] ${rel(outF)} does not exist -- run --calibrated --fine --write and commit it first`); process.exit(2); }
        const fine = JSON.parse(fs.readFileSync(outF, "utf8")), coarse = JSON.parse(fs.readFileSync(coarseIn, "utf8")), f1 = (x) => (x === null ? "none" : x.toFixed(1)), rows = [];
        for (const q of fine.positions) {
            const c = coarse.positions.find((x) => x.f === q.f), fi = fitOf(q.iso).thetaStar, fa = fitOf(q.arm).thetaStar, ci = fitOf(c.iso).thetaStar, ca = fitOf(c.arm).thetaStar;
            rows.push({ f: q.f, fi, fa, ci, ca });
            console.log(`[takeLplc2Population] PART 81, fraction ${q.f}: isotropic theta* ${f1(fi)} (coarse ${f1(ci)}), per-arm ${f1(fa)} (coarse ${f1(ca)}), Delta ${(fa - fi).toFixed(2)} (coarse ${(ca - ci).toFixed(2)}); peaks iso ${q.iso.map((p) => (p.tPeak * 1000).toFixed(1)).join(", ")}; arm ${q.arm.map((p) => (p.tPeak * 1000).toFixed(1)).join(", ")} ms`);
        }
        const sF = spread(rows.map((r) => r.fi)), sC = spread(rows.map((r) => r.ci)), sizes = (runs) => new Set(runs.flatMap((q) => [q.iso, q.arm]).map((ps) => ps.find((p) => p.rv === 0.08).theta.toFixed(2))).size;
        console.log(`  the isotropic spread: fine ${sF.toFixed(2)}, coarse ${sC.toFixed(2)}; the per-arm spread: fine ${spread(rows.map((r) => r.fa)).toFixed(2)}, coarse ${spread(rows.map((r) => r.ca)).toFixed(2)}; distinct r/v 80 ms peak sizes over the ten runs: fine ${sizes(fine.positions)}, coarse ${sizes(coarse.positions)}`);
        console.log(`[takeLplc2Population] READING: ${P.readFine81(sF, sC)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --calibrated --fine: would run Part 75's two cells at its ${P.WHERE75.fractions.length} positions on the fine lattice (the disc at ${P.FINE81.degPerPx} degrees a pixel, ${P.FINE81.offsets.length} offset one-degree detector lattices averaged) and write ${rel(outF)}; pass --write to run (once: Part 81 is written first)`); process.exit(0); }
    if (fs.existsSync(outF)) { console.error(`[takeLplc2Population] REFUSED: ${rel(outF)} exists -- the check is run once`); process.exit(2); }
    const geo = JSON.parse(fs.readFileSync(geoIn, "utf8")), ter = JSON.parse(fs.readFileSync(terIn, "utf8")), cal = JSON.parse(fs.readFileSync(calIn, "utf8"));
    const isoCell = P.cellOptionsWith(P.builtCellValues(geo, ter)), armCell = P.cellOptionsWith(P.lopsidedCell(geo, ter)), from = cal.population.centre, to = { az: P.ACHE55.az, el: P.ACHE55.el, inside: true }, positions = [];
    for (const f of P.WHERE75.fractions) {
        const loom = P.slerpDir(from, to, f), placed = P.placeCellsCalibrated(cal, { centre: loom }), runCell = (cell, name) => P.POP.rvs.map((rv) => { const r = P.runLoomFine(rv, placed.cells, { cell }), pk = P.peakOf(r, rv); console.log(`[takeLplc2Population] --fine f ${f} ${name}, r/v ${rv * 1000} ms done`); return { rv, k: pk.k, tPeak: pk.tPeak, theta: pk.theta, height: pk.height, inMotion: pk.inMotion }; });
        positions.push({ f, loom: { az: loom.az, el: loom.el }, counted: placed.cells.filter((c) => c.counted).length, iso: runCell(isoCell, "isotropic"), arm: runCell(armCell, "per-arm") });
    }
    fs.writeFileSync(outF, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 81", from: [rel(geoIn), rel(terIn), rel(calIn)], lattice: P.FINE81, fractions: P.WHERE75.fractions, positions }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(outF)} -- commit it before reading it (--calibrated --fine --read)`);
    process.exit(0);
}
if (cli.flags.has("--split-half")) {   // PART 82 (a reported check, its method written first): each cell's sites split in two; reliability and the per-cell population on each half
    if (!cli.flags.has("--calibrated") || cli.flags.has("--fine") || ["--gf", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided", "--where", "--per-cell", "--lc4"].some((f) => cli.flags.has(f)) || cli.values["--side"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --split-half goes with --calibrated alone (and --eyemap to write)"); process.exit(2); }
    const outS = path.join(ENG, "brain", "lplc2PopulationSplitHalf.json"), calIn = path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), subIn = path.join(ENG, "vendor", "male-cns", "lplc2-lop-subfields.json"), geoIn = path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), terIn = path.join(ENG, "brain", "lplc2PopulationTerritoryRun.json");
    const ref76 = path.join(ENG, "brain", "lplc2PopulationPerCellRun.json"), ref75 = path.join(ENG, "brain", "lplc2PopulationWhereCheck.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const fitOf = (peaks) => P.fitPeaks(peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak })));
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(outS)) { console.error(`[takeLplc2Population] ${rel(outS)} does not exist -- run --calibrated --split-half --eyemap <json> --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(outS, "utf8")), f1 = (x) => (x === null ? "none" : x.toFixed(1));
        for (const [k, q] of Object.entries(run.reliability)) console.log(`[takeLplc2Population] PART 82, layer ${k.replace("/", ", ")}: ${q.n} cells in both halves; r ${q.r.toFixed(3)}, R ${q.R.toFixed(3)}`);
        const full = fitOf(JSON.parse(fs.readFileSync(ref76, "utf8")).runs.find((q) => q.position === "centred" && q.variant === "rule").peaks).thetaStar;
        const where = JSON.parse(fs.readFileSync(ref75, "utf8")).positions.map((q) => fitOf(q.iso).thetaStar), jitter = Math.max(...where) - Math.min(...where);
        const fA = fitOf(run.halves.a.peaks), fB = fitOf(run.halves.b.peaks);
        console.log(`  half A: peaks ${run.halves.a.peaks.map((p) => (p.tPeak * 1000).toFixed(1)).join(", ")} ms, theta* ${f1(fA.thetaStar)}; half B: peaks ${run.halves.b.peaks.map((p) => (p.tPeak * 1000).toFixed(1)).join(", ")} ms, theta* ${f1(fB.thetaStar)}; the whole (Part 78) ${f1(full)}; the jitter (Part 80) ${jitter.toFixed(2)}`);
        console.log(`  layers left unused: half A ${run.halves.a.unused.join("; ") || "none"}; half B ${run.halves.b.unused.join("; ") || "none"}`);
        console.log(`[takeLplc2Population] READING 1: ${P.readSplit82(run.reliability)}`);
        console.log(`[takeLplc2Population] READING 2: ${P.readNoise82(fA, fB, full, jitter)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --calibrated --split-half: would split each cell's sites in ${rel(subIn)} by a seeded draw (seed ${P.SPLIT82.seed}), measure each half through Part 48's right fit and Zhao's map (--eyemap, outside this repository), and run the centred per-cell population on each half; writes ${rel(outS)}; pass --write to run (once: Part 82 is written first)`); process.exit(0); }
    const em = cli.values["--eyemap"];
    if (!em) { console.error("[takeLplc2Population] REFUSED: --split-half --write needs --eyemap <json> (tools/flyEyemapRead.py's output, outside this repository)"); process.exit(2); }
    const emReal = fs.realpathSync(path.resolve(em)), root = fs.realpathSync(path.resolve(ENG, ".."));
    if (insideRoot(emReal, root)) { console.error(`[takeLplc2Population] REFUSED: --eyemap ${em} is inside this repository; Zhao's values are kept outside it (Part 46) (split-half)`); process.exit(2); }
    if (fs.existsSync(outS)) { console.error(`[takeLplc2Population] REFUSED: ${rel(outS)} exists -- the check is run once`); process.exit(2); }
    const C = await import("../../brain/flyLatticeCalibration.mjs"), eyemap = JSON.parse(fs.readFileSync(emReal, "utf8"));
    if (eyemap.commit !== C.CAL.eyemapCommit) { console.error(`[takeLplc2Population] REFUSED: the map is from commit ${eyemap.commit}, Part 46 names ${C.CAL.eyemapCommit}`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(calIn, "utf8")), lm = JSON.parse(fs.readFileSync(path.join(ENG, "vendor", "male-cns", "eye-lattice-landmarks.json"), "utf8")), map = C.makeMap(eyemap.columns);
    const A = C.alignSide48(lm.mi1Columns.R, lm.draColumns.R, map), rec = cal.sides.R.fit;
    if (!A.fit || A.fit.g !== rec.g || A.fit.t[0] !== rec.t[0] || A.fit.t[1] !== rec.t[1]) { console.error(`[takeLplc2Population] REFUSED: the recomputed right fit (split-half) is not Part 48's recorded ${rec.g} + (${rec.t})`); process.exit(2); }
    const memo = new Map(), dirOf = (x, y) => { const k = x + "," + y; if (!memo.has(k)) { const d = C.directionAt(map, C.mapPoint(A.T, C.conv(A, [x, y]))); memo.set(k, { dir: d.dir, inside: d.inside }); } return memo.get(k); };
    const sub = JSON.parse(fs.readFileSync(subIn, "utf8")), geo = JSON.parse(fs.readFileSync(geoIn, "utf8")), field = P.builtCellValues(geo, JSON.parse(fs.readFileSync(terIn, "utf8"))).field, rnd = P.mulberry32(P.SPLIT82.seed);
    const halves = sub.cells.map((c) => { const sp = P.splitCounts(c.counts, rnd); return { bodyId: c.bodyId, a: P.subfieldGeometry(sp.a, dirOf), b: P.subfieldGeometry(sp.b, dirOf) }; });
    const reliability = P.reliability(halves), placed = P.placeCellsCalibrated(cal), byId = new Map(halves.map((h) => [h.bodyId, h])), out = {};
    for (const side of ["a", "b"]) {
        const built = new Map(), unused = [];
        for (const c of placed.cells.filter((q) => q.counted)) { const h = byId.get(c.bodyId); if (!h) { console.error(`[takeLplc2Population] REFUSED: counted cell ${c.bodyId} has no sites`); process.exit(2); } const r = P.perCellArms(h[side], geo.model.perLayer, "rule"); if (r.fromMedian.length) unused.push(`${c.bodyId} (layer ${r.fromMedian.join(", ")})`); built.set(c.bodyId, P.cellOptionsWith({ arms: r.arms, field })); }
        const peaks = P.POP.rvs.map((rv) => { const r = P.runLoom(rv, placed.cells, { cellOf: (c) => built.get(c.bodyId) }), pk = P.peakOf(r, rv); console.log(`[takeLplc2Population] --split-half ${side}, r/v ${rv * 1000} ms done`); return { rv, k: pk.k, tPeak: pk.tPeak, theta: pk.theta, height: pk.height, inMotion: pk.inMotion }; });
        out[side] = { peaks, unused };
    }
    fs.writeFileSync(outS, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 82", from: [rel(subIn), rel(geoIn), rel(terIn), rel(calIn)], seed: P.SPLIT82.seed, field, reliability,
        cells: halves.map((h) => ({ bodyId: h.bodyId, a: h.a.layers, b: h.b.layers })), halves: out }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(outS)} -- commit it before reading it (--calibrated --split-half --read)`);
    process.exit(0);
}
if (cli.flags.has("--where")) {   // PART 75 (a reported check, its method written first): both cells at five loom positions from the population's centre to Ache's
    if (!cli.flags.has("--calibrated") || cli.flags.has("--per-cell") || ["--gf", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided"].some((f) => cli.flags.has(f)) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --where goes with --calibrated alone"); process.exit(2); }
    const outW = path.join(ENG, "brain", "lplc2PopulationWhereCheck.json"), calIn = path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), geoIn = path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), terIn = path.join(ENG, "brain", "lplc2PopulationTerritoryRun.json");
    const ends = { iso0: [terIn, (j) => j.variants.find((v) => v.name === "opposing").peaks], arm0: [path.join(ENG, "brain", "lplc2PopulationLopsidedRun.json"), (j) => j.variants.find((v) => v.name === "per-arm").peaks],
        iso1: [path.join(ENG, "brain", "lplc2PopulationGfAcheBuilt.json"), (j) => j.population], arm1: [path.join(ENG, "brain", "lplc2PopulationGfAcheLopsided.json"), (j) => j.population] };
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const fitOf = (peaks) => P.fitPeaks(peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak })));
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(outW)) { console.error(`[takeLplc2Population] ${rel(outW)} does not exist -- run --calibrated --where --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(outW, "utf8")), f1 = (x) => (x === null ? "none" : x.toFixed(1)), at = (f) => run.positions.find((q) => q.f === f);
        const committed = Object.fromEntries(Object.entries(ends).map(([k, [file, pick]]) => [k, pick(JSON.parse(fs.readFileSync(file, "utf8")))]));
        const endsOk = { iso0: P.sameFrames(at(0).iso, committed.iso0), arm0: P.sameFrames(at(0).arm, committed.arm0), iso1: P.sameFrames(at(1).iso, committed.iso1), arm1: P.sameFrames(at(1).arm, committed.arm1) };
        const rows = run.positions.map((q) => { const fi = fitOf(q.iso), fa = fitOf(q.arm); return { f: q.f, loom: q.loom, counted: q.counted, fi, fa, delta: fa.thetaStar !== null && fi.thetaStar !== null ? fa.thetaStar - fi.thetaStar : NaN }; });
        for (const r of rows) {
            const q = at(r.f);
            console.log(`[takeLplc2Population] PART 75, fraction ${r.f}: the loom at azimuth ${r.loom.az.toFixed(2)}, elevation ${r.loom.el.toFixed(2)}; ${r.counted} counted`);
            console.log(`  isotropic: peaks ${q.iso.map((p) => (p.tPeak * 1000).toFixed(1)).join(", ")} ms; a ${r.fi.a.toFixed(3)}, R^2 ${r.fi.r2.toFixed(4)}, theta* ${f1(r.fi.thetaStar)}`);
            console.log(`  per-arm:   peaks ${q.arm.map((p) => (p.tPeak * 1000).toFixed(1)).join(", ")} ms; a ${r.fa.a.toFixed(3)}, R^2 ${r.fa.r2.toFixed(4)}, theta* ${f1(r.fa.thetaStar)}; Delta ${Number.isFinite(r.delta) ? r.delta.toFixed(2) : "none"}`);
        }
        console.log(`[takeLplc2Population] THE ENDS against the committed runs: ${Object.entries(endsOk).map(([k, v]) => `${k} ${v ? "the same frames" : "DIFFERENT"}`).join("; ")}`);
        if (!Object.values(endsOk).every(Boolean)) { console.log("[takeLplc2Population] READING: NOT LIKE FOR LIKE (no reading is made)"); process.exit(0); }
        console.log(`[takeLplc2Population] READING: ${P.readWhere75(rows.map((r) => ({ f: r.f, delta: r.delta })))}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --calibrated --where: would run the isotropic built cell and Part 70's per-arm cell at ${P.WHERE75.fractions.length} loom positions (fractions ${P.WHERE75.fractions.join(", ")}) from the population's centre to azimuth ${P.ACHE55.az}, elevation ${P.ACHE55.el}, and write ${rel(outW)}; pass --write to run (once: Part 75 is written first)`); process.exit(0); }
    if (fs.existsSync(outW)) { console.error(`[takeLplc2Population] REFUSED: ${rel(outW)} exists -- the check is run once`); process.exit(2); }
    const geo = JSON.parse(fs.readFileSync(geoIn, "utf8")), ter = JSON.parse(fs.readFileSync(terIn, "utf8")), cal = JSON.parse(fs.readFileSync(calIn, "utf8"));
    const isoCell = P.cellOptionsWith(P.builtCellValues(geo, ter)), armCell = P.cellOptionsWith(P.lopsidedCell(geo, ter)), from = cal.population.centre, to = { az: P.ACHE55.az, el: P.ACHE55.el, inside: true }, positions = [];
    for (const f of P.WHERE75.fractions) {
        const loom = P.slerpDir(from, to, f), placed = P.placeCellsCalibrated(cal, { centre: loom }), runCell = (cell, name) => P.POP.rvs.map((rv) => { const r = P.runLoom(rv, placed.cells, { cell }), pk = P.peakOf(r, rv); console.log(`[takeLplc2Population] --where f ${f} ${name}, r/v ${rv * 1000} ms done`); return { rv, k: pk.k, tPeak: pk.tPeak, theta: pk.theta, height: pk.height, inMotion: pk.inMotion }; });
        positions.push({ f, loom: { az: loom.az, el: loom.el }, counted: placed.cells.filter((c) => c.counted).length, iso: runCell(isoCell, "isotropic"), arm: runCell(armCell, "per-arm") });
    }
    fs.writeFileSync(outW, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 75", from: [rel(geoIn), rel(terIn), rel(calIn)], fractions: P.WHERE75.fractions, positions }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(outW)} -- commit it before reading it (--calibrated --where --read)`);
    process.exit(0);
}
if (cli.flags.has("--per-cell")) {   // PART 76 (registered first): each counted cell its own measured sub-fields, centred and at Ache's position
    if (!cli.flags.has("--calibrated") || cli.flags.has("--where") || ["--gf", "--ache", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--built", "--lopsided"].some((f) => cli.flags.has(f)) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --per-cell goes with --calibrated alone"); process.exit(2); }
    const outC = path.join(ENG, "brain", "lplc2PopulationPerCellRun.json"), calIn = path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), geoIn = path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), terIn = path.join(ENG, "brain", "lplc2PopulationTerritoryRun.json");
    const ref72 = path.join(ENG, "brain", "lplc2PopulationLopsidedRun.json"), ref74 = path.join(ENG, "brain", "lplc2PopulationGfAcheLopsided.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const fitOf = (peaks) => P.fitPeaks(peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak })));
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(outC)) { console.error(`[takeLplc2Population] ${rel(outC)} does not exist -- run --calibrated --per-cell --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(outC, "utf8")), f1 = (x) => (x === null ? "none" : x.toFixed(1)), pct = (xs, q) => { const a = [...xs].sort((x, y) => x - y), i = (a.length - 1) * q, lo = Math.floor(i); return a[lo] + (a[Math.min(lo + 1, a.length - 1)] - a[lo]) * (i - lo); };
        const t72 = fitOf(JSON.parse(fs.readFileSync(ref72, "utf8")).variants.find((v) => v.name === "per-arm").peaks).thetaStar, t74 = fitOf(JSON.parse(fs.readFileSync(ref74, "utf8")).population).thetaStar;
        for (const a of ["+x", "-x", "+y", "-y"]) { const o = run.used.map((u) => u.rule[a].offset), r = run.used.map((u) => u.rule[a].radius); console.log(`[takeLplc2Population] PART 76, the ${a} arm over ${run.used.length} cells: offset ${f1(pct(o, 0.5))} (${f1(pct(o, 0.1))} to ${f1(pct(o, 0.9))}), radius ${f1(pct(r, 0.5))} (${f1(pct(r, 0.1))} to ${f1(pct(r, 0.9))})`); }
        console.log(`  layers that took the median: ${run.used.filter((u) => u.fromMedian.length).map((u) => `${u.bodyId} (layer ${u.fromMedian.join(", ")})`).join("; ") || "none"}`);
        const fits = {};
        for (const q of run.runs) { const f = fitOf(q.peaks); fits[`${q.position}/${q.variant}`] = f; console.log(`  ${q.position}, ${q.variant}: ${q.counted} counted; peaks ${q.peaks.map((p) => (p.tPeak * 1000).toFixed(1)).join(", ")} ms; a ${f.a.toFixed(3)}, R^2 ${f.r2.toFixed(4)}, theta* ${f1(f.thetaStar)}`); }
        console.log(`  the medians' per-arm cell: centred ${f1(t72)} (Part 72), at Ache's position ${f1(t74)} (Part 74); the fly's effective 46.3`);
        console.log(`[takeLplc2Population] READING (Part 42's, centred): ${P.readPopulation(fits["centred/rule"])}`);
        console.log(`[takeLplc2Population] READING (centred, against Part 72): ${P.readPerCell76(fits["centred/rule"], t72)}`);
        console.log(`[takeLplc2Population] READING (at Ache's position, against Part 74): ${P.readPerCellAche76(fits["ache/rule"], t74)}`);
        console.log(`[takeLplc2Population] READING (against the fly): ${P.readPerCellFly76(fits["centred/rule"])}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --calibrated --per-cell: would give each counted cell its own sub-fields from ${rel(geoIn)} (Part 70's rule and where measured), with Part 68's median field, run them centred and at azimuth ${P.ACHE55.az}, elevation ${P.ACHE55.el}, and write ${rel(outC)}; pass --write to run (once: Part 76 is registered)`); process.exit(0); }
    if (fs.existsSync(outC)) { console.error(`[takeLplc2Population] REFUSED: ${rel(outC)} exists -- the round is run once`); process.exit(2); }
    const geo = JSON.parse(fs.readFileSync(geoIn, "utf8")), field = P.builtCellValues(geo, JSON.parse(fs.readFileSync(terIn, "utf8"))).field, cal = JSON.parse(fs.readFileSync(calIn, "utf8")), byId = new Map(geo.cells.map((c) => [c.bodyId, c]));
    const built = new Map(), used = [];
    const cellFor = (variant) => (c) => { const key = `${variant}/${c.bodyId}`; if (!built.has(key)) { const g = byId.get(c.bodyId); if (!g) throw new Error(`no geometry for counted cell ${c.bodyId}`); built.set(key, P.cellOptionsWith({ arms: P.perCellArms(g, geo.model.perLayer, variant).arms, field })); } return built.get(key); };
    const runs = [];
    for (const [position, centre] of [["centred", null], ["ache", { az: P.ACHE55.az, el: P.ACHE55.el, inside: true }]]) {
        const placed = centre ? P.placeCellsCalibrated(cal, { centre }) : P.placeCellsCalibrated(cal);
        for (const c of placed.cells.filter((q) => q.counted)) if (!used.some((u) => u.bodyId === c.bodyId)) { const g = byId.get(c.bodyId); if (!g) { console.error(`[takeLplc2Population] REFUSED: counted cell ${c.bodyId} has no geometry`); process.exit(2); } const r = P.perCellArms(g, geo.model.perLayer, "rule"); used.push({ bodyId: c.bodyId, rule: r.arms, measured: P.perCellArms(g, geo.model.perLayer, "measured").arms, fromMedian: r.fromMedian }); }
        for (const variant of ["rule", "measured"]) {
            const peaks = P.POP.rvs.map((rv) => { const r = P.runLoom(rv, placed.cells, { cellOf: cellFor(variant) }), pk = P.peakOf(r, rv); console.log(`[takeLplc2Population] --per-cell ${position} ${variant}, r/v ${rv * 1000} ms done`); return { rv, k: pk.k, tPeak: pk.tPeak, theta: pk.theta, height: pk.height, inMotion: pk.inMotion }; });
            runs.push({ position, variant, counted: placed.cells.filter((q) => q.counted).length, peaks });
        }
    }
    fs.writeFileSync(outC, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 76", from: [rel(geoIn), rel(terIn), rel(calIn)], field, used: used.sort((a, b) => a.bodyId - b.bodyId), runs }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(outC)} -- commit it before reading it (--calibrated --per-cell --read)`);
    process.exit(0);
}
if (cli.flags.has("--lc4")) {   // PART 77 (registered first): a connectome-placed LC4 population in place of Ache's LC4 term, with Part 73's LPLC2 traces at Ache's position
    if (!(cli.flags.has("--gf") && cli.flags.has("--ache")) || ["--calibrated", "--built", "--lopsided", "--delay", "--refit", "--knobs", "--geometry", "--territory", "--where", "--per-cell"].some((f) => cli.flags.has(f)) || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --lc4 goes with --gf --ache alone (it uses Part 59's delay itself)"); process.exit(2); }
    const out4 = path.join(ENG, "brain", "lplc2PopulationGfAcheLc4.json"), calIn = path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), flyIn = path.join(ENG, "brain", "ache2019Fig4b.json"), p73 = path.join(ENG, "brain", "lplc2PopulationGfAcheLopsided.json"), dataIn = path.join(ENG, "vendor", "male-cns", "giant-fiber-visual-retinotopy.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(out4)) { console.error(`[takeLplc2Population] ${rel(out4)} does not exist -- run --gf --ache --lc4 --write and commit it first`); process.exit(2); }
        const g = JSON.parse(fs.readFileSync(out4, "utf8")), fly = JSON.parse(fs.readFileSync(flyIn, "utf8")), eRead = fly.eRead / 1000, old = JSON.parse(fs.readFileSync(p73, "utf8")), ms = (x) => (x * 1000).toFixed(1), f1 = (x) => x.toFixed(1);
        const R = g.lc4.cells.filter((c) => c.counted).map((c) => c.R).sort((a, b) => a - b), med = R[Math.floor((R.length - 1) / 2)] / 2 + R[Math.ceil((R.length - 1) / 2)] / 2;
        console.log(`[takeLplc2Population] PART 77: ${R.length} LC4 cells counted about the loom at azimuth ${g.loom.az}, elevation ${g.loom.el} (${g.lc4.outside.length} outside the map); radii ${f1(R[0])} to ${f1(R[R.length - 1])}, median ${f1(med)} degrees; s4 ${g.s4.toPrecision(4)}`);
        console.log(`  G(theta) / G(90): ${g.profile.map((q) => `${q.theta} ${q.rel.toFixed(3)}`).join(", ")}`);
        const rows = g.rows.map((r) => { const f = fly.points.find((q) => Math.abs(q.rv - r.rv) < 1e-12), o = old.rows.find((q) => q.rv === r.rv); return { rv: r.rv, tGF: r.peak.t, tAche: r.achePeak.t, tFly: f.tPeakMs / 1000, vGF: r.peak.v, t74: o.peak.t, tLc4: r.lc4Peak }; });
        for (const r of rows) console.log(`  r/v ${(r.rv * 1000).toFixed(0).padStart(2)} ms: the coupled GF peaks at ${ms(r.tGF)} ms (${r.vGF.toFixed(3)} mV; Part 74 ${ms(r.t74)}); the LC4 term's own peak ${ms(r.tLc4)}; Ache's model ${ms(r.tAche)}; THE FLY ${ms(r.tFly)}; the margin ${ms(P.flyMargin(r.tFly, eRead))}`);
        const mean = (k) => rows.reduce((a, r) => a + Math.abs(r[k] - r.tFly), 0) / rows.length, cf = P.fitPeaks(rows.map((r) => ({ rv: r.rv, tPeak: r.tGF })));
        console.log(`  mean |error| against the fly: the coupled GF ${ms(mean("tGF"))} ms, Ache's model ${ms(mean("tAche"))} ms (Part 74: ${ms(mean("t74"))}); the coupled peaks' fitted theta* ${cf.thetaStar === null ? "none" : f1(cf.thetaStar)} (the fly's 46.3)`);
        console.log(`[takeLplc2Population] READING (against the fly): ${P.readFly57(rows, eRead)}`);
        console.log(`[takeLplc2Population] READING (against Ache's model, Part 44's): ${P.readGf(rows.map((r) => ({ tPop: r.tGF, tAche: r.tAche })))}`);
        console.log(`[takeLplc2Population] READING (closer): ${P.readCloser57(rows)}`);
        console.log(`[takeLplc2Population] READING (the fastest loom): ${P.readFastest77(rows, eRead)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --ache --lc4: would place the right LC4 cells (${rel(dataIn)}, ${rel(calIn)}) about a loom at azimuth ${P.ACHE55.az}, elevation ${P.ACHE55.el}, put their population in place of Ache's LC4 term beside Part 73's LPLC2 traces (${rel(p73)}) and write ${rel(out4)}; pass --write to run (once: Part 77 is registered)`); process.exit(0); }
    if (fs.existsSync(out4)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out4)} exists -- the round is run once`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(calIn, "utf8")), data = JSON.parse(fs.readFileSync(dataIn, "utf8")), lp = JSON.parse(fs.readFileSync(p73, "utf8")), loom = { az: P.ACHE55.az, el: P.ACHE55.el, inside: true };
    const placed = P.placeLc4(cal, data, { centre: loom }), s4 = P.lc4Scale(placed.cells), scale = P.gfScale(lp.population.find((p) => p.rv === 0.04).height);
    if (scale !== lp.scale) { console.error("[takeLplc2Population] REFUSED: Part 73's scale does not recompute from its own r/v 40 ms peak"); process.exit(2); }
    const g90 = P.lc4Gain(placed.cells, 90), profile = P.LC4_77.profile.map((th) => ({ theta: th, rel: P.lc4Gain(placed.cells, th) / g90 })), rows = [];
    for (const p of lp.population) {
        const stim = GF.loomStimulus(p.rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 }), lc4Of = P.lc4Component(stim, placed.cells, s4), g = P.gfWithPopulation(p.rv, p.trace, scale, { delay: P.DELAY59, lc4Of });
        let kk = 0; const own = g.t.map((t) => lc4Of(t)); for (let k = 1; k < own.length; k++) if (own[k] > own[kk]) kk = k;
        rows.push({ rv: p.rv, peak: g.peak, achePeak: g.achePeak, lc4Peak: g.t[kk] });
    }
    fs.writeFileSync(out4, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 77", from: [rel(dataIn), rel(calIn), rel(p73)], loom, lc4: placed, s4, scale, delay: P.DELAY59, profile, rows }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(out4)} -- commit it before reading it (--gf --ache --lc4 --read)`);
    process.exit(0);
}
if (cli.flags.has("--lopsided") && cli.flags.has("--gf") && cli.flags.has("--ache") && !cli.flags.has("--calibrated")) {   // PART 73 (registered first): Part 70's per-arm cell at Ache's position, through Part 59's delayed coupling, against the fly
    if (cli.flags.has("--built") || cli.flags.has("--delay") || cli.flags.has("--refit") || cli.flags.has("--knobs") || cli.flags.has("--geometry") || cli.flags.has("--territory") || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --gf --ache --lopsided goes alone (it uses Part 59's delay itself)"); process.exit(2); }
    const outG = path.join(ENG, "brain", "lplc2PopulationGfAcheLopsided.json"), calIn = path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), flyIn = path.join(ENG, "brain", "ache2019Fig4b.json");
    const geoIn = path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), terIn = path.join(ENG, "brain", "lplc2PopulationTerritoryRun.json"), p71 = path.join(ENG, "brain", "lplc2PopulationGfAcheBuilt.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(outG)) { console.error(`[takeLplc2Population] ${rel(outG)} does not exist -- run --gf --ache --lopsided --write and commit it first`); process.exit(2); }
        const g = JSON.parse(fs.readFileSync(outG, "utf8")), fly = JSON.parse(fs.readFileSync(flyIn, "utf8")), eRead = fly.eRead / 1000, old = JSON.parse(fs.readFileSync(p71, "utf8")), ms = (x) => (x * 1000).toFixed(1), f1 = (x) => x.toFixed(1);
        const pf = P.fitPeaks(g.population.map((p) => ({ rv: p.rv, tPeak: p.tPeak }))), of = P.fitPeaks(old.population.map((p) => ({ rv: p.rv, tPeak: p.tPeak })));
        console.log(`[takeLplc2Population] PART 73: the per-arm cell (${["+x", "-x", "+y", "-y"].map((a) => `${a} ${f1(g.cell.arms[a].offset)}/${f1(g.cell.arms[a].radius)}`).join(", ")}; field ${f1(g.cell.field)}); ${g.counted} cells counted about the loom at azimuth ${g.loom.az}, elevation ${g.loom.el}; the population's theta* ${pf.thetaStar === null ? "none" : f1(pf.thetaStar)} degrees (Part 71, the isotropic built cell: ${f1(of.thetaStar)})`);
        const rows = g.rows.map((r) => { const f = fly.points.find((q) => Math.abs(q.rv - r.rv) < 1e-12), o = old.rows.find((q) => q.rv === r.rv); return { rv: r.rv, tGF: r.peak.t, tAche: r.achePeak.t, tFly: f.tPeakMs / 1000, vGF: r.peak.v, t71: o.peak.t }; });
        for (const r of rows) console.log(`  r/v ${(r.rv * 1000).toFixed(0).padStart(2)} ms: the coupled GF peaks at ${ms(r.tGF)} ms (${r.vGF.toFixed(3)} mV; Part 71 ${ms(r.t71)}); Ache's model ${ms(r.tAche)}; THE FLY ${ms(r.tFly)}; the margin ${ms(P.flyMargin(r.tFly, eRead))}`);
        const mean = (k) => rows.reduce((a, r) => a + Math.abs(r[k] - r.tFly), 0) / rows.length, cf = P.fitPeaks(rows.map((r) => ({ rv: r.rv, tPeak: r.tGF })));
        console.log(`  mean |error| against the fly: the coupled GF ${ms(mean("tGF"))} ms, Ache's model ${ms(mean("tAche"))} ms (Part 71: ${ms(mean("t71"))}; Part 60: 15.3); the coupled peaks' fitted theta* ${cf.thetaStar === null ? "none" : f1(cf.thetaStar)} (the fly's 46.3)`);
        console.log(`[takeLplc2Population] READING (against the fly): ${P.readFly57(rows, eRead)}`);
        console.log(`[takeLplc2Population] READING (against Ache's model, Part 44's): ${P.readGf(rows.map((r) => ({ tPop: r.tGF, tAche: r.tAche })))}`);
        console.log(`[takeLplc2Population] READING (closer): ${P.readCloser57(rows)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --ache --lopsided: would build Part 70's per-arm cell from ${rel(geoIn)} and ${rel(terIn)}, run the right population about a loom at azimuth ${P.ACHE55.az}, elevation ${P.ACHE55.el}, couple it with Part 59's ${P.DELAY59 * 1000} ms delay and write ${rel(outG)}; pass --write to run (once: Part 73 is registered)`); process.exit(0); }
    if (fs.existsSync(outG)) { console.error(`[takeLplc2Population] REFUSED: ${rel(outG)} exists -- the round is run once`); process.exit(2); }
    const values = P.lopsidedCell(JSON.parse(fs.readFileSync(geoIn, "utf8")), JSON.parse(fs.readFileSync(terIn, "utf8"))), cell = P.cellOptionsWith(values);
    const cal = JSON.parse(fs.readFileSync(calIn, "utf8")), loom = { az: P.ACHE55.az, el: P.ACHE55.el, inside: true }, placed = P.placeCellsCalibrated(cal, { centre: loom }), population = [];
    for (const rv of P.POP.rvs) { const r = P.runLoom(rv, placed.cells, { cell }), pk = P.peakOf(r, rv); population.push({ rv, k: pk.k, tPeak: pk.tPeak, theta: pk.theta, height: pk.height, inMotion: pk.inMotion, trace: r.trace }); console.log(`[takeLplc2Population] --gf --ache --lopsided r/v ${rv * 1000} ms done`); }
    const scale = P.gfScale(population.find((p) => p.rv === 0.04).height), rows = population.map((p) => { const g = P.gfWithPopulation(p.rv, p.trace, scale, { delay: P.DELAY59 }); return { rv: p.rv, peak: g.peak, achePeak: g.achePeak }; });
    fs.writeFileSync(outG, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 73", from: [rel(geoIn), rel(terIn), rel(calIn)], cell: values, loom, counted: placed.cells.filter((c) => c.counted).length,
        population, scale, delay: P.DELAY59, rows }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(outG)} -- commit it before reading it (--gf --ache --lopsided --read)`);
    process.exit(0);
}
if (cli.flags.has("--lopsided")) {   // PART 70 (registered first): the built cell with each sub-field its own measured offset and radius
    if (!cli.flags.has("--calibrated") || cli.flags.has("--gf") || cli.flags.has("--ache") || cli.flags.has("--knobs") || cli.flags.has("--geometry") || cli.flags.has("--territory") || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --lopsided goes with --calibrated alone, or with --gf --ache alone"); process.exit(2); }
    const outL = path.join(ENG, "brain", "lplc2PopulationLopsidedRun.json"), calIn = path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), geoIn = path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), terIn = path.join(ENG, "brain", "lplc2PopulationTerritoryRun.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const fitOf = (peaks) => P.fitPeaks(peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak })));
    const isoTheta = () => fitOf(JSON.parse(fs.readFileSync(terIn, "utf8")).variants.find((v) => v.name === "opposing").peaks).thetaStar;
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(outL)) { console.error(`[takeLplc2Population] ${rel(outL)} does not exist -- run --calibrated --lopsided --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(outL, "utf8")), iso = isoTheta(), f1 = (x) => x.toFixed(1);
        for (const v of run.variants) {
            const f = fitOf(v.peaks);
            console.log(`[takeLplc2Population] PART 70, the ${v.name} cell: ${["+x", "-x", "+y", "-y"].map((a) => `${a} offset ${f1(v.arms[a].offset)} radius ${f1(v.arms[a].radius)}${v.arms[a].layer ? " (layer " + v.arms[a].layer + ")" : ""}`).join("; ")}; field ${f1(run.field)}`);
            console.log(`  peaks ${v.peaks.map((p) => (p.tPeak * 1000).toFixed(1)).join(", ")} ms; a ${f.a.toFixed(3)}, b ${(f.b * 1000).toFixed(1)} ms, R^2 ${f.r2.toFixed(4)}; theta* ${f.thetaStar === null ? "none" : f1(f.thetaStar)} degrees (the isotropic built cell, Part 68: ${f1(iso)}; the fly's effective 46.3)`);
        }
        const fp = fitOf(run.variants.find((v) => v.name === "per-arm").peaks);
        console.log(`[takeLplc2Population] READING (Part 42's, the per-arm cell): ${P.readPopulation(fp)}`);
        console.log(`[takeLplc2Population] READING (against the isotropic built cell): ${P.readLopsided70(fp, iso)}`);
        console.log(`[takeLplc2Population] READING (against the fly): ${P.readLopsidedFly70(fp)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --calibrated --lopsided: would give each sub-field its own layer's committed offset and radius (${rel(geoIn)}), with Part 68's field (${rel(terIn)}), run Part 50's population with it and with the pairs averaged, and write ${rel(outL)}; pass --write to run (once: Part 70 is registered)`); process.exit(0); }
    if (fs.existsSync(outL)) { console.error(`[takeLplc2Population] REFUSED: ${rel(outL)} exists -- the round is run once`); process.exit(2); }
    const geo = JSON.parse(fs.readFileSync(geoIn, "utf8")), field = P.builtCellValues(geo, JSON.parse(fs.readFileSync(terIn, "utf8"))).field, arms = P.armsFromLayers(geo.model.perLayer);
    const cal = JSON.parse(fs.readFileSync(calIn, "utf8")), placed = P.placeCellsCalibrated(cal), variants = [];
    for (const [name, a] of [["per-arm", arms], ["pair-averaged", P.pairAveraged(arms)]]) {
        const cell = P.cellOptionsWith({ arms: a, field }), peaks = P.POP.rvs.map((rv) => { const r = P.runLoom(rv, placed.cells, { cell }), pk = P.peakOf(r, rv); console.log(`[takeLplc2Population] --lopsided ${name}, r/v ${rv * 1000} ms done`); return { rv, k: pk.k, tPeak: pk.tPeak, theta: pk.theta, height: pk.height, inMotion: pk.inMotion }; });
        variants.push({ name, arms: a, peaks });
    }
    fs.writeFileSync(outL, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 70", from: [rel(geoIn), rel(terIn), rel(calIn)], field, rule: P.LOPS70, counted: placed.cells.filter((c) => c.counted).length, variants }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(outL)} -- commit it before reading it (--calibrated --lopsided --read)`);
    process.exit(0);
}
if (cli.flags.has("--built")) {   // PART 69 (registered first): the connectome-built cell at Ache's position, through Part 59's delayed coupling, against the fly
    if (!(cli.flags.has("--gf") && cli.flags.has("--ache")) || cli.flags.has("--calibrated") || cli.flags.has("--delay") || cli.flags.has("--refit") || cli.values["--side"] !== undefined || cli.values["--eyemap"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --built goes with --gf --ache alone (it uses Part 59's delay itself)"); process.exit(2); }
    const outB = path.join(ENG, "brain", "lplc2PopulationGfAcheBuilt.json"), calIn = path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), flyIn = path.join(ENG, "brain", "ache2019Fig4b.json");
    const geoIn = path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), terIn = path.join(ENG, "brain", "lplc2PopulationTerritoryRun.json"), p60 = path.join(ENG, "brain", "lplc2PopulationGfAcheDelay.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(outB)) { console.error(`[takeLplc2Population] ${rel(outB)} does not exist -- run --gf --ache --built --write and commit it first`); process.exit(2); }
        const g = JSON.parse(fs.readFileSync(outB, "utf8")), fly = JSON.parse(fs.readFileSync(flyIn, "utf8")), eRead = fly.eRead / 1000, old = JSON.parse(fs.readFileSync(p60, "utf8")), ms = (x) => (x * 1000).toFixed(1);
        const pf = P.fitPeaks(g.population.map((p) => ({ rv: p.rv, tPeak: p.tPeak })));
        console.log(`[takeLplc2Population] PART 69: the built cell (offset ${g.cell.offset.toFixed(1)}, radius ${g.cell.radius.toFixed(1)}, field ${g.cell.field.toFixed(1)}); ${g.counted} cells counted about the loom at azimuth ${g.loom.az}, elevation ${g.loom.el}; the population's theta* ${pf.thetaStar === null ? "none" : pf.thetaStar.toFixed(1)} degrees (Part 56, Part 41's cell: 41.3)`);
        const rows = g.rows.map((r) => { const f = fly.points.find((q) => Math.abs(q.rv - r.rv) < 1e-12), o = old.rows.find((q) => q.rv === r.rv); return { rv: r.rv, tGF: r.peak.t, tAche: r.achePeak.t, tFly: f.tPeakMs / 1000, vGF: r.peak.v, t60: o.peak.t }; });
        for (const r of rows) console.log(`  r/v ${(r.rv * 1000).toFixed(0).padStart(2)} ms: the coupled GF peaks at ${ms(r.tGF)} ms (${r.vGF.toFixed(3)} mV; Part 60 ${ms(r.t60)}); Ache's model ${ms(r.tAche)}; THE FLY ${ms(r.tFly)}; the margin ${ms(P.flyMargin(r.tFly, eRead))}`);
        const mean = (k) => rows.reduce((a, r) => a + Math.abs(r[k] - r.tFly), 0) / rows.length, cf = P.fitPeaks(rows.map((r) => ({ rv: r.rv, tPeak: r.tGF })));
        console.log(`  mean |error| against the fly: the coupled GF ${ms(mean("tGF"))} ms, Ache's model ${ms(mean("tAche"))} ms (Part 60: 15.3); the coupled peaks' fitted theta* ${cf.thetaStar === null ? "none" : cf.thetaStar.toFixed(1)} (the fly's 46.3)`);
        console.log(`[takeLplc2Population] READING (against the fly): ${P.readFly57(rows, eRead)}`);
        console.log(`[takeLplc2Population] READING (against Ache's model, Part 44's): ${P.readGf(rows.map((r) => ({ tPop: r.tGF, tAche: r.tAche })))}`);
        console.log(`[takeLplc2Population] READING (closer): ${P.readCloser57(rows)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --ache --built: would build the cell from ${rel(geoIn)} and ${rel(terIn)}, run the right population about a loom at azimuth ${P.ACHE55.az}, elevation ${P.ACHE55.el}, couple it with Part 59's ${P.DELAY59 * 1000} ms delay and write ${rel(outB)}; pass --write to run (once: Part 69 is registered)`); process.exit(0); }
    if (fs.existsSync(outB)) { console.error(`[takeLplc2Population] REFUSED: ${rel(outB)} exists -- the round is run once`); process.exit(2); }
    const values = P.builtCellValues(JSON.parse(fs.readFileSync(geoIn, "utf8")), JSON.parse(fs.readFileSync(terIn, "utf8"))), cell = P.cellOptionsWith(values);
    const cal = JSON.parse(fs.readFileSync(calIn, "utf8")), loom = { az: P.ACHE55.az, el: P.ACHE55.el, inside: true }, placed = P.placeCellsCalibrated(cal, { centre: loom }), population = [];
    for (const rv of P.POP.rvs) { const r = P.runLoom(rv, placed.cells, { cell }), pk = P.peakOf(r, rv); population.push({ rv, k: pk.k, tPeak: pk.tPeak, theta: pk.theta, height: pk.height, inMotion: pk.inMotion, trace: r.trace }); console.log(`[takeLplc2Population] --built r/v ${rv * 1000} ms done`); }
    const scale = P.gfScale(population.find((p) => p.rv === 0.04).height), rows = population.map((p) => { const g = P.gfWithPopulation(p.rv, p.trace, scale, { delay: P.DELAY59 }); return { rv: p.rv, peak: g.peak, achePeak: g.achePeak }; });
    fs.writeFileSync(outB, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 69", from: [rel(geoIn), rel(terIn), rel(calIn)], cell: values, loom, counted: placed.cells.filter((c) => c.counted).length,
        population, scale, delay: P.DELAY59, rows }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(outB)} -- commit it before reading it (--gf --ache --built --read)`);
    process.exit(0);
}
if (cli.flags.has("--territory")) {   // PART 67 (registered first): the inhibitory territory from the connectome, two variants
    if (!cli.flags.has("--calibrated") || cli.flags.has("--gf") || cli.flags.has("--ache") || cli.flags.has("--knobs") || cli.flags.has("--geometry") || cli.values["--side"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --territory goes with --calibrated alone (and --eyemap to write)"); process.exit(2); }
    const outT = path.join(ENG, "brain", "lplc2PopulationTerritoryRun.json"), calIn = path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), ownIn = path.join(ENG, "vendor", "male-cns", "lplc2-lop-subfields.json"), lpiIn = path.join(ENG, "vendor", "male-cns", "lplc2-lpi-inputs.json"), geoIn = path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), T7 = P.TERR67;
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const fitOf = (peaks) => P.fitPeaks(peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak })));
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(outT)) { console.error(`[takeLplc2Population] ${rel(outT)} does not exist -- run --calibrated --territory --eyemap <json> --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(outT, "utf8")), f1 = (x) => (x === null || x === undefined ? "n/a" : x.toFixed(1));
        for (const v of run.variants) {
            const m = v.model, tw = {}; for (const c of v.cells) if (c.field) for (const [t, w] of Object.entries(c.field.byType)) tw[t] = (tw[t] || 0) + w;
            const tot = Object.values(tw).reduce((a, b) => a + b, 0);
            console.log(`[takeLplc2Population] PART 67, the ${v.name} set: the field median ${f1(m.field)} degrees over ${m.cells} cells (${m.left} left out; 10th-90th percentile ${f1(m.p10)}-${f1(m.p90)}); cut by the window: ${m.cut}; Part 19 used 30`);
            console.log(`  the weight by type: ${Object.entries(tw).sort((a, b) => b[1] - a[1]).map(([t, w]) => `${t} ${(100 * w / tot).toFixed(1)} %`).join(", ")}`);
            const f = fitOf(v.peaks);
            console.log(`  the population (offset ${f1(run.geometry.offset)}, radius ${f1(run.geometry.radius)}, field ${f1(m.field)}): peaks ${v.peaks.map((p) => (p.tPeak * 1000).toFixed(1)).join(", ")} ms; a ${f.a.toFixed(3)}, b ${(f.b * 1000).toFixed(1)} ms, R^2 ${f.r2.toFixed(4)}; theta* ${f.thetaStar === null ? "none" : f.thetaStar.toFixed(1)} degrees (Part 66 at field 30: 36.8; the fly's effective 46.3)`);
        }
        console.log(`  LPi sites outside the map (each counted once per cell that uses it): ${run.variants[0].cells.reduce((a, c) => a + (c.field ? c.field.outsideSites : 0), 0)}`);
        const fo = fitOf(run.variants.find((v) => v.name === "opposing").peaks);
        console.log(`[takeLplc2Population] READING (Part 42's, the radially opposing field): ${P.readPopulation(fo)}`);
        console.log(`[takeLplc2Population] READING (against the fly, the radially opposing field): ${P.readTerritory67(fo)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --calibrated --territory: would take ${rel(lpiIn)}'s LPi sites into degrees through Part 48's right fit and Zhao's map (--eyemap, outside this repository), measure each right LPLC2's field (radially opposing: ${T7.opposing.join(", ")}; and every LPi), run Part 50's population with Part 66's geometry and each field, and write ${rel(outT)}; pass --write --eyemap <json> (once: Part 67 is registered)`); process.exit(0); }
    const em = cli.values["--eyemap"];
    if (!em) { console.error("[takeLplc2Population] REFUSED: --territory --write needs --eyemap <json> (tools/flyEyemapRead.py's output, outside this repository)"); process.exit(2); }
    const emReal = fs.realpathSync(path.resolve(em)), root = fs.realpathSync(path.resolve(ENG, ".."));
    if (insideRoot(emReal, root)) { console.error(`[takeLplc2Population] REFUSED: --eyemap ${em} is inside this repository; Zhao's values are kept outside it (Part 46)`); process.exit(2); }
    if (fs.existsSync(outT)) { console.error(`[takeLplc2Population] REFUSED: ${rel(outT)} exists -- the round is run once`); process.exit(2); }
    const C = await import("../../brain/flyLatticeCalibration.mjs"), eyemap = JSON.parse(fs.readFileSync(emReal, "utf8"));
    if (eyemap.commit !== C.CAL.eyemapCommit) { console.error(`[takeLplc2Population] REFUSED: the map is from commit ${eyemap.commit}, Part 46 names ${C.CAL.eyemapCommit}`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(calIn, "utf8")), lm = JSON.parse(fs.readFileSync(path.join(ENG, "vendor", "male-cns", "eye-lattice-landmarks.json"), "utf8")), map = C.makeMap(eyemap.columns);
    const A = C.alignSide48(lm.mi1Columns.R, lm.draColumns.R, map), rec = cal.sides.R.fit;
    if (!A.fit || A.fit.g !== rec.g || A.fit.t[0] !== rec.t[0] || A.fit.t[1] !== rec.t[1]) { console.error(`[takeLplc2Population] REFUSED: the recomputed right fit (territory) is not Part 48's recorded ${rec.g} + (${rec.t})`); process.exit(2); }
    const memo = new Map(), dirOf = (x, y) => { const k = x + "," + y; if (!memo.has(k)) { const d = C.directionAt(map, C.mapPoint(A.T, C.conv(A, [x, y]))); memo.set(k, { dir: d.dir, inside: d.inside }); } return memo.get(k); };
    const own = JSON.parse(fs.readFileSync(ownIn, "utf8")), lpi = JSON.parse(fs.readFileSync(lpiIn, "utf8")), geo = JSON.parse(fs.readFileSync(geoIn, "utf8")).model, lpiById = {};
    for (const c of lpi.lpi) lpiById[c.bodyId] = c;
    const partnersOf = {}; for (const [l, j, t, w] of lpi.partners) (partnersOf[l] = partnersOf[l] || []).push({ lpi: j, type: t, w });
    const placed = P.placeCellsCalibrated(cal), variants = [];
    for (const [name, types] of [["opposing", T7.opposing], ["all", null]]) {
        const cells = own.cells.map((c) => ({ bodyId: c.bodyId, field: P.territoryField(c.counts, partnersOf[c.bodyId] || [], lpiById, dirOf, types) })), model = P.modelTerritory(cells.map((c) => c.field));
        const cell = P.cellOptionsWith({ offset: geo.offset, radius: geo.radius, field: model.field });
        const peaks = P.POP.rvs.map((rv) => { const r = P.runLoom(rv, placed.cells, { cell }), pk = P.peakOf(r, rv); console.log(`[takeLplc2Population] --territory ${name}, r/v ${rv * 1000} ms done`); return { rv, k: pk.k, tPeak: pk.tPeak, theta: pk.theta, height: pk.height, inMotion: pk.inMotion }; });
        variants.push({ name, types, model, cells, peaks });
    }
    fs.writeFileSync(outT, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 67", from: [rel(calIn), rel(ownIn), rel(lpiIn), rel(geoIn)], rightFit: { g: A.fit.g, t: A.fit.t }, rule: T7,
        geometry: { offset: geo.offset, radius: geo.radius }, counted: placed.cells.filter((c) => c.counted).length, variants }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(outT)} -- commit it before reading it (--calibrated --territory --read)`);
    process.exit(0);
}
if (cli.flags.has("--geometry")) {   // PART 65 (registered first): the sub-field geometry from the connectome in calibrated degrees, two variants
    if (!cli.flags.has("--calibrated") || cli.flags.has("--gf") || cli.flags.has("--ache") || cli.flags.has("--knobs") || cli.values["--side"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --geometry goes with --calibrated alone (and --eyemap to write)"); process.exit(2); }
    const outG = path.join(ENG, "brain", "lplc2PopulationGeometryRun.json"), calIn = path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), subIn = path.join(ENG, "vendor", "male-cns", "lplc2-lop-subfields.json"), G5 = P.GEOM65;
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const fitOf = (peaks) => P.fitPeaks(peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak })));
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(outG)) { console.error(`[takeLplc2Population] ${rel(outG)} does not exist -- run --calibrated --geometry --eyemap <json> --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(outG, "utf8")), m = run.model, f1 = (x) => (x === null || x === undefined ? "n/a" : x.toFixed(1));
        console.log(`[takeLplc2Population] PART 65: ${run.cells.length} cells, ${m.layersUsed} sub-fields used; median offset ${f1(m.offset)} degrees, median RMS ${f1(m.rms)}, so radius ${f1(m.radius)} (sqrt 2 rule) or ${f1(m.radiusRms)} (RMS rule); Part 5 had 10 and 15; cut by the window: ${m.cutByWindow} / ${m.cutByWindowRms}`);
        for (const L of [1, 2, 3, 4]) { const q = m.perLayer[L]; console.log(`  layer ${L}: ${q ? `${q.n} cells, offset ${f1(q.offset)}, RMS ${f1(q.rms)}, the offset along azimuth ${f1(q.east)} and elevation ${f1(q.north)}` : "none"}`); }
        console.log(`  sites outside the map: ${run.cells.reduce((a, c) => a + c.outsideSites, 0)} of ${run.cells.reduce((a, c) => a + c.sites, 0)}`);
        for (const v of run.variants) {
            const f = fitOf(v.peaks);
            console.log(`[takeLplc2Population] the ${v.name} variant (offset ${f1(v.offset)}, radius ${f1(v.radius)}): peaks ${v.peaks.map((p) => (p.tPeak * 1000).toFixed(1)).join(", ")} ms; a ${f.a.toFixed(3)}, b ${(f.b * 1000).toFixed(1)} ms, R^2 ${f.r2.toFixed(4)}; theta* ${f.thetaStar === null ? "none" : f.thetaStar.toFixed(1)} degrees (Part 51: 38.5; the fly's effective 46.3)`);
        }
        const fs2 = fitOf(run.variants.find((v) => v.name === "sqrt2").peaks);
        console.log(`[takeLplc2Population] READING (Part 42's, the sqrt 2 variant): ${P.readPopulation(fs2)}`);
        console.log(`[takeLplc2Population] READING (against the fly, the sqrt 2 variant): ${P.readGeometry65(fs2)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --calibrated --geometry: would take ${rel(subIn)} into degrees through Part 48's right fit and Zhao's map (--eyemap, outside this repository), make the model's offset and radius (sqrt 2 and RMS rules), run Part 50's population with each and write ${rel(outG)}; pass --write --eyemap <json> (once: Part 65 is registered)`); process.exit(0); }
    const em = cli.values["--eyemap"];
    if (!em) { console.error("[takeLplc2Population] REFUSED: --geometry --write needs --eyemap <json> (tools/flyEyemapRead.py's output, outside this repository)"); process.exit(2); }
    const emReal = fs.realpathSync(path.resolve(em)), root = fs.realpathSync(path.resolve(ENG, ".."));
    if (insideRoot(emReal, root)) { console.error(`[takeLplc2Population] REFUSED: --eyemap ${em} is inside this repository; Zhao's values are kept outside it (Part 46)`); process.exit(2); }
    if (fs.existsSync(outG)) { console.error(`[takeLplc2Population] REFUSED: ${rel(outG)} exists -- the round is run once`); process.exit(2); }
    const C = await import("../../brain/flyLatticeCalibration.mjs"), eyemap = JSON.parse(fs.readFileSync(emReal, "utf8"));
    if (eyemap.commit !== C.CAL.eyemapCommit) { console.error(`[takeLplc2Population] REFUSED: the map is from commit ${eyemap.commit}, Part 46 names ${C.CAL.eyemapCommit}`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(calIn, "utf8")), lm = JSON.parse(fs.readFileSync(path.join(ENG, "vendor", "male-cns", "eye-lattice-landmarks.json"), "utf8")), map = C.makeMap(eyemap.columns);
    const A = C.alignSide48(lm.mi1Columns.R, lm.draColumns.R, map), rec = cal.sides.R.fit;
    if (!A.fit || A.fit.g !== rec.g || A.fit.t[0] !== rec.t[0] || A.fit.t[1] !== rec.t[1]) { console.error(`[takeLplc2Population] REFUSED: the recomputed right fit is not Part 48's recorded ${rec.g} + (${rec.t})`); process.exit(2); }
    const memo = new Map(), dirOf = (x, y) => { const k = x + "," + y; if (!memo.has(k)) { const d = C.directionAt(map, C.mapPoint(A.T, C.conv(A, [x, y]))); memo.set(k, { dir: d.dir, inside: d.inside }); } return memo.get(k); };
    const sub = JSON.parse(fs.readFileSync(subIn, "utf8")), cells = sub.cells.map((c) => ({ bodyId: c.bodyId, ...P.subfieldGeometry(c.counts, dirOf) })), model = P.modelGeometry(cells);
    const placed = P.placeCellsCalibrated(cal), variants = [];
    for (const [name, radius] of [["sqrt2", model.radius], ["rms", model.radiusRms]]) {
        const cell = P.cellOptionsWith({ offset: model.offset, radius }), peaks = P.POP.rvs.map((rv) => { const r = P.runLoom(rv, placed.cells, { cell }), pk = P.peakOf(r, rv); console.log(`[takeLplc2Population] --geometry ${name}, r/v ${rv * 1000} ms done`); return { rv, k: pk.k, tPeak: pk.tPeak, theta: pk.theta, height: pk.height, inMotion: pk.inMotion }; });
        variants.push({ name, offset: model.offset, radius, peaks });
    }
    fs.writeFileSync(outG, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 65", from: [rel(calIn), rel(subIn)], rightFit: { g: A.fit.g, t: A.fit.t }, rule: G5, counted: placed.cells.filter((c) => c.counted).length, model, cells, variants }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(outG)} -- commit it before reading it (--calibrated --geometry --read)`);
    process.exit(0);
}
if (cli.flags.has("--knobs")) {   // PART 63 (registered first): the knobs check on Part 50's population
    if (!cli.flags.has("--calibrated") || cli.flags.has("--gf") || cli.flags.has("--ache") || cli.values["--side"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --knobs goes with --calibrated alone (Part 50's right population, the loom centred)"); process.exit(2); }
    const outK = path.join(ENG, "brain", "lplc2PopulationKnobs.json"), calIn = path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), ref51 = path.join(ENG, "brain", "lplc2PopulationCalibratedRun.json"), K6 = P.KNOBS63;
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const fitOf = (peaks) => P.fitPeaks(peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak })));
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(outK)) { console.error(`[takeLplc2Population] ${rel(outK)} does not exist -- run --calibrated --knobs --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(outK, "utf8")), base = fitOf(run.baseline.peaks), es = {};
        console.log(`[takeLplc2Population] PART 63: the baseline (Part 51 reproduced: ${run.baseline.reproduced}) theta* ${base.thetaStar.toFixed(1)} degrees; ${run.counted} cells counted`);
        for (const k of Object.keys(K6.knobs)) {
            const [lo, hi] = K6.factors.map((f) => run.settings.find((x) => x.knob === k && x.factor === f)), fl = fitOf(lo.peaks), fh = fitOf(hi.peaks);
            es[k] = P.knobsElasticity(fl.thetaStar, fh.thetaStar);
            const nearFly = [fl, fh].map((f) => f.thetaStar !== null && Math.abs(f.thetaStar - K6.fly) <= K6.near);
            console.log(`  ${k.padEnd(17)} (${K6.knobs[k]}): x0.75 theta* ${fl.thetaStar === null ? "none" : fl.thetaStar.toFixed(1)} (R^2 ${fl.r2.toFixed(4)}, ${P.readPopulation(fl)}); x1.25 theta* ${fh.thetaStar === null ? "none" : fh.thetaStar.toFixed(1)} (R^2 ${fh.r2.toFixed(4)}, ${P.readPopulation(fh)}); elasticity ${es[k] === null ? "undefined" : es[k].toFixed(3)}${nearFly.some(Boolean) ? "; WITHIN 5 OF THE FLY'S 46.3 at " + K6.factors.filter((_, i) => nearFly[i]).join(" and ") : ""}`);
        }
        console.log(`[takeLplc2Population] READING: ${P.readKnobs63(es)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --calibrated --knobs: would re-run Part 50's population (it must reproduce ${rel(ref51)}), then each of ${Object.keys(K6.knobs).join(", ")} at x${K6.factors.join(" and x")}, and write ${rel(outK)}; pass --write to run (once: Part 63 is registered)`); process.exit(0); }
    if (fs.existsSync(outK)) { console.error(`[takeLplc2Population] REFUSED: ${rel(outK)} exists -- the check is run once`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(calIn, "utf8")), placed = P.placeCellsCalibrated(cal), r51 = JSON.parse(fs.readFileSync(ref51, "utf8"));
    const runSet = (cell, layer1, label) => P.POP.rvs.map((rv) => { const r = P.runLoom(rv, placed.cells, { cell, layer1 }), pk = P.peakOf(r, rv); console.log(`[takeLplc2Population] --knobs ${label}, r/v ${rv * 1000} ms done`); return { rv, k: pk.k, tPeak: pk.tPeak, theta: pk.theta, height: pk.height, inMotion: pk.inMotion }; });
    const basePeaks = runSet(null, null, "baseline"), reproduced = basePeaks.every((p, i) => p.k === r51.peaks[i].k && p.height === r51.peaks[i].height);
    if (!reproduced) { console.error("[takeLplc2Population] STOPPED: the baseline does not reproduce Part 51's committed peaks (Part 63 requires it); nothing written"); process.exit(2); }
    const settings = [];
    for (const k of Object.keys(K6.knobs)) for (const f of K6.factors) {
        const val = K6.knobs[k] * f, isCell = K6.cellKnobs.includes(k);
        settings.push({ knob: k, factor: f, value: val, peaks: runSet(isCell ? P.cellOptionsWith({ [k]: val }) : null, isCell ? null : { [k]: val }, `${k} x${f}`) });
    }
    fs.writeFileSync(outK, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 63", from: rel(calIn), knobs: K6, counted: placed.cells.filter((c) => c.counted).length, baseline: { reproduced, peaks: basePeaks }, settings }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(outK)} -- commit it before reading it (--calibrated --knobs --read)`);
    process.exit(0);
}
if (cli.flags.has("--refit")) {   // PART 61 (registered first): the two excitatory weights refitted, leave one out, both models
    if (!(cli.flags.has("--gf") && cli.flags.has("--ache")) || cli.flags.has("--calibrated") || cli.flags.has("--delay")) { console.error("[takeLplc2Population] REFUSED: --refit goes with --gf --ache alone (it uses Part 59's delay itself)"); process.exit(2); }
    const inA = path.join(ENG, "brain", "lplc2PopulationAcheRun.json"), flyIn = path.join(ENG, "brain", "ache2019Fig4b.json"), outR = path.join(ENG, "brain", "lplc2PopulationGfAcheRefit.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    const fly = JSON.parse(fs.readFileSync(flyIn, "utf8")), tFly = fly.points.map((q) => q.tPeakMs / 1000), ms = (x) => (x * 1000).toFixed(1);
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(outR)) { console.error(`[takeLplc2Population] ${rel(outR)} does not exist -- run --gf --ache --refit --write and commit it first`); process.exit(2); }
        const g = JSON.parse(fs.readFileSync(outR, "utf8"));
        for (const [name, m] of [["THE POPULATION MODEL (Part 59's delayed coupling)", g.population], ["ACHE'S MODEL", g.ache]]) {
            console.log(`[takeLplc2Population] PART 61, ${name}: fitted on all four, W_LPLC2 ${m.all.wL.toFixed(2)}, W_LC4 ${m.all.wC.toFixed(2)}, peaks ${m.all.peaks.map(ms).join(", ")} ms (the fly ${tFly.map(ms).join(", ")})`);
            for (const f of m.folds) console.log(`  held out r/v ${g.rvs[f.held] * 1000} ms: fitted on the other three W_LPLC2 ${f.wL.toFixed(2)}, W_LC4 ${f.wC.toFixed(2)}; predicted ${ms(f.tHeld)} ms, the fly ${ms(tFly[f.held])}, error ${ms(f.err)} (margin ${ms(P.flyMargin(tFly[f.held], fly.eRead / 1000))})`);
            console.log(`  mean held-out |error| ${ms(m.folds.reduce((s, f) => s + Math.abs(f.err), 0) / m.folds.length)} ms; by the same margin: ${P.readRefit61(m.folds, tFly, fly.eRead / 1000)}`);
        }
        console.log(`[takeLplc2Population] READING (the population model, held out, against the fly): ${P.readRefit61(g.population.folds, tFly, fly.eRead / 1000)}`);
        console.log(`[takeLplc2Population] READING (against Ache's refitted model, held out): ${P.readCloserHeldOut(g.population.folds, g.ache.folds)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --ache --refit: would refit W_LPLC2 and W_LC4 (0 to 4 by 0.05) to ${rel(flyIn)}, leave one out, for Part 59's delayed coupling (${rel(inA)}) and for Ache's model, and write ${rel(outR)}; pass --write to run (once: Part 61 is registered)`); process.exit(0); }
    if (fs.existsSync(outR)) { console.error(`[takeLplc2Population] REFUSED: ${rel(outR)} exists -- the round is run once`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(inA, "utf8")), pos = run.positions.find((q) => q.centre.el === P.ACHE55.el), p40 = pos.peaks.find((p) => p.rv === 0.04), scale = P.gfScale(p40.height);
    const rvs = pos.peaks.map((p) => p.rv);
    if (JSON.stringify(rvs) !== JSON.stringify(fly.points.map((q) => q.rv))) { console.error("[takeLplc2Population] REFUSED: the population's r/v and the fly's differ"); process.exit(2); }
    const pop = P.peakTable(pos.peaks.map((p) => P.gfParts(p.rv, p.trace, scale, { delay: P.DELAY59 }))), ach = P.peakTable(pos.peaks.map((p) => P.gfParts(p.rv, p.trace, scale, { source: "ache" })));
    fs.writeFileSync(outR, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 61", from: [rel(inA), rel(flyIn)], scale, delay: P.DELAY59, grid: P.REFIT61, rvs,
        population: P.looRefit(pop, tFly), ache: P.looRefit(ach, tFly) }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(outR)} -- commit it before reading it (--gf --ache --refit --read)`);
    process.exit(0);
}
if (cli.flags.has("--delay") && !(cli.flags.has("--gf") && cli.flags.has("--ache") && !cli.flags.has("--calibrated"))) { console.error("[takeLplc2Population] REFUSED: --delay goes with --gf --ache (Part 59)"); process.exit(2); }
if (cli.flags.has("--gf") && cli.flags.has("--ache") && !cli.flags.has("--calibrated")) {   // PART 57 (registered first): Part 44's coupling on Part 56's elevation-11 traces, against the fly
    const D = cli.flags.has("--delay"), delay = D ? P.DELAY59 : 0, part = D ? "59" : "57";   // PART 59: --delay, Ache's measured d1 on the population's term
    const inA = path.join(ENG, "brain", "lplc2PopulationAcheRun.json"), flyIn = path.join(ENG, "brain", "ache2019Fig4b.json"), outA = path.join(ENG, "brain", D ? "lplc2PopulationGfAcheDelay.json" : "lplc2PopulationGfAche.json");
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(outA)) { console.error(`[takeLplc2Population] ${rel(outA)} does not exist -- run --gf --ache --write and commit it first`); process.exit(2); }
        const g = JSON.parse(fs.readFileSync(outA, "utf8")), fly = JSON.parse(fs.readFileSync(flyIn, "utf8")), eRead = fly.eRead / 1000;
        const rows = g.rows.map((r) => { const f = fly.points.find((q) => Math.abs(q.rv - r.rv) < 1e-12); return { rv: r.rv, tGF: r.peak.t, tAche: r.achePeak.t, tFly: f.tPeakMs / 1000, vGF: r.peak.v, vAche: r.achePeak.v }; });
        console.log(`[takeLplc2Population] PART ${part}: the scale s = ${g.scale.toPrecision(4)} mV per unit (the elevation-11 population's r/v 40 ms peak made Ache's C2); the population's term delayed ${((g.delay || 0) * 1000).toFixed(1)} ms; the fly's read error ${fly.eRead} ms`);
        const flyM = (r) => P.flyMargin(r.tFly, eRead);
        for (const r of rows) console.log(`  r/v ${(r.rv * 1000).toFixed(0).padStart(2)} ms: the coupled GF peaks at ${(r.tGF * 1000).toFixed(1)} ms (${r.vGF.toFixed(3)} mV); Ache's model ${(r.tAche * 1000).toFixed(1)} ms; THE FLY ${(r.tFly * 1000).toFixed(1)} ms; the margin ${(flyM(r) * 1000).toFixed(1)} ms`);
        const mean = (k) => rows.reduce((s, r) => s + Math.abs(r[k] - r.tFly), 0) / rows.length;
        console.log(`  mean |error| against the fly: the coupled GF ${(mean("tGF") * 1000).toFixed(1)} ms, Ache's model ${(mean("tAche") * 1000).toFixed(1)} ms`);
        console.log(`[takeLplc2Population] READING (against the fly): ${P.readFly57(rows, eRead)}`);
        console.log(`[takeLplc2Population] READING (against Ache's model, Part 44's): ${P.readGf(rows.map((r) => ({ tPop: r.tGF, tAche: r.tAche })))}`);
        console.log(`[takeLplc2Population] READING (closer): ${P.readCloser57(rows)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf --ache${D ? " --delay" : ""}: would put Part 56's elevation-11 traces (${rel(inA)})${D ? `, delayed ${delay * 1000} ms,` : ""} in place of Ache's V_LPLC2 and write ${rel(outA)}; read against ${rel(flyIn)}; pass --write to run (once: Part ${part} is registered)`); process.exit(0); }
    if (fs.existsSync(outA)) { console.error(`[takeLplc2Population] REFUSED: ${rel(outA)} exists -- the round is run once`); process.exit(2); }
    if (!fs.existsSync(flyIn)) { console.error(`[takeLplc2Population] REFUSED: ${rel(flyIn)} (the fly's values, committed first) is needed`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(inA, "utf8")), pos = run.positions.find((q) => q.centre.el === P.ACHE55.el);
    if (!pos) { console.error(`[takeLplc2Population] REFUSED: no elevation-${P.ACHE55.el} position in ${rel(inA)}`); process.exit(2); }
    const p40 = pos.peaks.find((p) => p.rv === 0.04), scale = P.gfScale(p40.height), rows = [];
    for (const p of pos.peaks) { const g = P.gfWithPopulation(p.rv, p.trace, scale, { delay }); rows.push({ rv: p.rv, peak: g.peak, achePeak: g.achePeak, t: g.t, v: g.v, ache: g.ache.v }); }
    fs.writeFileSync(outA, JSON.stringify({ schema: 1, registered: `brain/FLY_RETINOTOPY_RF_WIP.md Part ${part}`, from: rel(inA), elevation: P.ACHE55.el, scale, delay, reading: { gf: P.GF_READING, fly: P.FLY57 }, rows }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(outA)} -- commit it before reading it (--gf --ache --read)`);
    process.exit(0);
}
if (cli.flags.has("--ache") && !cli.flags.has("--calibrated")) { console.error("[takeLplc2Population] REFUSED: --ache goes with --calibrated (or with --gf for Part 57)"); process.exit(2); }
if (cli.flags.has("--ache")) {   // PART 55 (registered first): the right population with the loom at Ache's position, at three elevations
    const acheOut = path.join(ENG, "brain", "lplc2PopulationAcheRun.json"), calIn = path.join(ENG, "brain", "flyLatticeCalibration48Run.json"), A5 = P.ACHE55;
    if (cli.values["--side"] === "L" || cli.values["--eyemap"] !== undefined) { console.error("[takeLplc2Population] REFUSED: --ache is the right side's (Ache's disc was on the right) and needs no --eyemap"); process.exit(2); }
    if (cli.flags.has("--gf")) { console.error("[takeLplc2Population] REFUSED: --calibrated and --gf together (Part 55 registered no Giant Fiber coupling)"); process.exit(2); }
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(acheOut)) { console.error(`[takeLplc2Population] ${rel(acheOut)} does not exist -- run --calibrated --ache --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(acheOut, "utf8")), fits = run.positions.map((q) => P.fitPeaks(q.peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak }))));
        run.positions.forEach((q, i) => {
            const f = fits[i];
            console.log(`[takeLplc2Population] PART 55, THE LOOM AT AZIMUTH ${q.centre.az}, ELEVATION ${q.centre.el}: ${q.cells.length} cells placed, ${q.counted} counted within 75 degrees of it (the centred loom: 87)`);
            for (const p of q.peaks) console.log(`  r/v ${(p.rv * 1000).toFixed(0).padStart(2)} ms: peak at ${(p.tPeak * 1000).toFixed(1)} ms from contact, the disc ${p.theta.toFixed(1)} degrees, height ${p.height.toPrecision(4)}${p.inMotion ? "" : " (in a hold)"}`);
            console.log(`  the fit: a ${f.a.toFixed(3)}, b ${(f.b * 1000).toFixed(1)} ms, R^2 ${f.r2.toFixed(4)}; theta* ${f.thetaStar === null ? "none (a >= 0)" : f.thetaStar.toFixed(1) + " degrees"} (centred: 38.5, 10.1 ms); Part 42's reading here: ${P.readPopulation(f)}`);
        });
        const i11 = run.positions.findIndex((q) => q.centre.el === A5.el);
        console.log(`[takeLplc2Population] READING (Part 42's, at Ache's elevation ${A5.el}): ${P.readPopulation(fits[i11])}`);
        console.log(`[takeLplc2Population] READING (the size against the centred loom, at ${A5.el}): ${P.readSize55(fits[i11])}`);
        console.log(`[takeLplc2Population] READING (across elevations ${A5.elevations.join(", ")}): ${P.readPitch55(fits)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --calibrated --ache: would place the right LPLC2 cells (${rel(calIn)}) about a loom at azimuth ${A5.az}, elevations ${A5.elevations.join(", ")}, run Part 42's looms at each and write ${rel(acheOut)}; pass --write to run (once: Part 55 is registered)`); process.exit(0); }
    if (fs.existsSync(acheOut)) { console.error(`[takeLplc2Population] REFUSED: ${rel(acheOut)} exists -- the round is run once`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(calIn, "utf8")), positions = [];
    for (const el of A5.elevations) {
        const centre = { az: A5.az, el, inside: true }, placed = P.placeCellsCalibrated(cal, { centre }), peaks = [];
        for (const rv of P.POP.rvs) { const r = P.runLoom(rv, placed.cells), pk = P.peakOf(r, rv); peaks.push({ rv, ...pk, trace: r.trace }); console.log(`[takeLplc2Population] --ache elevation ${el}, r/v ${rv * 1000} ms done`); }
        positions.push({ centre, cells: placed.cells, outside: placed.outside, counted: placed.cells.filter((c) => c.counted).length, peaks });
    }
    fs.writeFileSync(acheOut, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 55", from: rel(calIn), ache: A5, pop: P.POP, reading: P.READING, positions }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(acheOut)} -- commit it before reading it (--calibrated --ache --read)`);
    process.exit(0);
}
if (cli.flags.has("--calibrated") && cli.values["--side"] === "L") {   // PART 52 (registered first): the left population at its calibrated angles
    const leftOut = path.join(ENG, "brain", "lplc2PopulationCalibratedLeftRun.json"), calIn = path.join(ENG, "brain", "flyLatticeCalibration48Run.json");
    if (cli.flags.has("--gf")) { console.error("[takeLplc2Population] REFUSED: --calibrated and --gf together (Part 52 registered no Giant Fiber coupling)"); process.exit(2); }
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(leftOut)) { console.error(`[takeLplc2Population] ${rel(leftOut)} does not exist -- run --calibrated --side L --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(leftOut, "utf8")), fit = P.fitPeaks(run.peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak })));
        console.log(`[takeLplc2Population] PART 52 (LEFT): the centre at azimuth ${run.centre.az.toFixed(1)}, elevation ${run.centre.el.toFixed(1)} degrees; ${run.cells.length} cells placed (${run.outside.length} outside the map), ${run.counted} counted (the right: 87)`);
        for (const p of run.peaks) console.log(`  r/v ${(p.rv * 1000).toFixed(0).padStart(2)} ms: peak at ${(p.tPeak * 1000).toFixed(1)} ms from contact, the disc ${p.theta.toFixed(1)} degrees, height ${p.height.toPrecision(4)}${p.inMotion ? "" : " (in a hold)"}`);
        console.log(`  the fit t_peak = a (r/v) + b: a ${fit.a.toFixed(3)}, b ${(fit.b * 1000).toFixed(1)} ms, R^2 ${fit.r2.toFixed(4)}; theta* ${fit.thetaStar === null ? "none (a >= 0)" : fit.thetaStar.toFixed(1) + " degrees"}; delay ${(fit.delay * 1000).toFixed(1)} ms (the right: 38.5 degrees, 10.1 ms; Part 43: 38.2, 11.3)`);
        console.log(`[takeLplc2Population] READING (Part 42's): ${P.readPopulation(fit)}`);
        console.log(`[takeLplc2Population] READING (the size against Part 43): ${P.readSize50(fit)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --calibrated --side L: would recompute Part 48's left fit from Zhao's map (--eyemap, outside this repository) for the left centre, place the left LPLC2 cells at their calibrated angles (${rel(calIn)}), run Part 42's looms and write ${rel(leftOut)}; pass --write --eyemap <json> to run (once: Part 52 is registered)`); process.exit(0); }
    const em = cli.values["--eyemap"];
    if (!em) { console.error("[takeLplc2Population] REFUSED: --side L --write needs --eyemap <json> (tools/flyEyemapRead.py's output, outside this repository) for the left centre"); process.exit(2); }
    const emReal = fs.realpathSync(path.resolve(em)), root = fs.realpathSync(path.resolve(ENG, ".."));
    if (insideRoot(emReal, root)) { console.error(`[takeLplc2Population] REFUSED: --eyemap ${em} is inside this repository; Zhao's values are kept outside it (Part 46)`); process.exit(2); }
    if (fs.existsSync(leftOut)) { console.error(`[takeLplc2Population] REFUSED: ${rel(leftOut)} exists -- the round is run once`); process.exit(2); }
    const C = await import("../../brain/flyLatticeCalibration.mjs"), eyemap = JSON.parse(fs.readFileSync(emReal, "utf8"));
    if (eyemap.commit !== C.CAL.eyemapCommit) { console.error(`[takeLplc2Population] REFUSED: the map is from commit ${eyemap.commit}, Part 46 names ${C.CAL.eyemapCommit}`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(calIn, "utf8")), lm = JSON.parse(fs.readFileSync(path.join(ENG, "vendor", "male-cns", "eye-lattice-landmarks.json"), "utf8")), map = C.makeMap(eyemap.columns);
    const A = C.alignSide48(lm.mi1Columns.L, lm.draColumns.L, map), rec = cal.sides.L.fit;
    if (!A.fit || A.fit.g !== rec.g || A.fit.t[0] !== rec.t[0] || A.fit.t[1] !== rec.t[1]) { console.error(`[takeLplc2Population] REFUSED: the recomputed left fit (${A.fit ? A.fit.g + " + (" + A.fit.t + ")" : "none"}) is not Part 48's recorded ${rec.g} + (${rec.t})`); process.exit(2); }
    const L2 = data().cells.filter((c) => c.type === "LPLC2" && c.side === "L" && c.lop), cx = L2.reduce((a, c) => a + c.lop.x, 0) / L2.length, cy = L2.reduce((a, c) => a + c.lop.y, 0) / L2.length;
    const centre = C.cellAngles(map, A, [cx, cy], true);
    if (!centre.inside) { console.error("[takeLplc2Population] REFUSED: the left centre is outside the map"); process.exit(2); }
    if (!(centre.az < 0)) { console.error(`[takeLplc2Population] REFUSED: the left centre is at azimuth ${centre.az.toFixed(1)}, not on the left (a mirror lost)`); process.exit(2); }
    const placed = P.placeCellsCalibrated(cal, { side: "L", centre }), peaks = [];
    for (const rv of P.POP.rvs) { const run = P.runLoom(rv, placed.cells), pk = P.peakOf(run, rv); peaks.push({ rv, ...pk, trace: run.trace }); console.log(`[takeLplc2Population] --calibrated --side L r/v ${rv * 1000} ms done`); }
    fs.writeFileSync(leftOut, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 52", from: rel(calIn), leftFit: { g: A.fit.g, t: A.fit.t }, latticeCentre: [cx, cy], centre: { az: centre.az, el: centre.el, inside: centre.inside },
        pop: P.POP, reading: P.READING, size: P.SIZE50, cells: placed.cells, outside: placed.outside, counted: placed.cells.filter((c) => c.counted).length, peaks }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(leftOut)} -- commit it before reading it (--calibrated --side L --read)`);
    process.exit(0);
}
if (cli.flags.has("--calibrated")) {   // PART 50 (registered first): Part 42's population at its calibrated angles
    const calOut = path.join(ENG, "brain", "lplc2PopulationCalibratedRun.json"), calIn = path.join(ENG, "brain", "flyLatticeCalibration48Run.json");
    if (cli.flags.has("--gf")) { console.error("[takeLplc2Population] REFUSED: --calibrated and --gf together (Part 50 registered no Giant Fiber coupling; Part 51 says why none was run)"); process.exit(2); }
    if (cli.flags.has("--read") && cli.flags.has("--write")) { console.error("[takeLplc2Population] REFUSED: --read and --write together"); process.exit(2); }
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(calOut)) { console.error(`[takeLplc2Population] ${rel(calOut)} does not exist -- run --calibrated --write and commit it first`); process.exit(2); }
        const run = JSON.parse(fs.readFileSync(calOut, "utf8")), fit = P.fitPeaks(run.peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak })));
        console.log(`[takeLplc2Population] PART 50: ${run.cells.length} cells placed (${run.outside.length} outside the map), ${run.counted} counted (Part 42: 77)`);
        for (const p of run.peaks) console.log(`  r/v ${(p.rv * 1000).toFixed(0).padStart(2)} ms: peak at ${(p.tPeak * 1000).toFixed(1)} ms from contact, the disc ${p.theta.toFixed(1)} degrees, height ${p.height.toPrecision(4)}${p.inMotion ? "" : " (in a hold)"}`);
        console.log(`  the fit t_peak = a (r/v) + b: a ${fit.a.toFixed(3)}, b ${(fit.b * 1000).toFixed(1)} ms, R^2 ${fit.r2.toFixed(4)}; theta* ${fit.thetaStar === null ? "none (a >= 0)" : fit.thetaStar.toFixed(1) + " degrees"}; delay ${(fit.delay * 1000).toFixed(1)} ms (Part 43: 38.2 degrees, 11.3 ms)`);
        console.log(`[takeLplc2Population] READING (Part 42's): ${P.readPopulation(fit)}`);
        console.log(`[takeLplc2Population] READING (the size against Part 43): ${P.readSize50(fit)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --calibrated: would place the right LPLC2 cells at their calibrated angles (${rel(calIn)}), run Part 42's looms and write ${rel(calOut)}; pass --write to run (once: Part 50 is registered)`); process.exit(0); }
    if (fs.existsSync(calOut)) { console.error(`[takeLplc2Population] REFUSED: ${rel(calOut)} exists -- the round is run once`); process.exit(2); }
    const cal = JSON.parse(fs.readFileSync(calIn, "utf8")), placed = P.placeCellsCalibrated(cal), peaks = [];
    for (const rv of P.POP.rvs) { const run = P.runLoom(rv, placed.cells), pk = P.peakOf(run, rv); peaks.push({ rv, ...pk, trace: run.trace }); console.log(`[takeLplc2Population] --calibrated r/v ${rv * 1000} ms done`); }
    fs.writeFileSync(calOut, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 50", from: rel(calIn), centre: cal.population.centre, pop: P.POP, reading: P.READING, size: P.SIZE50,
        cells: placed.cells, outside: placed.outside, counted: placed.cells.filter((c) => c.counted).length, peaks }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(calOut)} -- commit it before reading it (--calibrated --read)`);
    process.exit(0);
}
const gfOut = path.join(ENG, "brain", "lplc2PopulationGf.json");
if (cli.flags.has("--gf")) {
    if (cli.flags.has("--read")) {
        if (!fs.existsSync(gfOut)) { console.error(`[takeLplc2Population] ${rel(gfOut)} does not exist -- run --gf --write and commit it first`); process.exit(2); }
        const g = JSON.parse(fs.readFileSync(gfOut, "utf8")), rows = g.rows.map((r) => ({ rv: r.rv, tPop: r.peak.t, tAche: r.achePeak.t }));
        console.log(`[takeLplc2Population] PART 44: the scale s = ${g.scale.toPrecision(4)} mV per unit (the population's r/v 40 ms peak made Ache's C2, 1.7 mV)`);
        for (const r of g.rows) console.log(`  r/v ${(r.rv * 1000).toFixed(0).padStart(2)} ms: the Giant Fiber peaks at ${(r.peak.t * 1000).toFixed(1)} ms (${r.peak.v.toFixed(3)} mV) with the population, ${(r.achePeak.t * 1000).toFixed(1)} ms (${r.achePeak.v.toFixed(3)} mV) with Ache's term; the margin ${(P.gfMargin(r.achePeak.t) * 1000).toFixed(1)} ms`);
        const fp = P.fitPeaks(rows.map((r) => ({ rv: r.rv, tPeak: r.tPop }))), fa = P.fitPeaks(rows.map((r) => ({ rv: r.rv, tPeak: r.tAche })));
        console.log(`  the peak time against r/v: with the population a ${fp.a.toFixed(3)}, b ${(fp.b * 1000).toFixed(1)} ms, R^2 ${fp.r2.toFixed(4)}; Ache's model a ${fa.a.toFixed(3)}, b ${(fa.b * 1000).toFixed(1)} ms, R^2 ${fa.r2.toFixed(4)}`);
        console.log(`[takeLplc2Population] READING: ${P.readGf(rows)}`);
        process.exit(0);
    }
    if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] --gf: would put the committed population traces (brain/lplc2PopulationRun.json) in place of Ache's V_LPLC2 and write ${rel(gfOut)}; pass --write to run (once: the round is registered)`); process.exit(0); }
    if (fs.existsSync(gfOut)) { console.error(`[takeLplc2Population] REFUSED: ${rel(gfOut)} exists -- the round is run once`); process.exit(2); }
    if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} (Part 43's committed run) is needed first`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(out, "utf8")), p40 = run.peaks.find((p) => p.rv === 0.04), scale = P.gfScale(p40.height), rows = [];
    for (const p of run.peaks) { const g = P.gfWithPopulation(p.rv, p.trace, scale); rows.push({ rv: p.rv, peak: g.peak, achePeak: g.achePeak, t: g.t, v: g.v, ache: g.ache.v }); }
    fs.writeFileSync(gfOut, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 44", from: "brain/lplc2PopulationRun.json", scale, reading: P.GF_READING, rows }, null, 1) + "\n");
    console.log(`[takeLplc2Population] wrote ${rel(gfOut)} -- commit it before reading it (--gf --read)`); process.exit(0);
}
if (cli.flags.has("--read")) {
    if (!fs.existsSync(out)) { console.error(`[takeLplc2Population] ${rel(out)} does not exist -- run --write and commit it first`); process.exit(2); }
    const run = JSON.parse(fs.readFileSync(out, "utf8")), pts = run.peaks.map((p) => ({ rv: p.rv, tPeak: p.tPeak })), fit = P.fitPeaks(pts);
    console.log(`[takeLplc2Population] PART 42: ${run.counted} of ${run.cells.length} cells counted`);
    for (const p of run.peaks) console.log(`  r/v ${(p.rv * 1000).toFixed(0).padStart(2)} ms: peak at ${(p.tPeak * 1000).toFixed(1)} ms from contact, the disc ${p.theta.toFixed(1)} degrees, height ${p.height.toPrecision(4)}${p.inMotion ? "" : " (in a hold)"}`);
    console.log(`  the fit t_peak = a (r/v) + b: a ${fit.a.toFixed(3)}, b ${(fit.b * 1000).toFixed(1)} ms, R^2 ${fit.r2.toFixed(4)}; theta* ${fit.thetaStar === null ? "none (a >= 0)" : fit.thetaStar.toFixed(1) + " degrees"}; delay ${(fit.delay * 1000).toFixed(1)} ms (Ache's d2 19 ms)`);
    console.log(`[takeLplc2Population] READING: ${P.readPopulation(fit)}`);
    process.exit(0);
}
if (!cli.flags.has("--write")) { console.log(`[takeLplc2Population] would run Part 42's population round (r/v ${P.POP.rvs.map((x) => x * 1000).join(", ")} ms) and write ${rel(out)}; pass --write to run (once: the round is registered)`); process.exit(0); }
if (fs.existsSync(out)) { console.error(`[takeLplc2Population] REFUSED: ${rel(out)} exists -- the round is run once`); process.exit(2); }
const cells = P.placeCells(data()), peaks = [];
for (const rv of P.POP.rvs) { const run = P.runLoom(rv, cells), pk = P.peakOf(run, rv); peaks.push({ rv, ...pk, trace: run.trace }); console.log(`[takeLplc2Population] r/v ${rv * 1000} ms done`); }
fs.writeFileSync(out, JSON.stringify({ schema: 1, registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part 42", pop: P.POP, reading: P.READING, cells, counted: cells.filter((c) => c.counted).length, peaks }, null, 1) + "\n");
console.log(`[takeLplc2Population] wrote ${rel(out)} -- commit it before reading it (--read)`);
