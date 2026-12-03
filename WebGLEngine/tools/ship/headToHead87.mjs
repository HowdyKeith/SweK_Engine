// WebGLEngine/tools/ship/headToHead87.mjs -- UNNUMBERED (the version is chosen at ship time) (the command is tools/ship/headToHead87Cmd.mjs; the gate is tools/ship/headToHead87-selfcheck.mjs)
//
// ROUND H87 of brain/HEAD_TO_HEAD.md (registered before this file existed): A LONGER SEARCH -- H75'S FOUR SEARCHES AT 0.32 CONTINUED FROM 1800 TO 3600 ITERATIONS, WERE THEY STOPPED SHORT? Each of H75's four searches (group P32, seeds 26011-26014, price 0.32, H32's 72 train ids,
// held-out ids 26100-26139, H75's loop exactly) is continued from H75's stored state at 1800 (weights, best value, accepted count, lost flights, draw count, start value, checkpoints 900-1800) to 3600 iterations, with checkpoints added at 2400, 3000 and 3600. H75's own loop runs the
// continuation (X75.longSearch with the state lifted to 3600 iterations), so iterations 1801-3600 are those an uninterrupted 3600-iteration search would have drawn. The four 3600 networks p32l_<seed> are audited on 200 fresh ids at 0.32 (penalised priced score) against c02, q04,
// H61's champion p16_26012 and H75's four 1800 networks p32_<seed>. Reads and writes nothing itself (the command hands in the weights, the stored results and the file functions).
"use strict";
import * as B from "../../brain/switchboard.mjs";
import * as H15 from "./headToHead15.mjs";
import * as H16 from "./headToHead16.mjs";
import * as X27 from "./headToHead27.mjs";
import * as X32 from "./headToHead32.mjs";
import * as X61 from "./headToHead61.mjs";
import * as X75 from "./headToHead75.mjs";

export const IDS = Object.freeze({ from: 107200, to: 107399 }), SECONDS = X27.SECONDS, WEIGHT_COUNT = X27.WEIGHT_COUNT, LAW_C02 = X27.LAW_C02, PRICE = 0.32;
export const TRAIN = X32.TRAIN, HELD = X32.HELD, STATE_EVERY = X32.STATE_EVERY, STATE_VERSION = X32.STATE_VERSION;
export const FROM = 1800, ITERS = 3600, CHECKPOINTS = Object.freeze([900, 1200, 1500, 1800, 2400, 3000, 3600]), CLIMB = 0.01;
export const GROUPS = Object.freeze(["P32"]), SEEDS = Object.freeze({ P32: [26011, 26012, 26013, 26014] }), TRAIN_SIZE = 72, EARLIER_AUDIT = 106399;
export const P16_ID = "p16_26012", O_IDS = Object.freeze(SEEDS.P32.map((s) => "p32_" + s)), N_IDS = Object.freeze(SEEDS.P32.map((s) => "p32l_" + s));
export const ARM_IDS = Object.freeze(["autopilot", "law0", "c02", "q04", P16_ID, ...O_IDS, ...N_IDS]);
export const fingerprint = X27.fingerprint, WIP_FINGERPRINT = X27.WIP_FINGERPRINT, netArm = X27.netArm, flyPen = X32.flyPen, saveStateAtomic = X32.saveStateAtomic;
const J = JSON.stringify, avg = (xs) => xs.reduce((p, q) => p + q, 0) / xs.length;
const wOk = (w) => (Array.isArray(w) || ArrayBuffer.isView(w)) && w.length === WEIGHT_COUNT && Array.from(w).every(Number.isFinite);
/** The flights of the continuation over a train set of `size` ids: (3600 - 1800) evaluations of 2 x size flights and three held-out evaluations of 2 x 40 flights (259440 at 72 ids). */
export const flightsOf = (size) => (ITERS - FROM) * 2 * size + (CHECKPOINTS.length - 4) * 2 * (HELD.to - HELD.from + 1);
/**
 * H75's finished state of a seed, LIFTED to a 3600-iteration search: H75's validation (seed, group P32, 1800 iterations, the iteration 1800, the four checkpoints, the price 0.32, the train size 72), then a copy whose `iters` is 3600; nothing else changes, so H75's loop
 * resumes it at iteration 1801 with the generator restored after the state's draws. Refuses a state that is not finished (iter below 1800).
 */
export function liftState(s, seed) {
    X32.validateState(s, { seed, group: "P32", iters: FROM, checkpoints: X32.CHECKPOINTS });
    if (s.iter !== FROM) throw new Error(`headToHead87.liftState: H75's state of seed ${seed} is at iteration ${J(s.iter)}, not ${FROM} (the search is not finished)`);
    if (s.price !== PRICE) throw new Error(`headToHead87.liftState: the state's price is ${J(s.price)}, not ${PRICE}`);
    if (s.trainSize !== TRAIN_SIZE) throw new Error(`headToHead87.liftState: the state's train size is ${J(s.trainSize)}, not ${TRAIN_SIZE}`);
    return { ...JSON.parse(J(s)), iters: ITERS };
}
/** Reads and validates an H87 state file (null when there is none): H32's validation at 3600 iterations and the seven checkpoints, the price 0.32, the train size 72, an iteration of at least 1800 and the continuation (1800) as the first resume. */
export function loadState(io, file, ctx = {}) {
    if (!io.existsSync(file)) return null;
    let s; try { s = JSON.parse(io.readFileSync(file, "utf8")); } catch (e) { throw new Error(`headToHead87.loadState: ${file} is not JSON (${String(e.message).slice(0, 80)})`); }
    X32.validateState(s, { iters: ITERS, checkpoints: CHECKPOINTS, ...ctx, group: "P32" });
    if (s.price !== PRICE) throw new Error(`headToHead87.loadState: the state's price is ${J(s.price)}, not ${PRICE}`);
    if (s.trainSize !== TRAIN_SIZE) throw new Error(`headToHead87.loadState: the state's train size is ${J(s.trainSize)}, not ${TRAIN_SIZE}`);
    if (!(s.iter >= FROM) || s.resumes[0] !== FROM) throw new Error(`headToHead87.loadState: the state is not a continuation from ${FROM} (iteration ${J(s.iter)}, resumes ${J(s.resumes)})`);
    return s;
}
/**
 * The continuation of one seed: H75's longSearch (group P32, price 0.32) from `state` (a lifted H75 state or an H87 state) to `iters` (default 3600) with `checkpoints` (default the seven). The record is H75's: { seed, group, price, trainSize, startTrain, lostFlights, iters, checkpoints, draws, finalWeights, resumes };
 * its first resume is 1800 (the continuation), later ones are restarts of this round.
 */
export function continueSearch(seed, state, { iters = ITERS, checkpoints = CHECKPOINTS, ...opts } = {}) {
    if (!state || typeof state !== "object") throw new Error("headToHead87.continueSearch: a state is needed (H75's lifted state or an H87 state); the search never starts from wip");
    return X75.longSearch(seed, "P32", state.weights, { ...opts, iters, checkpoints, state });
}
const cpOf = (r, iter) => (r.checkpoints || []).find((q) => q.iter === iter);
/** The champion of the group at a checkpoint: the best held-out penalised value (at 0.32) of its four seeds, the first of a tie in seed order; { seed, ...checkpoint }. */
export function champion(rows, iter) {
    const seeds = SEEDS.P32, mine = Array.isArray(rows) ? rows.filter((r) => r && r.group === "P32") : [];
    if (!CHECKPOINTS.includes(iter) || mine.length !== seeds.length || !seeds.every((s) => mine.filter((r) => r.seed === s).length === 1) || !mine.every((r) => cpOf(r, iter))) throw new Error(`headToHead87.champion: group P32 needs one search for each of the seeds ${seeds.join(", ")}, each with a checkpoint at ${iter}`);
    let b = null; for (const s of seeds) { const r = mine.find((q) => q.seed === s), k = cpOf(r, iter); if (b === null || k.heldScore > b.heldScore) b = { seed: s, ...k }; } return b;
}
const LAST = CHECKPOINTS[CHECKPOINTS.length - 1];
const lawOkW = (w) => Array.isArray(w) && w.length === 4 && w.every(Number.isFinite);
/** The 13 arms as { id: arm }: `h27` = { laws: [q04] }; `old` = { p16: H61's champion network (the 1800 weights of p16_26012), p32: [H75's four 1800-iteration networks in seed order] }; `fresh` = { nets: [the four 3600-iteration networks in seed order] }. */
export function armsOf(wip, h27, old, fresh) {
    if (!wOk(wip)) throw new Error(`headToHead87.armsOf: wip must be ${WEIGHT_COUNT} finite weights`);
    if (!h27 || !Array.isArray(h27.laws) || h27.laws.length !== 1 || !h27.laws.every(lawOkW)) throw new Error("headToHead87.armsOf: h27 is { laws: [the 4-weight law of 0.04] }");
    if (!old || !wOk(old.p16) || !Array.isArray(old.p32) || old.p32.length !== 4 || !old.p32.every(wOk)) throw new Error("headToHead87.armsOf: old is { p16: one 963-weight vector, p32: four 963-weight vectors }");
    if (!fresh || !Array.isArray(fresh.nets) || fresh.nets.length !== 4 || !fresh.nets.every(wOk)) throw new Error("headToHead87.armsOf: fresh is { nets: four 963-weight vectors }");
    const out = { autopilot: B.flyingArms({})[0], law0: H16.lawArm("law0", [0, 0, 0, 0]), c02: H16.lawArm("c02", LAW_C02), q04: H16.lawArm("q04", h27.laws[0]), [P16_ID]: netArm(P16_ID, old.p16) };
    O_IDS.forEach((id, i) => { out[id] = netArm(id, old.p32[i]); }); N_IDS.forEach((id, i) => { out[id] = netArm(id, fresh.nets[i]); });
    return Object.fromEntries(ARM_IDS.map((id) => [id, out[id]]));
}
/** The arms of `arms` (default all 13; the autopilot is always flown) on `range` ids, dark and lit. */
export function audit(wip, h27, old, fresh, { range = IDS, seconds = SECONDS, arms = ARM_IDS, flyFn = flyPen, search = null, original = null, h32 = null, h61 = null, h75 = null, earlier = null, proof32 = null, fixture = null } = {}) {
    const all = armsOf(wip, h27, old, fresh), want = [...new Set(["autopilot", ...arms])];
    for (const a of want) if (!all[a]) throw new Error(`headToHead87.audit: no arm ${a}`);
    const dark = {}, lit = {};
    for (const a of want) { dark[a] = flyFn(all[a], range, seconds, "dropout"); lit[a] = flyFn(all[a], range, seconds, null); }
    return { dark, lit, range, seconds, wip, h27, old, fresh, search, original, h32, h61, h75, earlier, proof32, fixture, c02: all.c02.entry().weights };
}
/** H27's fixtures (at 0.02) and a scripted lost run at 0.32: { real, scripted, scripted32: { pen, expected } } (one of four dark runs lost scores 0: 0.5 x (0.6 + 0.9) - 0.32 x 5). */
export function fixtureOf(o = {}) {
    const f = X27.fixtureOf(o), script = (arm, r, s, ev) => Array.from({ length: 4 }, (_, i) => ({ key: "k" + i, score: ev === "dropout" ? 0.8 : 0.9, bad: ev === "dropout" && i === 0, watts: 5000, thrust: 0 }));
    return { ...f, scripted32: { pen: X27.penObjective(H16.lawArm("c02", LAW_C02), { from: 1, to: 4 }, 0.32, 10, script), expected: 0.5 * (0.6 + 0.9) - 0.32 * 5 } };
}
export const gainOf = H15.gainOf, extraKw = H15.extraKw, kwOf = H15.kwOf, scoreMean = H15.meanOf, extraPower = X27.extraPower;
export const penGainAt = X27.penGainAt, penPair = X27.penPair, unpenGainAt = X27.unpenGainAt, lostBoth = X27.lostBoth, penRunsAt = X27.penRunsAt;
const word = (r) => (r === "BETTER" ? "BEATS" : r === "WORSE" ? "IS BEHIND" : "TIES");
const pen = (au, a, b, p = PRICE) => penPair(au, a, b, p);
/** An arm's mean penalised priced score at a price (default 0.32) over the audit ids. */
export const penMean = (au, a, p = PRICE) => avg(penRunsAt(au, a, p).map((r) => r.score));
/** An arm's mean power in kW over the audit ids: the mean of its dark and lit mean powers. */
export const meanPower = (au, a) => (avg(au.dark[a].map((r) => r.watts)) + avg(au.lit[a].map((r) => r.watts))) / 2000;
/** The arm id of the group champion at 3600, of H75's champion at 1800 (H75's rule on H75's stored search) and of H61's champion (H61's rule on H61's stored search). */
export const champArm = (au) => "p32l_" + champion(au.search, LAST).seed;
export const champ75 = (au) => "p32_" + X75.champion(au.h75.search, FROM).seed;
export const champ61 = (au) => "p16_" + X61.champion(au.h61.search, FROM).seed;
/** The twin counts: each p32l_<seed> against its own 1800 weights p32_<seed> at 0.32: { ahead, behind, tied }. */
export function twinsOf(au) { let ahead = 0, behind = 0, tied = 0; for (const s of SEEDS.P32) { const r = pen(au, "p32l_" + s, "p32_" + s).reading; if (r === "BETTER") ahead++; else if (r === "WORSE") behind++; else tied++; } return { ahead, behind, tied }; }
/** The seeds still climbing at 3600: train value at 3600 above the train value at 3000 by more than 0.01, in seed order. */
export const climbing = (au) => SEEDS.P32.filter((s) => { const r = au.search.find((q) => q.group === "P32" && q.seed === s); return cpOf(r, 3600).trainScore - cpOf(r, 3000).trainScore > CLIMB; });
/** Part H: per seed the audit mean at 0.32 of p32l minus that of p32; x the mean of the four, se the sample standard deviation of the four over 2 (the square root of four); within when |x| is at most 2 se. */
export function shiftOf(au) {
    const d = SEEDS.P32.map((s) => penMean(au, "p32l_" + s) - penMean(au, "p32_" + s)), x = avg(d), sd = Math.sqrt(d.reduce((t, v) => t + (v - x) * (v - x), 0) / (d.length - 1)), se = sd / 2;
    return { d, x, se, within: Math.abs(x) <= 2 * se };
}
/** The registered verdict, eight parts joined by "; "; every part is read at 0.32 but part D, read at 0.16. */
export function verdictOf(au) {
    const c = champArm(au), c75 = champ75(au), c61 = champ61(au), rd = (b, p = PRICE) => word(pen(au, c, b, p).reading), lost = N_IDS.filter((a) => lostBoth(au, a) > 0).map((a) => `${a} ${lostBoth(au, a)}`), t = twinsOf(au), h = shiftOf(au);
    return [`THE 3600 CHAMPION ${rd(c75)} H75'S CHAMPION`, `TWINS: ${t.ahead} AHEAD, ${t.behind} BEHIND, ${t.tied} TIED`, `THE 3600 CHAMPION ${rd(c61)} H61'S CHAMPION`, `AT 0.16 THE 3600 CHAMPION ${rd(c61, 0.16)} H61'S CHAMPION`, `LOST SUBS IN THE 3600 NETWORKS: ${lost.length ? lost.join(", ") : "NONE"}`,
        `THE 3600 CHAMPION'S MEAN POWER IS BELOW H75'S CHAMPION'S: ${meanPower(au, c) < meanPower(au, c75) ? "YES" : "NO"}`, `SEEDS STILL CLIMBING AT 3600: ${climbing(au).length} OF 4`, `3600 MINUS 1800 MEAN AUDIT VALUE: ${h.x.toFixed(4)} (se ${h.se.toFixed(4)}); WITHIN 2 SE OF ZERO: ${h.within ? "YES" : "NO"}`].join("; ");
}
const f4 = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), f2 = (x) => (x >= 0 ? "+" : "") + x.toFixed(2), f3 = (x) => (x >= 0 ? "+" : "") + x.toFixed(3);
const fmt = (p) => `${f4(p.mean)} (se ${p.se.toFixed(4)}; better ${p.better}, worse ${p.worse}, same ${p.same}) ${p.reading}`;
const meanThrust = (au, a) => avg(au.dark[a].map((r) => r.thrust));
const l1 = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s; };
/** Per 3600 network: its L1 distance from its own 1800 weights (H75's network of the same seed). */
export const distances = (au) => N_IDS.map((id, i) => ({ id, l1Own: l1(au.fresh.nets[i], au.old.p32[i]) }));
/** The generalisation gap (train minus held-out value at 0.32) of the group champion at each of the seven checkpoints, of every seed at 3600, and H75's champion's at 1800 (as stored). */
export function gapsOf(au) {
    const g = (c) => c.trainScore - c.heldScore, k = X75.champion(au.h75.search, FROM);
    return { champ: CHECKPOINTS.map((it) => g(champion(au.search, it))), seeds: SEEDS.P32.map((s) => g(cpOf(au.search.find((r) => r.seed === s && r.group === "P32"), LAST))), h75: g(k) };
}
/** The lowest mean power (kW, mean of dark and lit) of any audit run among the four 3600 networks: { id, kw }. */
export function lowestRun(au) {
    let b = null; for (const id of N_IDS) au.dark[id].forEach((r, i) => { const kw = (r.watts + au.lit[id][i].watts) / 2000; if (b === null || kw < b.kw) b = { id, kw }; }); return b;
}
export function bottomLines(au) {
    const shown = ["autopilot", "c02", "q04", P16_ID, ...O_IDS, ...N_IDS], priceRow = (a, f) => `${a} ${[0.02, 0.16, 0.32].map((p) => f4(f(au, a, p))).join(" / ")}`, c = champArm(au), c75 = champ75(au), c61 = champ61(au);
    const arm = (a) => `${a} ${scoreMean(au, a, "dark").toFixed(4)} / ${scoreMean(au, a, "lit").toFixed(4)}, ${kwOf(au, a).toFixed(2)} kW, thrust ${meanThrust(au, a).toFixed(2)}`;
    const search = au.search.filter((r) => r.group === "P32").map((r) => `${r.seed} [start ${r.startTrain.toFixed(4)}; ${r.checkpoints.map((k) => `${k.iter}: train ${k.trainScore.toFixed(4)} held ${k.heldScore.toFixed(4)} acc ${k.accepted}`).join("; ")}] (${r.lostFlights} lost-flights)`).join(", ");
    const champs = CHECKPOINTS.map((it) => `${it}: seed ${champion(au.search, it).seed} held ${champion(au.search, it).heldScore.toFixed(4)}`).join(", ");
    const gp = gapsOf(au), gaps = `the champion ${gp.champ.map((x) => x.toFixed(4)).join(" / ")} at ${CHECKPOINTS.join(" / ")}, each seed at 3600 ${SEEDS.P32.map((s, i) => `${s} ${gp.seeds[i].toFixed(4)}`).join(", ")} (H75's champion at 1800: ${gp.h75.toFixed(4)})`;
    const lostIds = ARM_IDS.slice(1).flatMap((a) => ["dark", "lit"].flatMap((q) => au[q][a].filter((r) => r.bad).map((r) => `${a} ${q} ${r.key}`)));
    const pairsAt = (p) => [...["c02", "q04", c75, c61].map((b) => `${c} minus ${b} at ${p} ${fmt(pen(au, c, b, p))}`), ...SEEDS.P32.map((s) => `p32l_${s} minus p32_${s} at ${p} ${fmt(pen(au, "p32l_" + s, "p32_" + s, p))}`)];
    const rank = [P16_ID, ...O_IDS, ...N_IDS].map((a) => [a, penMean(au, a)]).sort((p, q) => q[1] - p[1]).map(([a, v]) => `${a} ${v.toFixed(4)}`).join(", ");
    const dist = distances(au).map((d) => `${d.id} L1 ${d.l1Own.toFixed(2)} from its 1800 weights`).join("; ");
    const climb = SEEDS.P32.map((s) => { const r = au.search.find((q) => q.group === "P32" && q.seed === s), a = cpOf(r, FROM), b = cpOf(r, LAST); return `${s} train ${f4(b.trainScore - a.trainScore)} held ${f4(b.heldScore - a.heldScore)}`; }).join(", ");
    const power = shown.map((a) => `${a} ${meanPower(au, a).toFixed(2)}`).join(", "), lr = lowestRun(au), h = shiftOf(au);
    return [
        `SEARCH P32 CONTINUED (price 0.32, 72 train ids, H75's searches continued from 1800 to 3600; start value, then train / held-out penalised value (at 0.32) and accepted count at each checkpoint): ${search}`,
        `RESUMES (the first, at 1800, is the continuation): ${au.search.map((r) => `${r.seed} ${r.resumes.length > 1 ? "resumed from " + r.resumes.slice(1).join(", ") : "never resumed"}`).join("; ")}`,
        `CHAMPIONS PER CHECKPOINT: ${champs}; the champion at 3600 is ${c} (the best 3600 network on the audit at 0.32: ${[...N_IDS].sort((p, q) => penMean(au, q) - penMean(au, p))[0]}); H75's champion is ${c75}, H61's ${c61}`,
        `GENERALISATION GAP (train value minus held-out value): ${gaps}`,
        `AUDIT (dark / lit mean score, dark mean power, mean dark thrust): ${shown.map(arm).join("; ")}`,
        `LOST (runs lost of 400): ${ARM_IDS.slice(1).map((a) => `${a} ${lostBoth(au, a)}`).join(", ")}; the lost runs: ${lostIds.length ? lostIds.join(", ") : "none"}`,
        `POWER (mean of the dark and lit mean powers, kW): ${power}; the 3600 champion ${meanPower(au, c).toFixed(2)} against H75's champion ${meanPower(au, c75).toFixed(2)} (${f2(meanPower(au, c) - meanPower(au, c75))})`,
        `EXTRA POWER (mean of dark and lit extra kW over the autopilot): ${shown.slice(1).map((a) => `${a} ${f2(extraPower(au, a))}`).join("; ")}`,
        `PENALISED PRICED GAIN (at 0.02 / 0.16 / 0.32): ${shown.slice(1).map((a) => priceRow(a, penGainAt)).join("; ")}`,
        `PAIRED AT 0.32 (penalised priced score): ${pairsAt(0.32).join("; ")}`,
        `PAIRED AT 0.16: ${pairsAt(0.16).join("; ")}`,
        `VERDICT: ${verdictOf(au)}`,
        `REPORTED, NOT IN THE VERDICT: the pairings at 0.02 ${pairsAt(0.02).join("; ")}; distances ${dist}; audit means at 0.32 in rank order ${rank}; the climb from 1800 to 3600 ${climb}; the per-seed shifts of part H ${SEEDS.P32.map((s, i) => `${s} ${f4(h.d[i])}`).join(", ")}; the lowest mean power of any audit run among the four ${lr.id} ${lr.kw.toFixed(3)} kW; unpenalised priced gain ${shown.slice(1).map((a) => priceRow(a, unpenGainAt)).join("; ")}`,
    ];
}
const disjoint = (a, b) => a.to < b.from || b.to < a.from, near = (a, b) => Math.abs(a - b) < 1e-9;
export function checksOf(au) {
    const rows = [], n = au.range.to - au.range.from + 1, cells = ["dark", "lit"].flatMap((q) => ARM_IDS.map((a) => [q, a]));
    const sizes = cells.every(([q, a]) => au[q][a] && au[q][a].length === n);
    rows.push({ name: "SIZES", ok: sizes, text: `every arm flew ${n} ids in both conditions: ${sizes}` });
    const aligned = cells.every(([q, a]) => au[q][a] && au[q][a].every((r, i) => au[q].autopilot[i] && r.key === au[q].autopilot[i].key));
    rows.push({ name: "IDS ALIGNED", ok: aligned, text: `the ids are the same in every arm and condition: ${aligned}` });
    const inside = cells.every(([q, a]) => au[q][a] && au[q][a].every((r) => r.score > 0 && r.score < 1));
    rows.push({ name: "SCORES INSIDE (0, 1)", ok: inside, text: `no score outside (0, 1): ${inside}` });
    const watts = cells.every(([q, a]) => au[q][a] && au[q][a].every((r) => Number.isFinite(r.watts) && r.watts >= H15.MIN_WATTS && Number.isFinite(r.thrust)));
    rows.push({ name: "POWERS FINITE AND AT LEAST 200 W", ok: watts, text: `every mean power is a finite number of at least ${H15.MIN_WATTS} W and every mean thrust finite: ${watts}` });
    const event = !!au.dark.autopilot && au.dark.autopilot.some((r, i) => r.score !== au.lit.autopilot[i].score);
    rows.push({ name: "EVENT REACHES THE FLIGHT", ok: event, text: `the autopilot's dark and lit scores differ on at least one id: ${event}` });
    const ident = ["dark", "lit"].every((q) => au[q].law0 && au[q].law0.every((r, i) => au[q].autopilot[i] && ["score", "watts", "thrust"].every((k) => Math.abs(r[k] - au[q].autopilot[i][k]) < 1e-6)));
    rows.push({ name: "ZERO LAW IS THE AUTOPILOT", ok: ident, text: `law0 equals the autopilot in score, power and thrust on every id in both conditions (within 1e-6): ${ident}` });
    const fx = au.fixture, fixOk = !!fx && !!fx.real && !!fx.scripted && !!fx.scripted32 && Number.isFinite(fx.real.pen) && fx.real.pen === fx.real.h21 && Number.isFinite(fx.scripted.pen) && Math.abs(fx.scripted.pen - fx.scripted.expected) < 1e-12 && Number.isFinite(fx.scripted32.pen) && Math.abs(fx.scripted32.pen - fx.scripted32.expected) < 1e-12;
    rows.push({ name: "PENALISED OBJECTIVE IS H18'S WITHOUT A LOST RUN AND SCORES A LOST RUN 0", ok: fixOk, text: `on real flights with no lost run the penalised objective equals H21's (H18's) to the last digit, and a scripted lost run scores 0 at 0.02 (0.65 expected) and at 0.32 (-0.85 expected): ${fixOk}` });
    const s = au.search;
    const counted = Array.isArray(s) && s.length === 4 && SEEDS.P32.every((q) => s.filter((r) => r.group === "P32" && r.seed === q).length === 1) && s.every((r) => r.group === "P32" && Array.isArray(r.checkpoints) && J(r.checkpoints.map((k) => k.iter)) === J(CHECKPOINTS) && r.checkpoints.every((k) => wOk(k.weights) && Number.isFinite(k.trainScore) && Number.isFinite(k.heldScore))) && !!au.fresh && Array.isArray(au.fresh.nets) && au.fresh.nets.length === 4 && SEEDS.P32.every((q, i) => J(Array.from(au.fresh.nets[i])) === J(cpOf(s.find((r) => r.group === "P32" && r.seed === q), LAST).weights)) && wOk(au.wip);
    rows.push({ name: "4 SEARCHES, EACH SEED ONCE, EACH WITH SEVEN CHECKPOINTS OF 963 FINITE WEIGHTS", ok: !!counted, text: `4 network searches (the four seeds of P32), each with checkpoints at 900, 1200, 1500, 1800, 2400, 3000 and 3600 of 963 finite weights, and the 4 flown networks are the seeds' 3600-iteration weights in seed order: ${!!counted}` });
    const h = au.h75, cont = !!counted && !!h && Array.isArray(h.search) && (() => { try { return SEEDS.P32.every((q) => { const r = s.find((x) => x.seed === q), o = h.search.filter((x) => x.group === "P32" && x.seed === q); return o.length === 1 && r.startTrain === o[0].startTrain && J(r.checkpoints.slice(0, 4)) === J(o[0].checkpoints) && Array.isArray(r.resumes) && r.resumes[0] === FROM; }); } catch (e) { return false; } })();
    rows.push({ name: "THE CONTINUATION IS H75'S SEARCH", ok: cont, text: `in every record the checkpoints 900 to 1800 (weights, train and held-out values, accepted counts) and the start value equal H75's stored search record of that seed exactly, and the first resume is the continuation at 1800: ${cont}` });
    const priceOk = PRICE === 0.32 && Array.isArray(s) && s.length === 4 && s.every((r) => r.price === 0.32) && J(TRAIN) === J(X32.TRAIN) && s.every((r) => r.trainSize === 72);
    rows.push({ name: "THE PRICE IS 0.32 AND THE TRAIN SET H32'S 72 IDS", ok: !!priceOk, text: `the price of the loop and of every reading is 0.32, the train set is H32's 72 ids (26000-26023 and 30000-30047), and every search record carries both: ${!!priceOk}` });
    const bestAt = (() => { try { const c = champion(s, LAST); return s.every((r) => c.heldScore >= cpOf(r, LAST).heldScore) && J(c.weights) === J(cpOf(s.find((r) => r.seed === c.seed), LAST).weights); } catch (e) { return false; } })();
    rows.push({ name: "THE CHAMPION IS THE BEST HELD-OUT PENALISED OF THE FOUR AT 3600", ok: !!(counted && bestAt), text: `the group champion at 3600 has the largest held-out penalised value (at 0.32) of the four seeds (the first of a tie in seed order): ${!!(counted && bestAt)}` });
    const ol = au.old, h6 = au.h61;
    const stored = !!h && Array.isArray(h.search) && !!ol && Array.isArray(ol.p32) && ol.p32.length === 4 && !!h6 && Array.isArray(h6.search) && (() => { try { return SEEDS.P32.every((q, i) => J(Array.from(ol.p32[i])) === J(cpOf(h.search.find((r) => r.group === "P32" && r.seed === q), FROM).weights)) && X75.champion(h.search, FROM).seed === 26014 && J(Array.from(ol.p16)) === J(Array.from(X61.champion(h6.search, FROM).weights)) && X61.champion(h6.search, FROM).seed === 26012; } catch (e) { return false; } })();
    rows.push({ name: "THE P32 ARMS AND P16_26012 ARE THE STORED ONES", ok: !!stored, text: `p32_26011 to p32_26014 are the weights at 1800 of H75's stored search (p32_26014 its champion by H75's rule) and p16_26012 is the champion of H61's stored search by H61's rule: ${!!stored}` });
    const o = au.original, k = au.h27, lawRow = !!o && Array.isArray(o.search) && !!k && Array.isArray(k.laws) && k.laws.length === 1 && (() => { try { return J(X27.lawChampion(o.search, "Q04").law) === J(k.laws[0]); } catch (er) { return false; } })();
    const regc = lawRow && J(au.c02) === J(LAW_C02) && wOk(au.wip) && near(fingerprint(au.wip).sum, WIP_FINGERPRINT.sum) && near(fingerprint(au.wip).sumsq, WIP_FINGERPRINT.sumsq);
    rows.push({ name: "C02, WIP AND Q04 ARE THE REGISTERED ONES", ok: !!regc, text: `c02 is the registered law, wip has the shipped fingerprint, and q04 is the champion law of H27's stored Q04 search by H27's rule: ${!!regc}` });
    const seedsOk = J(SEEDS.P32) === J(X32.SEEDS.S02) && J(SEEDS.P32) === J(X75.SEEDS.P32) && Array.isArray(au.earlier) && SEEDS.P32.every((q) => au.earlier.includes(q)) && Array.isArray(s) && s.every((r) => SEEDS.P32.includes(r.seed));
    rows.push({ name: "THE SEEDS ARE H32'S FOUR", ok: seedsOk, text: `the four seeds are 26011-26014, H32's and H75's, and H32's stored search holds all four: ${seedsOk}` });
    const dj = [...TRAIN, HELD].every((q) => disjoint(q, au.range)) && au.range.from > EARLIER_AUDIT;
    rows.push({ name: "ID SETS DISJOINT, THE AUDIT PAST EVERY EARLIER ONE", ok: dj, text: `the audit ids do not overlap any train id (26000-26023 and 30000-30047) or the held-out ids 26100-26139, and start after H86's audit (${EARLIER_AUDIT}): ${dj}` });
    const pf = au.proof32, F = (r) => J([r.startTrain, r.lostFlights, r.iters, r.draws, r.finalWeights, r.checkpoints]);
    const proofOk = !!pf && !!pf.straight && !!pf.resumed && pf.killedAt === 6 && pf.resumedFrom === 4 && !!pf.config && pf.config.iters === 12 && F(pf.straight) === F(pf.resumed) && J(pf.straight.resumes) === "[]" && J(pf.resumed.resumes) === "[4]" && pf.resumed.draws > 0;
    rows.push({ name: "THE SEARCH IS RESUMABLE: H32'S RESUME PROOF", ok: !!proofOk, text: `H32's stored kill-and-resume pair (12 iterations, killed after iteration 6, resumed from the state at 4) is identical to the straight run, and the gate shows a finished search continued to a larger count equal to a straight run of that count: ${!!proofOk}` });
    return rows;
}
export function report(au) {
    const R = [`ROUND H87: a longer search (H75's four searches at 0.32, seeds 26011-26014, continued from 1800 to 3600 iterations, checkpoints added at 2400 / 3000 / 3600). Audit ids ${au.range.from}-${au.range.to} (${au.range.to - au.range.from + 1}), ${au.seconds} s, dark and lit; read once, penalised priced score at 0.32`];
    const checks = checksOf(au), bad = checks.filter((c) => !c.ok);
    for (const c of checks) R.push(`  ${c.ok ? "PASS" : "FAIL"} ${c.name}: ${c.text}`);
    if (bad.length) { R.push("A CHECK FAILED: the verdict below is NOT WEIGHED.", "BOTTOM LINE: NOT WEIGHED (a check failed)"); return R; }
    R.push("means (dark score / lit score; dark mean power kW; lit mean power kW; lost runs of 400):");
    for (const a of ARM_IDS) R.push(`  ${a.padEnd(11)} ${scoreMean(au, a, "dark").toFixed(4)} / ${scoreMean(au, a, "lit").toFixed(4)}   ${kwOf(au, a).toFixed(2)}   ${kwOf(au, a, "lit").toFixed(2)}   ${lostBoth(au, a)}`);
    R.push(`per arm: dark / lit gain over the autopilot, extra power (kW, dark / lit), penalised priced gain at 0.02 / 0.16 / 0.32:`);
    for (const a of ARM_IDS.slice(1)) R.push(`  ${a.padEnd(11)} ${f4(gainOf(au, a))} / ${f4(gainOf(au, a, "lit"))}  ${f3(extraKw(au, a))} / ${f3(extraKw(au, a, "lit"))}  ${[0.02, 0.16, 0.32].map((p) => f4(penGainAt(au, a, p))).join(" / ")}`);
    for (const l of bottomLines(au)) R.push(`BOTTOM LINE: ${l}`);
    return R;
}
