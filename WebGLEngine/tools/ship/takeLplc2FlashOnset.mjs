// WebGLEngine/tools/ship/takeLplc2FlashOnset.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is brain/FLY_LPLC2_ONSET_2026-12-22.md, the module brain/lplc2FlashOnset.mjs, the gate brain/lplc2FlashOnset-selfcheck.mjs)
//
// THE ONSET ROUND, IN THREE STEPS, EACH RUN ONCE AND COMMITTED BEFORE THE NEXT.
//   node tools/ship/takeLplc2FlashOnset.mjs --fit --write    g from T5's flash-to-motion ratio (brain/gruntman2019T5.json), into brain/lplc2FlashOnsetFit.json. No LPLC2 cell is run.
//   node tools/ship/takeLplc2FlashOnset.mjs --write          the right per-cell population at Ache's position with that g: four looms, their darkenings, six discs that pop on, one loom backwards, into brain/lplc2FlashOnsetRun.json. Commit it unread.
//   node tools/ship/takeLplc2FlashOnset.mjs --read           the three registered readings, every share recomputed from the committed traces.
// Without --write a step says what it would do and does nothing. A result that exists is never written again. Exit 0 done, 1 a check failed (nothing written), 2 refused.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import * as P from "../../brain/lplc2Population.mjs";
import * as GF from "../../brain/flyGfLoomModel.mjs";
import * as O from "../../brain/lplc2FlashOnset.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), inB = (f) => path.join(ENG, "brain", f), rel = (p) => path.relative(ENG, p).replace(/\\/g, "/"), json = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const cli = parseOrExit("takeLplc2FlashOnset", { flags: ["--fit", "--write", "--read"] }), has = (f) => cli.flags.has(f), stop = (code, m) => { console.error("[takeLplc2FlashOnset] " + m); process.exit(code); }, say = (m) => console.log("[takeLplc2FlashOnset] " + m);
const REG = "brain/FLY_LPLC2_ONSET_2026-12-22.md", T5 = inB("gruntman2019T5.json"), FIT = inB("lplc2FlashOnsetFit.json"), RUN = inB("lplc2FlashOnsetRun.json"), GRID = inB("lplc2PopulationGfGridSigmoidRight.json"), P121 = inB("lplc2PopulationGfPvlp011.json"), S3B = inB("ache2019FigS3B.json"), CAL = inB("flyLatticeCalibration48Run.json");
const save = (p, o) => { fs.writeFileSync(p, JSON.stringify(o, null, 1) + "\n"); say(`wrote ${rel(p)} -- commit it before the next step`); }, peak = (t) => Math.max(...t);
if (has("--read") && (has("--write") || has("--fit"))) stop(2, "REFUSED: --read goes alone");

/** What Parts 102 and 121 committed at Ache's position, checked against each other. */
function committed() {
    const grid = json(GRID), p121 = json(P121), fly = json(S3B), at = grid.positions.find((q) => q.loom.az === P.ACHE55.az && q.loom.el === P.ACHE55.el);
    if (!at || grid.delay !== P.DELAY59 || p121.delay !== P.DELAY59 || p121.scale !== at.scale || fly.points.map((q) => q.deg).join() !== P.POPON122.sizes.join() || !O.ONSET.rvs.every((rv) => at.population.some((p) => p.rv === rv))) stop(1, "STOPPED: Part 102's grid at Ache's position, Part 121's run and Figure S3B do not agree; nothing done");
    return { grid, p121, fly, at, traceOf: (rv) => at.population.find((p) => p.rv === rv).trace };
}
/** A run's shares and peak times from its traces: { scale, shares (per size, the four forms), loomT (BASE's peak time per r/v) }. */
function derive(run, C) {
    const L40 = run.looms.find((r) => r.rv === O.ONSET.scaleRv), scale = P.gfScale(peak(L40.trace)), lc4 = (stim) => P.sigmoidLc4Of96(stim, C.grid.fit, C.grid.sv), gain = { b: C.p121.gain.b, a: C.p121.gain.a };
    const share = (deg, trace) => P.popOnShares122(deg, trace, scale, { ...gain, lc4Of: lc4(P.popOnStimulus(deg)), delay: P.DELAY59 });
    const base = (rv, trace, s) => P.gfWithPvlp011(rv, trace, s, { form: "base", b: gain.b, a: gain.a, delay: P.DELAY59, lc4Of: lc4(GF.loomStimulus(rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 })) }).peak;
    return { scale, shares: run.popOn.map((r) => share(r.deg, r.trace)), loomPeaks: run.looms.map((r) => base(r.rv, r.trace, scale)), loomPeaks0: run.looms.map((r) => base(r.rv, C.traceOf(r.rv), C.at.scale)) };
}
/** g at one condition of the T5 file: { widthDeg, stepMs, aperture, rho, flash, moving, g }, flash and moving the unit's peaks without the onset term. */
function fitAt(widthDeg, stepMs, aperture, t5) {
    const c = t5.conditions.find((q) => q.widthDeg === widthDeg && q.stepMs === stepMs), run = (moving) => O.t5Traces(O.barTimeline(moving, { stepMs }), { aperture, barW: widthDeg }), f = run(false), m = run(true);
    return { widthDeg, stepMs, aperture, cells: c.cells, rho: c.rho, flash0: O.t5Peak(f, 0), moving0: O.t5Peak(m, 0), flash1: O.t5Peak(f, 1), moving1: O.t5Peak(m, 1), g: O.fitG(f, m, c.rho) };
}

if (has("--fit")) {
    if (fs.existsSync(FIT)) stop(2, `REFUSED: ${rel(FIT)} exists -- g is fitted once`);
    const t5 = json(T5), A = O.ONSET, own = t5.conditions.find((q) => q.widthDeg === A.barW && q.stepMs === A.stepMs);
    if (!own || own.cells < A.minCells) stop(1, `STOPPED: ${own ? own.cells : 0} T5 cells hold both responses, ${A.minCells} are needed; nothing written`);
    if (!has("--write")) { say(`--fit: would fit g to rho ${own.rho} (${own.cells} T5 cells) on the model's own T5 unit and write ${rel(FIT)}; pass --write to run (once)`); process.exit(0); }
    const fit = fitAt(A.barW, A.stepMs, A.aperture, t5), reported = [[A.barW, A.stepMs, 10], [A.barW, A.stepMs, 20], [4.5, A.stepMs, A.aperture], [A.barW, 40, A.aperture]].map((q) => fitAt(...q, t5));
    save(FIT, { schema: 1, registered: REG, from: rel(T5), fit, reported });
    const line = (q) => `${q.widthDeg} degree bar, ${q.stepMs} ms, square ${q.aperture}: rho ${q.rho}; the unit's flash over its moving bar ${(q.flash0 / q.moving0).toFixed(3)} at g 0, ${(q.flash1 / q.moving1).toFixed(3)} at g 1; g ${q.g === null ? "NOT FITTED" : q.g.toFixed(4)}`;
    say(line(fit)); for (const q of reported) say(`REPORTED, NOT USED: ${line(q)}`);
    process.exit(0);
}

if (has("--read")) {
    if (!fs.existsSync(RUN)) stop(2, `${rel(RUN)} does not exist -- run --write and commit it first`);
    const C = committed(), run = json(RUN), d = derive(run, C), A = O.ONSET, top = (xs) => peak(xs), L = (rv) => top(run.looms.find((r) => r.rv === rv).trace), f2 = (x) => x.toFixed(2);
    if (run.g !== json(FIT).fit.g || run.looms.map((r) => r.rv).join() !== A.rvs.join() || run.darkenings.map((r) => r.rv).join() !== A.rvs.join() || run.popOn.map((r) => r.deg).join() !== P.POPON122.sizes.join()) stop(1, "the run is not this round's (g, r/v or sizes) -- no reading made");
    const fly = C.fly.points.map((q) => q.controlMv - q.lplc2SilencedMv), base = d.shares.map((s) => s.base.share);
    const r1 = O.readS3b(base, fly), r2 = O.readDarkening(A.rvs.map((rv) => ({ loom: L(rv), other: top(run.darkenings.find((r) => r.rv === rv).trace) }))), r3 = O.readLooms(d.loomPeaks.map((p) => p.t), d.loomPeaks0.map((p) => p.t));
    say(`g ${run.g.toFixed(4)}; L's scale ${d.scale.toExponential(4)} (Part 102's ${C.at.scale.toExponential(4)}); every share recomputed from the committed traces`);
    P.POPON122.sizes.forEach((deg, i) => say(`${String(deg).padStart(2)} degrees: the fly's share ${f2(fly[i])} mV, BASE ${f2(base[i])}; REPORTED: DIV ${f2(d.shares[i].div.share)}, SUB ${f2(d.shares[i].sub.share)}, NONE ${f2(d.shares[i].none.share)}; control peak BASE ${f2(d.shares[i].base.peak.v)}, the fly's ${f2(C.fly.points[i].controlMv)}`));
    A.rvs.forEach((rv, i) => say(`r/v ${rv * 1000} ms: the darkening's peak over the loom's ${r2.ratios[i].toFixed(3)}; the Giant Fiber's peak at ${(d.loomPeaks[i].t * 1000).toFixed(0)} ms (${f2(d.loomPeaks[i].v)} mV), without the onset ${(d.loomPeaks0[i].t * 1000).toFixed(0)} ms (${f2(d.loomPeaks0[i].v)} mV)`));
    say(`REPORTED: the r/v ${run.receding.rv * 1000} ms loom backwards over forwards ${(top(run.receding.trace) / L(run.receding.rv)).toFixed(3)}, without the onset ${(top(run.receding.trace0) / top(C.traceOf(run.receding.rv))).toFixed(3)}`);
    say(`READING 1 (S3B): ${r1.word} (${r1.near} of ${base.length} sizes within ${A.near} mV; the largest share ${f2(r1.most)} mV)`);
    say(`READING 2 (the slow darkening): ${r2.word} (the largest ratio ${r2.worst.toFixed(3)}, the line ${A.silent})`);
    say(`READING 3 (the looms): ${r3.word} (the largest move ${(r3.worst * 1000).toFixed(1)} ms, the line ${A.moves * 1000})`);
    say(`THE ROUND: ${O.verdict(r1.word, r2.word, r3.word)}`);
    process.exit(0);
}

if (!has("--write")) { say(`would run the right per-cell population at Ache's position with the onset term at ${fs.existsSync(FIT) ? "g " + json(FIT).fit.g : "the g of --fit (not run yet)"} and write ${rel(RUN)}; pass --write to run (once)`); process.exit(0); }
if (fs.existsSync(RUN)) stop(2, `REFUSED: ${rel(RUN)} exists -- the round is run once`);
if (!fs.existsSync(FIT)) stop(2, `REFUSED: ${rel(FIT)} does not exist -- run --fit --write and commit it first`);
const { fit } = json(FIT); if (fit.g === null) stop(2, "REFUSED: g was NOT FITTED, and the registration then reads nothing further");
const C = committed(), geo = json(inB("lplc2PopulationGeometryRun.json")), field = P.builtCellValues(geo, json(inB("lplc2PopulationTerritoryRun.json"))).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c])), built = new Map();
const cellOf = (c) => { if (!built.has(c.bodyId)) built.set(c.bodyId, P.cellOptionsWith({ arms: P.perCellArms(byId.get(c.bodyId), geo.model.perLayer, "rule").arms, field })); return built.get(c.bodyId); };
const placed = P.placeCellsCalibrated(json(CAL), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } });
const held = (make) => { let last, frame; return (v) => { if (v !== last || !frame) { frame = make(v); last = v; } return frame; }; };   // a held size is drawn once
const go = (n, sizeOf, make) => { const f = held(make), r = O.runOnset(n, (k) => f(sizeOf(k)), placed.cells, { g: fit.g, cellOf }); return { counted: r.counted, trace: r.trace, trace0: r.trace0 }; };
const looms = [], darkenings = [], popOn = [], same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
for (const rv of O.ONSET.rvs) {
    const tl = P.loomTimeline(rv), r = go(tl.n, tl.theta, P.discFrame);
    if (!same(r.trace0, C.traceOf(rv))) stop(1, `STOPPED: with g 0 the r/v ${rv * 1000} ms loom is not Part 102's trace, frame for frame; nothing written`);
    looms.push({ rv, counted: r.counted, trace: r.trace }); const d = go(tl.n, tl.theta, O.darkeningFrame); darkenings.push({ rv, trace: d.trace, peak0: peak(d.trace0) }); say(`r/v ${rv * 1000} ms done (with g 0 it is Part 102's trace)`);
}
for (const deg of P.POPON122.sizes) { const tl = P.popOnTimeline(deg), r = go(tl.n, tl.theta, P.discFrame); popOn.push({ deg, trace: r.trace, peak0: peak(r.trace0) }); }
const back = P.loomTimeline(O.ONSET.scaleRv), r = go(back.n, (k) => back.theta(back.n - 1 - k), P.discFrame);
save(RUN, { schema: 1, registered: REG, g: fit.g, from: [rel(FIT), rel(GRID), rel(P121), rel(S3B)], looms, darkenings, popOn, receding: { rv: O.ONSET.scaleRv, trace: r.trace, trace0: r.trace0 } });
