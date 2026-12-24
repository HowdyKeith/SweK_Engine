// WebGLEngine/tools/ship/takeLplc2Sudden.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is brain/FLY_LPLC2_SUDDEN_2026-12-23.md, the module brain/lplc2Sudden.mjs, the gate brain/lplc2Sudden-selfcheck.mjs)
//
// THE SUDDEN-CHANGE ROUND, IN THREE STEPS, EACH RUN ONCE AND COMMITTED BEFORE THE NEXT.
//   node tools/ship/takeLplc2Sudden.mjs --fit --write    K, n and A of both forms on Figure S3B's shares, into brain/lplc2SuddenFit.json. No loom is run.
//   node tools/ship/takeLplc2Sudden.mjs --write          the right per-cell population and the term: four looms, their darkenings, the 10 degrees/s loom and its darkening, one loom backwards, into brain/lplc2SuddenRun.json. Commit it unread.
//   node tools/ship/takeLplc2Sudden.mjs --read           the registered readings, recomputed from the committed traces.
// Without --write a step says what it would do and does nothing. A result that exists is never written again. Exit 0 done, 1 a check failed (nothing written), 2 refused.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import * as P from "../../brain/lplc2Population.mjs";
import * as GF from "../../brain/flyGfLoomModel.mjs";
import * as O from "../../brain/lplc2FlashOnset.mjs";
import * as S from "../../brain/lplc2Sudden.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), inB = (f) => path.join(ENG, "brain", f), rel = (p) => path.relative(ENG, p).replace(/\\/g, "/"), json = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const cli = parseOrExit("takeLplc2Sudden", { flags: ["--fit", "--write", "--read"] }), has = (f) => cli.flags.has(f), stop = (code, m) => { console.error("[takeLplc2Sudden] " + m); process.exit(code); }, say = (m) => console.log("[takeLplc2Sudden] " + m);
const REG = "brain/FLY_LPLC2_SUDDEN_2026-12-23.md", FIT = inB("lplc2SuddenFit.json"), RUN = inB("lplc2SuddenRun.json"), GRID = inB("lplc2PopulationGfGridSigmoidRight.json"), P121 = inB("lplc2PopulationGfPvlp011.json"), S3B = inB("ache2019FigS3B.json"), CAL = inB("flyLatticeCalibration48Run.json");
const save = (p, o) => { fs.writeFileSync(p, JSON.stringify(o, null, 1).replace(/\n {3,}(-?[\d.e+-]+,?)(?=\n)/g, " $1") + "\n"); say(`wrote ${rel(p)} -- commit it before the next step`); }, top = (t) => t.reduce((m, x) => Math.max(m, x), 0), A = S.SUDDEN, f2 = (x) => x.toFixed(2);
if (has("--read") && (has("--write") || has("--fit"))) stop(2, "REFUSED: --read goes alone");

const grid = json(GRID), p121 = json(P121), at = grid.positions.find((q) => q.loom.az === P.ACHE55.az && q.loom.el === P.ACHE55.el), figure = json(S3B), fly = figure.points.map((q) => q.controlMv - q.lplc2SilencedMv);
if (!at || grid.delay !== P.DELAY59 || p121.scale !== at.scale || figure.points.map((q) => q.deg).join() !== P.POPON122.sizes.join() || !A.rvs.every((rv) => at.population.some((p) => p.rv === rv))) stop(1, "STOPPED: Part 102's grid at Ache's position, Part 121's run and Figure S3B do not agree; nothing done");
const gain = { b: p121.gain.b, a: p121.gain.a }, lc4 = (stim) => P.sigmoidLc4Of96(stim, grid.fit, grid.sv), traceOf = (rv) => at.population.find((p) => p.rv === rv).trace;
const discs = P.POPON122.sizes.map((deg) => { const o = { form: "base", ...gain, delay: P.DELAY59, lc4Of: lc4(P.popOnStimulus(deg)) }, none = P.gfPopOn(deg, Array(P.popOnTimeline(deg).n).fill(0), 1, { ...o, wL: 0 }).peak.v; return { deg, share: (N, a) => P.gfPopOn(deg, N, a, o).peak.v - none }; });
const cellsHere = () => P.placeCellsCalibrated(json(CAL), { centre: { az: P.ACHE55.az, el: P.ACHE55.el, inside: true } }).cells, held = (make) => { let last, frame; return (v) => { if (v !== last || !frame) { frame = make(v); last = v; } return frame; }; };

if (has("--fit")) {
    if (fs.existsSync(FIT)) stop(2, `REFUSED: ${rel(FIT)} exists -- the term is fitted once`);
    if (!has("--write")) { say(`--fit: would fit K, n and A of both forms to S3B's six shares and write ${rel(FIT)}; pass --write to run (once)`); process.exit(0); }
    const fields = S.fieldsOf(cellsHere()), areas = P.POPON122.sizes.map((deg) => { const tl = P.popOnTimeline(deg), f = held(P.discFrame); return S.areasOf(tl.n, (k) => f(tl.theta(k)), fields); });
    const fits = A.forms.map((form) => ({ form, ...S.fitLevel(areas, fly, (i, N, a) => discs[i].share(N, a), form) }));
    save(FIT, { schema: 1, registered: REG, from: [rel(S3B), rel(GRID), rel(P121), rel(CAL)], counted: fields.cells.length, fly, fits });
    for (const f of fits) say(`${f.form}: K ${f.K} degrees, n ${f.n}, A ${f.A.toFixed(4)} mV, rss ${f.rss.toFixed(3)}; shares ${f.shares.map(f2).join(" / ")} against the fly's ${fly.map(f2).join(" / ")}`);
    process.exit(0);
}

if (has("--read")) {
    if (!fs.existsSync(RUN)) stop(2, `${rel(RUN)} does not exist -- run --write and commit it first`);
    const { fits } = json(FIT), run = json(RUN), rows = (xs) => A.rvs.map((rv) => xs.find((r) => r.rv === rv));
    if (JSON.stringify(run.fits) !== JSON.stringify(fits.map(({ form, K, n, A: a }) => ({ form, K, n, A: a }))) || [...rows(run.looms), ...rows(run.darkenings)].some((r) => !r)) stop(1, "the run is not this round's (the fit or the r/v) -- no reading made");
    const base = (rv, trace, s) => P.gfWithPvlp011(rv, trace, s, { form: "base", ...gain, delay: P.DELAY59, lc4Of: lc4(GF.loomStimulus(rv, { theta0: P.POP.theta0, theta1: P.POP.theta1 })) }).peak;
    for (const f of fits) {
        const M40 = traceOf(A.scaleRv), s = S.scaleFor(M40, run.looms.find((r) => r.rv === A.scaleRv)[f.form], f.A), near = S.sizesNear(f.shares, fly);
        say(`---- ${f.form.toUpperCase()}: K ${f.K} degrees, n ${f.n}, A ${f.A.toFixed(4)} mV; shares ${f.shares.map(f2).join(" / ")}, the fly's ${fly.map(f2).join(" / ")}: ${near} of ${fly.length} within ${A.near} mV (fitted, no test)`);
        if (s === null) { say(`THE FORM: NOT POSSIBLE (the term alone passes the r/v 40 ms loom's peak)`); continue; }
        const L = (r, M) => S.sumOf(M, r[f.form], s, f.A), ratio = top(L(run.slowDark, run.slowDark.M)) / top(L(run.slowLoom, run.slowLoom.M)), was = A.rvs.map((rv) => base(rv, traceOf(rv), at.scale)), now = rows(run.looms).map((r) => base(r.rv, L(r, traceOf(r.rv)), 1)), moves = now.map((p, i) => p.t - was[i].t), w = S.readForm({ near, ratio, moves });
        say(`the 10 degrees/s darkening over its loom ${ratio.toFixed(3)} (the line ${A.silent}); s is ${(s / at.scale).toFixed(3)} of Part 102's`);
        A.rvs.forEach((rv, i) => say(`r/v ${rv * 1000} ms: the Giant Fiber's peak moves ${(moves[i] * 1000).toFixed(1)} ms (from ${(was[i].t * 1000).toFixed(0)}), its height ${f2(was[i].v)} to ${f2(now[i].v)} mV; REPORTED: the darkening's L over the loom's ${(top(L(run.darkenings.find((r) => r.rv === rv), run.darkenings.find((r) => r.rv === rv).M)) / top(L(run.looms.find((r) => r.rv === rv), traceOf(rv)))).toFixed(3)}`));
        say(`REPORTED: the r/v ${A.scaleRv * 1000} ms loom backwards over forwards ${(top(L(run.receding, run.receding.M)) / GF.CONSTANTS.C2).toFixed(3)}`);
        say(`THE FORM: ${w.word}${w.failed.length ? " (" + w.failed.join("; ") + ")" : ""}`);
    }
    process.exit(0);
}

if (!has("--write")) { say(`would run the right per-cell population at Ache's position with the term of ${fs.existsSync(FIT) ? rel(FIT) : "--fit (not run yet)"} and write ${rel(RUN)}; pass --write to run (once)`); process.exit(0); }
if (fs.existsSync(RUN)) stop(2, `REFUSED: ${rel(RUN)} exists -- the round is run once`);
if (!fs.existsSync(FIT)) stop(2, `REFUSED: ${rel(FIT)} does not exist -- run --fit --write and commit it first`);
const { fits } = json(FIT), cells = cellsHere(), fields = S.fieldsOf(cells), geo = json(inB("lplc2PopulationGeometryRun.json")), field = P.builtCellValues(geo, json(inB("lplc2PopulationTerritoryRun.json"))).field, byId = new Map(geo.cells.map((c) => [c.bodyId, c])), built = new Map();
const cellOf = (c) => { if (!built.has(c.bodyId)) built.set(c.bodyId, P.cellOptionsWith({ arms: P.perCellArms(byId.get(c.bodyId), geo.model.perLayer, "rule").arms, field })); return built.get(c.bodyId); };
const round = (xs, d = 6) => xs.map((x) => Number(x.toPrecision(d)));
const go = (tl, sizeOf, make, withM = true) => { const f = held(make), g = held(make), areas = S.areasOf(tl.n, (k) => f(sizeOf(k)), fields), out = Object.fromEntries(fits.map((q) => [q.form, round(S.termOf(areas, q.form, q.K, q.n))])); return withM ? { ...out, M: P.runLoom(null, cells, { timeline: { n: tl.n, theta: sizeOf, t: () => null }, cellOf, frameOf: (k) => g(sizeOf(k)) }).trace } : out; };
const looms = [], darkenings = [], slow = S.slowTimeline();
for (const rv of A.rvs) { const tl = P.loomTimeline(rv); looms.push({ rv, ...go(tl, tl.theta, P.discFrame, false) }); const d = go(tl, tl.theta, O.darkeningFrame); darkenings.push({ rv, ...d, M: round(d.M) }); say(`r/v ${rv * 1000} ms done`); }
const r40 = P.loomTimeline(A.scaleRv), back = go(r40, (k) => r40.theta(r40.n - 1 - k), P.discFrame), sl = go(slow, slow.theta, P.discFrame), sd = go(slow, slow.theta, O.darkeningFrame);
save(RUN, { schema: 1, registered: REG, from: [rel(FIT), rel(GRID)], fits: fits.map(({ form, K, n, A: a }) => ({ form, K, n, A: a })), looms, darkenings, slowLoom: { ...sl, M: round(sl.M) }, slowDark: { ...sd, M: round(sd.M) }, receding: { ...back, M: round(back.M) } });
