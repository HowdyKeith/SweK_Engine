// WebGLEngine/tools/ship/headToHead89.mjs -- UNNUMBERED (the version is chosen at ship time) (the command is tools/ship/headToHead89Cmd.mjs; the gate is tools/ship/headToHead89-selfcheck.mjs)
//
// ROUND H89 of brain/HEAD_TO_HEAD.md (registered before this file existed): A WARM START -- H88'S SEARCH AT 0.64 STARTED FROM H75'S 0.32 NETWORKS INSTEAD OF WIP. H88's search byte for byte (H75's, H32's: the 963 weights of network-Wip's shape, the (1+1)-ES, PS.mutate of 1 to 4 weights
// sigma 0.3, H28's flyPen, 160 s, 1800 iterations, checkpoints at 900 / 1200 / 1500 / 1800, resumable, H32's 72 train ids, held-out ids 26100-26139, price 0.64, the generator of each seed as in H88) on H88's seeds 26011-26014, group W64, with ONE change: the first parent of seed s is
// p32_s, the 1800-iteration weights of H75's stored search of that seed. Each record carries the first parent's fingerprint. The champion per checkpoint by held-out value (at 0.64); the four 1800-iteration networks w64_<seed> are audited each by itself on 200 fresh ids, read at 0.64 on the
// penalised priced score, against c02, q04 (H27's champion law of 0.04), their starts p32_<seed> (H75's four) and their cold twins p64_<seed> (H88's four, p64_26013 H88's champion).
// Reads and writes nothing itself (the command hands in the weights, the stored results and the file functions).
"use strict";
import * as B from "../../brain/switchboard.mjs";
import * as PS from "../../brain/pilotSubPolicy.mjs";
import * as H15 from "./headToHead15.mjs";
import * as H16 from "./headToHead16.mjs";
import * as X27 from "./headToHead27.mjs";
import * as X30 from "./headToHead30.mjs";
import * as X32 from "./headToHead32.mjs";
import * as X75 from "./headToHead75.mjs";
import * as X88 from "./headToHead88.mjs";

export const IDS = Object.freeze({ from: 108400, to: 108599 }), SECONDS = X27.SECONDS, WEIGHT_COUNT = X27.WEIGHT_COUNT, LAW_C02 = X27.LAW_C02, PRICE = 0.64;
export const TRAIN = X32.TRAIN, HELD = X32.HELD, SIGMA = X30.SIGMA, MAXK = X30.MAXK;
export const ITERS = X32.ITERS, CHECKPOINTS = X32.CHECKPOINTS, STATE_EVERY = X32.STATE_EVERY, STATE_VERSION = X32.STATE_VERSION;
export const GROUPS = Object.freeze(["W64"]), SEEDS = Object.freeze({ W64: [26011, 26012, 26013, 26014] }), TRAIN_SIZE = 72, EARLIER_AUDIT = 108399;
export const S_IDS = Object.freeze(SEEDS.W64.map((s) => "p32_" + s)), H_IDS = Object.freeze(SEEDS.W64.map((s) => "p64_" + s)), N_IDS = Object.freeze(SEEDS.W64.map((s) => "w64_" + s));
export const ARM_IDS = Object.freeze(["autopilot", "law0", "c02", "q04", ...S_IDS, ...H_IDS, ...N_IDS]);
export const fingerprint = X27.fingerprint, WIP_FINGERPRINT = X27.WIP_FINGERPRINT, netArm = X27.netArm, flyPen = X32.flyPen, saveStateAtomic = X32.saveStateAtomic, generatorAfter = X32.generatorAfter;
const J = JSON.stringify, avg = (xs) => xs.reduce((p, q) => p + q, 0) / xs.length;
const wOk = (w) => (Array.isArray(w) || ArrayBuffer.isView(w)) && w.length === WEIGHT_COUNT && Array.from(w).every(Number.isFinite);
const isInt = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
const idCount = (rs) => rs.reduce((n, r) => n + r.to - r.from + 1, 0);
/** The flights of one full search over a train set of `size` ids: (iterations + 1) evaluations of 2 x size flights and four held-out evaluations of 2 x 40 flights (259664 at 72 ids). */
export const flightsOf = (size) => (ITERS + 1) * 2 * size + CHECKPOINTS.length * 2 * (HELD.to - HELD.from + 1);
/** Reads and validates a state file of a W64 search (null when there is none): H32's validation, and the state must carry the price 0.64 and the train size 72. */
export function loadState(io, file, ctx = {}) {
    if (!io.existsSync(file)) return null;
    let s; try { s = JSON.parse(io.readFileSync(file, "utf8")); } catch (e) { throw new Error(`headToHead89.loadState: ${file} is not JSON (${String(e.message).slice(0, 80)})`); }
    X32.validateState(s, { iters: ITERS, checkpoints: CHECKPOINTS, ...ctx, group: "W64" });
    if (s.price !== PRICE) throw new Error(`headToHead89.loadState: the state's price is ${J(s.price)}, not ${PRICE}`);
    if (s.trainSize !== TRAIN_SIZE) throw new Error(`headToHead89.loadState: the state's train size is ${J(s.trainSize)}, not ${TRAIN_SIZE}`);
    return s;
}
/**
 * One RESUMABLE network search of the group W64 from `start` (the seed's first parent): H88's loop and generator stream exactly with the price and the train set handed in (`opts.price`, default 0.64; `opts.train`, default H32's 72 ids; the gate compares it with H88's on the same seed and start).
 * `save(state)` after every `stateEvery` iterations and every checkpoint (each state carries the price and the train size); `state` resumes (it must carry the price and the train size used); `onIteration(n)` after iteration n.
 * Returns { seed, group, price, trainSize, startPrint, startTrain, lostFlights, iters, checkpoints: [{ iter, weights, trainScore, heldScore, accepted }], draws, finalWeights, resumes }, `startPrint` the fingerprint of `start`.
 */
export function longSearch(seed, group, start, { price = PRICE, iters = ITERS, checkpoints = CHECKPOINTS, stateEvery = STATE_EVERY, sigma = SIGMA, maxK = MAXK, train = TRAIN, held = HELD, seconds = SECONDS, flyFn = flyPen, state = null, save = null, onIteration = null } = {}) {
    if (!GROUPS.includes(group)) throw new Error(`headToHead89: the group must be one of ${GROUPS.join(", ")}, got ${J(group)}`);
    if (!wOk(start)) throw new Error(`headToHead89.longSearch: the start must be ${WEIGHT_COUNT} finite weights`);
    if (!isInt(stateEvery, 1, 1e9)) throw new Error("headToHead89.longSearch: stateEvery must be a positive integer");
    if (!(typeof price === "number" && price >= 0)) throw new Error(`headToHead89.longSearch: the price must be a number of 0 or more, got ${J(price)}`);
    const size = idCount(train), startPrint = fingerprint(Array.from(start));
    if (state && state.price !== price) throw new Error(`headToHead89.longSearch: the state's price is ${J(state.price)}, not ${price}`);
    if (state && state.trainSize !== size) throw new Error(`headToHead89.longSearch: the state's train size is ${J(state.trainSize)}, not ${size}`);
    const c = { lost: 0 }, f = (arm, range, secs, ev) => { const out = flyFn(arm, range, secs, ev); if (out.some((r) => r.bad)) c.lost++; return out; }, obj = (w, r) => X30.netObj(w, r, price, seconds, f);
    let w, best, accepted, draws, cps, startTrain, resumes, first;
    if (state) { X32.validateState(state, { seed, group, iters, checkpoints }); w = Float32Array.from(state.weights); best = state.best; accepted = state.accepted; draws = state.draws; cps = state.checkpoints.map((k) => ({ ...k })); startTrain = state.startTrain; c.lost = state.lost; resumes = [...state.resumes, state.iter]; first = state.iter; }
    else { w = Float32Array.from(start); best = obj(w, train); accepted = 0; draws = 0; cps = []; startTrain = best; resumes = []; first = 0; }
    const gen = generatorAfter(seed, draws), rng = () => { draws++; return gen(); };
    for (let it = first; it < iters; it++) {
        const cand = PS.mutate(w, sigma, rng, maxK), sc = obj(cand, train);
        if (sc >= best) { w = cand; best = sc; accepted++; }
        const n = it + 1; let cp = false;
        if (checkpoints.includes(n)) { cps.push({ iter: n, weights: Array.from(w), trainScore: best, heldScore: obj(w, [held]), accepted }); cp = true; }
        if (save && (cp || n % stateEvery === 0)) save({ version: STATE_VERSION, seed, group, iters, iter: n, weights: Array.from(w), best, accepted, lost: c.lost, draws, startTrain, resumes: [...resumes], checkpoints: cps.map((k) => ({ ...k })), price, trainSize: size });
        if (onIteration) onIteration(n);
    }
    return { seed, group, price, trainSize: size, startPrint, startTrain, lostFlights: c.lost, iters, checkpoints: cps, draws, finalWeights: Array.from(w), resumes };
}
const cpOf = (r, iter) => (r.checkpoints || []).find((q) => q.iter === iter);
/** The champion of the group at a checkpoint: the best held-out penalised value (at 0.64) of its four seeds, the first of a tie in seed order; { seed, ...checkpoint }. */
export function champion(rows, iter) {
    const seeds = SEEDS.W64, mine = Array.isArray(rows) ? rows.filter((r) => r && r.group === "W64") : [];
    if (!CHECKPOINTS.includes(iter) || mine.length !== seeds.length || !seeds.every((s) => mine.filter((r) => r.seed === s).length === 1) || !mine.every((r) => cpOf(r, iter))) throw new Error(`headToHead89.champion: group W64 needs one search for each of the seeds ${seeds.join(", ")}, each with a checkpoint at ${iter}`);
    let b = null; for (const s of seeds) { const r = mine.find((q) => q.seed === s), k = cpOf(r, iter); if (b === null || k.heldScore > b.heldScore) b = { seed: s, ...k }; } return b;
}
const LAST = CHECKPOINTS[CHECKPOINTS.length - 1];
const lawOkW = (w) => Array.isArray(w) && w.length === 4 && w.every(Number.isFinite);
/** The 15 arms as { id: arm }: `h27` = { laws: [q04] }; `old` = { p32: [H75's four 1800-iteration networks in seed order], p64: [H88's four in seed order] }; `fresh` = { nets: [the four warm networks in seed order] }. */
export function armsOf(wip, h27, old, fresh) {
    if (!wOk(wip)) throw new Error(`headToHead89.armsOf: wip must be ${WEIGHT_COUNT} finite weights`);
    if (!h27 || !Array.isArray(h27.laws) || h27.laws.length !== 1 || !h27.laws.every(lawOkW)) throw new Error("headToHead89.armsOf: h27 is { laws: [the 4-weight law of 0.04] }");
    if (!old || !Array.isArray(old.p32) || old.p32.length !== 4 || !old.p32.every(wOk) || !Array.isArray(old.p64) || old.p64.length !== 4 || !old.p64.every(wOk)) throw new Error("headToHead89.armsOf: old is { p32: four 963-weight vectors, p64: four 963-weight vectors }");
    if (!fresh || !Array.isArray(fresh.nets) || fresh.nets.length !== 4 || !fresh.nets.every(wOk)) throw new Error("headToHead89.armsOf: fresh is { nets: four 963-weight vectors }");
    const out = { autopilot: B.flyingArms({})[0], law0: H16.lawArm("law0", [0, 0, 0, 0]), c02: H16.lawArm("c02", LAW_C02), q04: H16.lawArm("q04", h27.laws[0]) };
    S_IDS.forEach((id, i) => { out[id] = netArm(id, old.p32[i]); }); H_IDS.forEach((id, i) => { out[id] = netArm(id, old.p64[i]); }); N_IDS.forEach((id, i) => { out[id] = netArm(id, fresh.nets[i]); });
    return Object.fromEntries(ARM_IDS.map((id) => [id, out[id]]));
}
/** The arms of `arms` (default all 15; the autopilot is always flown) on `range` ids, dark and lit. */
export function audit(wip, h27, old, fresh, { range = IDS, seconds = SECONDS, arms = ARM_IDS, flyFn = flyPen, search = null, original = null, h32 = null, h75 = null, h88 = null, startVals = null, proof32 = null, fixture = null } = {}) {
    const all = armsOf(wip, h27, old, fresh), want = [...new Set(["autopilot", ...arms])];
    for (const a of want) if (!all[a]) throw new Error(`headToHead89.audit: no arm ${a}`);
    const dark = {}, lit = {};
    for (const a of want) { dark[a] = flyFn(all[a], range, seconds, "dropout"); lit[a] = flyFn(all[a], range, seconds, null); }
    return { dark, lit, range, seconds, wip, h27, old, fresh, search, original, h32, h75, h88, startVals, proof32, fixture, c02: all.c02.entry().weights };
}
/** The penalised value at the price on the 72 train ids of each first parent (H75's four, in seed order), computed in this round. */
export const startVals = (starts, { seconds = SECONDS, flyFn = flyPen, train = TRAIN, price = PRICE } = {}) => starts.map((w) => X30.netObj(Float32Array.from(w), train, price, seconds, flyFn));
/** H27's fixtures (at 0.02) and a scripted lost run at 0.64: { real, scripted, scripted64: { pen, expected } } (one of four dark runs lost scores 0: 0.5 x (0.6 + 0.9) - 0.64 x 5). */
export function fixtureOf(o = {}) {
    const f = X27.fixtureOf(o), script = (arm, r, s, ev) => Array.from({ length: 4 }, (_, i) => ({ key: "k" + i, score: ev === "dropout" ? 0.8 : 0.9, bad: ev === "dropout" && i === 0, watts: 5000, thrust: 0 }));
    return { ...f, scripted64: { pen: X27.penObjective(H16.lawArm("c02", LAW_C02), { from: 1, to: 4 }, 0.64, 10, script), expected: 0.5 * (0.6 + 0.9) - 0.64 * 5 } };
}
export const gainOf = H15.gainOf, extraKw = H15.extraKw, kwOf = H15.kwOf, scoreMean = H15.meanOf, extraPower = X27.extraPower;
export const penGainAt = X27.penGainAt, penPair = X27.penPair, unpenGainAt = X27.unpenGainAt, lostBoth = X27.lostBoth, penRunsAt = X27.penRunsAt;
const word = (r) => (r === "BETTER" ? "BEATS" : r === "WORSE" ? "IS BEHIND" : "TIES");
const pen = (au, a, b, p = PRICE) => penPair(au, a, b, p);
/** An arm's mean penalised priced score at a price (default 0.64) over the audit ids. */
export const penMean = (au, a, p = PRICE) => avg(penRunsAt(au, a, p).map((r) => r.score));
/** An arm's mean power in kW over the audit ids: the mean of its dark and lit mean powers. */
export const meanPower = (au, a) => (avg(au.dark[a].map((r) => r.watts)) + avg(au.lit[a].map((r) => r.watts))) / 2000;
/** The arm id of the warm champion at 1800 and of H88's champion (H88's rule on H88's stored search). */
export const champArm = (au) => "w64_" + champion(au.search, LAST).seed;
export const champ88 = (au) => "p64_" + X88.champion(au.h88.search, LAST).seed;
/** Each w64_<seed> against `pre`_<seed> at 0.64 (pre "p64" for the cold twin, "p32" for the start): { ahead, behind, tied }. */
export function twinsOf(au, pre) { let ahead = 0, behind = 0, tied = 0; for (const s of SEEDS.W64) { const r = pen(au, "w64_" + s, pre + "_" + s).reading; if (r === "BETTER") ahead++; else if (r === "WORSE") behind++; else tied++; } return { ahead, behind, tied }; }
/** Part H: per seed the audit mean at 0.64 of w64 minus that of p64; x the mean of the four, se the sample standard deviation of the four over 2 (the square root of four); within when |x| is at most 2 se. */
export function shiftOf(au) {
    const d = SEEDS.W64.map((s) => penMean(au, "w64_" + s) - penMean(au, "p64_" + s)), x = avg(d), sd = Math.sqrt(d.reduce((t, v) => t + (v - x) * (v - x), 0) / (d.length - 1)), se = sd / 2;
    return { d, x, se, within: Math.abs(x) <= 2 * se };
}
/** Part G: the warm champion's mean power strictly below H88's champion's. */
export const belowH88 = (au) => meanPower(au, champArm(au)) < meanPower(au, champ88(au));
/** The registered verdict, eight parts joined by "; " (part H carries its own "; WITHIN 2 SE OF ZERO" clause, as H87's did); every part is read at 0.64. */
export function verdictOf(au) {
    const c = champArm(au), c88 = champ88(au), rd = (b) => word(pen(au, c, b).reading), lost = N_IDS.filter((a) => lostBoth(au, a) > 0).map((a) => `${a} ${lostBoth(au, a)}`), notBehind = N_IDS.filter((a) => pen(au, a, "c02").reading !== "WORSE").length;
    const t = twinsOf(au, "p64"), u = twinsOf(au, "p32"), h = shiftOf(au);
    return [`THE WARM CHAMPION ${rd("c02")} C02`, `THE WARM CHAMPION ${rd(c88)} H88'S CHAMPION`, `AGAINST THE COLD START: ${t.ahead} AHEAD, ${t.behind} BEHIND, ${t.tied} TIED`, `AGAINST THEIR START: ${u.ahead} AHEAD, ${u.behind} BEHIND, ${u.tied} TIED`,
        `LOST SUBS IN THE W64 NETWORKS: ${lost.length ? lost.join(", ") : "NONE"}`, `NETWORKS NOT BEHIND C02: ${notBehind} OF 4`, `THE WARM CHAMPION'S MEAN POWER IS BELOW H88'S CHAMPION'S: ${belowH88(au) ? "YES" : "NO"}`,
        `WARM MINUS COLD MEAN AUDIT VALUE: ${h.x.toFixed(4)} (se ${h.se.toFixed(4)}); WITHIN 2 SE OF ZERO: ${h.within ? "YES" : "NO"}`].join("; ");
}
const f4 = (x) => (x >= 0 ? "+" : "") + x.toFixed(4), f2 = (x) => (x >= 0 ? "+" : "") + x.toFixed(2), f3 = (x) => (x >= 0 ? "+" : "") + x.toFixed(3);
const fmt = (p) => `${f4(p.mean)} (se ${p.se.toFixed(4)}; better ${p.better}, worse ${p.worse}, same ${p.same}) ${p.reading}`;
const meanThrust = (au, a) => avg(au.dark[a].map((r) => r.thrust));
/** The L1 distance between two weight vectors. */
export const l1 = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) d += Math.abs(a[i] - b[i]); return d; };
/** The generalisation gap (train minus held-out value at 0.64) of the group champion at each checkpoint and of every seed at 1800. */
export function gapsOf(au) {
    const g = (c) => c.trainScore - c.heldScore;
    return { champ: CHECKPOINTS.map((it) => g(champion(au.search, it))), seeds: SEEDS.W64.map((s) => g(cpOf(au.search.find((r) => r.seed === s && r.group === "W64"), LAST))) };
}
/** The lowest mean power (kW, mean of dark and lit) of any audit run among the four warm networks: { id, kw }. */
export function lowestRun(au) {
    let b = null; for (const id of N_IDS) au.dark[id].forEach((r, i) => { const kw = (r.watts + au.lit[id][i].watts) / 2000; if (b === null || kw < b.kw) b = { id, kw }; }); return b;
}
/** The pairings of the PAIRED lines: the warm champion against c02, q04 and H88's champion; each warm network against its cold twin and against its start. */
const pairsAt = (au, p) => { const c = champArm(au); return [...["c02", "q04", champ88(au)].map((b) => `${c} minus ${b} at ${p} ${fmt(pen(au, c, b, p))}`), ...SEEDS.W64.flatMap((s) => ["p64", "p32"].map((q) => `w64_${s} minus ${q}_${s} at ${p} ${fmt(pen(au, "w64_" + s, q + "_" + s, p))}`))]; };
export function bottomLines(au) {
    const shown = ["autopilot", "c02", "q04", ...S_IDS, ...H_IDS, ...N_IDS], priceRow = (a, f) => `${a} ${[0.16, 0.32, 0.64].map((p) => f4(f(au, a, p))).join(" / ")}`, c = champArm(au), c88 = champ88(au);
    const arm = (a) => `${a} ${scoreMean(au, a, "dark").toFixed(4)} / ${scoreMean(au, a, "lit").toFixed(4)}, ${kwOf(au, a).toFixed(2)} kW, thrust ${meanThrust(au, a).toFixed(2)}`;
    const search = au.search.filter((r) => r.group === "W64").map((r) => `${r.seed} [start ${r.startTrain.toFixed(4)}; ${r.checkpoints.map((k) => `${k.iter}: train ${k.trainScore.toFixed(4)} held ${k.heldScore.toFixed(4)} acc ${k.accepted}`).join("; ")}] (${r.lostFlights} lost-flights)`).join(", ");
    const champs = CHECKPOINTS.map((it) => `${it}: seed ${champion(au.search, it).seed} held ${champion(au.search, it).heldScore.toFixed(4)}`).join(", ");
    const gp = gapsOf(au), gaps = `W64 champion ${gp.champ.map((x) => x.toFixed(4)).join(" / ")} at 900 / 1200 / 1500 / 1800, each seed at 1800 ${SEEDS.W64.map((s, i) => `${s} ${gp.seeds[i].toFixed(4)}`).join(", ")}`;
    const lostIds = ARM_IDS.slice(1).flatMap((a) => ["dark", "lit"].flatMap((q) => au[q][a].filter((r) => r.bad).map((r) => `${a} ${q} ${r.key}`)));
    const rank = [...S_IDS, ...H_IDS, ...N_IDS].map((a) => [a, penMean(au, a)]).sort((p, q) => q[1] - p[1]).map(([a, v]) => `${a} ${v.toFixed(4)}`).join(", ");
    const dist = SEEDS.W64.map((s, i) => `w64_${s} L1 ${l1(au.fresh.nets[i], au.old.p32[i]).toFixed(2)} from its start, ${l1(au.fresh.nets[i], au.old.p64[i]).toFixed(2)} from its cold twin`).join("; ");
    const power = shown.map((a) => `${a} ${meanPower(au, a).toFixed(2)}`).join(", "), lr = lowestRun(au), h = shiftOf(au);
    return [
        `SEARCH W64 (price 0.64, 72 train ids, seeds 26011-26014, each started from H75's 1800-iteration network of the same seed; start value, then train / held-out penalised value (at 0.64) and accepted count at each checkpoint): ${search}`,
        `RESUMES: ${au.search.map((r) => `${r.seed} ${r.resumes.length ? "resumed from " + r.resumes.join(", ") : "never resumed"}`).join("; ")}`,
        `CHAMPIONS PER CHECKPOINT: ${champs}; the warm champion at 1800 is ${c} (the best warm network on the audit at 0.64: ${[...N_IDS].sort((p, q) => penMean(au, q) - penMean(au, p))[0]}); H88's champion is ${c88}`,
        `GENERALISATION GAP (train value minus held-out value): ${gaps}`,
        `AUDIT (dark / lit mean score, dark mean power, mean dark thrust): ${shown.map(arm).join("; ")}`,
        `LOST (runs lost of 400): ${ARM_IDS.slice(1).map((a) => `${a} ${lostBoth(au, a)}`).join(", ")}; the lost runs: ${lostIds.length ? lostIds.join(", ") : "none"}`,
        `POWER (mean of the dark and lit mean powers, kW): ${power}; the warm champion ${meanPower(au, c).toFixed(2)} against H88's champion ${meanPower(au, c88).toFixed(2)} (${f2(meanPower(au, c) - meanPower(au, c88))})`,
        `EXTRA POWER (mean of dark and lit extra kW over the autopilot): ${shown.slice(1).map((a) => `${a} ${f2(extraPower(au, a))}`).join("; ")}`,
        `PENALISED PRICED GAIN (at 0.16 / 0.32 / 0.64): ${shown.slice(1).map((a) => priceRow(a, penGainAt)).join("; ")}`,
        `PAIRED AT 0.64 (penalised priced score): ${pairsAt(au, 0.64).join("; ")}`,
        `PAIRED AT 0.32: ${pairsAt(au, 0.32).join("; ")}`,
        `VERDICT: ${verdictOf(au)}`,
        `REPORTED, NOT IN THE VERDICT: distances ${dist}; audit means at 0.64 in rank order ${rank}; the per-seed shifts of part H ${SEEDS.W64.map((s, i) => `${s} ${f4(h.d[i])}`).join(", ")}; the lowest mean power of any audit run among the four ${lr.id} ${lr.kw.toFixed(3)} kW; mean dark thrust ${N_IDS.map((a) => `${a} ${meanThrust(au, a).toFixed(3)}`).join(", ")}; lost flights in the searches ${au.search.map((r) => `${r.seed} ${r.lostFlights}`).join(", ")}; unpenalised priced gain ${shown.slice(1).map((a) => priceRow(a, unpenGainAt)).join("; ")}`,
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
    const fx = au.fixture, fixOk = !!fx && !!fx.real && !!fx.scripted && !!fx.scripted64 && Number.isFinite(fx.real.pen) && fx.real.pen === fx.real.h21 && Number.isFinite(fx.scripted.pen) && Math.abs(fx.scripted.pen - fx.scripted.expected) < 1e-12 && Number.isFinite(fx.scripted64.pen) && Math.abs(fx.scripted64.pen - fx.scripted64.expected) < 1e-12;
    rows.push({ name: "PENALISED OBJECTIVE IS H18'S WITHOUT A LOST RUN AND SCORES A LOST RUN 0", ok: fixOk, text: `on real flights with no lost run the penalised objective equals H21's (H18's) to the last digit, and a scripted lost run scores 0 at 0.02 (0.65 expected) and at 0.64 (-2.45 expected): ${fixOk}` });
    const s = au.search;
    const counted = Array.isArray(s) && s.length === 4 && SEEDS.W64.every((q) => s.filter((r) => r.group === "W64" && r.seed === q).length === 1) && s.every((r) => r.group === "W64" && Array.isArray(r.checkpoints) && J(r.checkpoints.map((k) => k.iter)) === J(CHECKPOINTS) && r.checkpoints.every((k) => wOk(k.weights) && Number.isFinite(k.trainScore) && Number.isFinite(k.heldScore))) && !!au.fresh && Array.isArray(au.fresh.nets) && au.fresh.nets.length === 4 && SEEDS.W64.every((q, i) => J(Array.from(au.fresh.nets[i])) === J(cpOf(s.find((r) => r.group === "W64" && r.seed === q), LAST).weights)) && wOk(au.wip);
    rows.push({ name: "4 SEARCHES, EACH SEED ONCE, EACH WITH FOUR CHECKPOINTS OF 963 FINITE WEIGHTS", ok: !!counted, text: `4 network searches (the four seeds of W64), each with checkpoints at 900, 1200, 1500 and 1800 of 963 finite weights, and the 4 flown networks are the seeds' 1800-iteration weights in seed order: ${!!counted}` });
    const priceOk = PRICE === 0.64 && Array.isArray(s) && s.length === 4 && s.every((r) => r.price === 0.64) && J(TRAIN) === J(X32.TRAIN) && idCount(TRAIN) === 72 && s.every((r) => r.trainSize === 72);
    rows.push({ name: "THE PRICE IS 0.64 AND THE TRAIN SET H32'S 72 IDS", ok: !!priceOk, text: `the price of the loop and of every reading is 0.64, the train set is H32's 72 ids (26000-26023 and 30000-30047), and every search record carries both: ${!!priceOk}` });
    const ol = au.old, sv = au.startVals;
    const first = !!counted && !!ol && Array.isArray(ol.p32) && ol.p32.length === 4 && ol.p32.every(wOk) && Array.isArray(sv) && sv.length === 4 && sv.every(Number.isFinite) && SEEDS.W64.every((q, i) => { const r = s.find((x) => x.seed === q), fp = fingerprint(Array.from(ol.p32[i])); return !!r.startPrint && r.startPrint.count === fp.count && near(r.startPrint.sum, fp.sum) && near(r.startPrint.sumsq, fp.sumsq) && r.startTrain === sv[i]; });
    rows.push({ name: "THE FIRST PARENT IS P32_<SEED>", ok: !!first, text: `every search's first parent has the fingerprint of p32_<seed> (H75's 1800-iteration network of the same seed) and exactly that network's penalised value at 0.64 on the 72 train ids (computed in this round): ${!!first}` });
    const bestAt = (() => { try { const c = champion(s, LAST); return s.every((r) => c.heldScore >= cpOf(r, LAST).heldScore) && J(c.weights) === J(cpOf(s.find((r) => r.seed === c.seed), LAST).weights); } catch (e) { return false; } })();
    rows.push({ name: "THE CHAMPION IS THE BEST HELD-OUT PENALISED OF THE FOUR AT 1800", ok: !!(counted && bestAt), text: `the group champion at 1800 has the largest held-out penalised value (at 0.64) of the four seeds (the first of a tie in seed order): ${!!(counted && bestAt)}` });
    const h = au.h75, h8 = au.h88;
    const stored = !!h && Array.isArray(h.search) && !!ol && Array.isArray(ol.p32) && ol.p32.length === 4 && Array.isArray(ol.p64) && ol.p64.length === 4 && !!h8 && Array.isArray(h8.search) && (() => { try { return X75.SEEDS.P32.every((q, i) => J(Array.from(ol.p32[i])) === J(cpOf(h.search.find((r) => r.group === "P32" && r.seed === q), LAST).weights)) && J(X75.SEEDS.P32) === J(SEEDS.W64) && X88.SEEDS.P64.every((q, i) => J(Array.from(ol.p64[i])) === J(cpOf(h8.search.find((r) => r.group === "P64" && r.seed === q), LAST).weights)) && X88.champion(h8.search, LAST).seed === 26013; } catch (e) { return false; } })();
    rows.push({ name: "THE P32 AND P64 ARMS ARE THE STORED ONES", ok: !!stored, text: `p32_26011 to p32_26014 are the weights at 1800 of H75's stored search and p64_26011 to p64_26014 those of H88's stored search (p64_26013 its champion by H88's rule): ${!!stored}` });
    const o = au.original, k = au.h27, lawRow = !!o && Array.isArray(o.search) && !!k && Array.isArray(k.laws) && k.laws.length === 1 && (() => { try { return J(X27.lawChampion(o.search, "Q04").law) === J(k.laws[0]); } catch (er) { return false; } })();
    const regc = lawRow && J(au.c02) === J(LAW_C02) && wOk(au.wip) && near(fingerprint(au.wip).sum, WIP_FINGERPRINT.sum) && near(fingerprint(au.wip).sumsq, WIP_FINGERPRINT.sumsq);
    rows.push({ name: "C02, WIP AND Q04 ARE THE REGISTERED ONES", ok: !!regc, text: `c02 is the registered law, wip has the shipped fingerprint, and q04 is the champion law of H27's stored Q04 search by H27's rule: ${!!regc}` });
    const h2 = au.h32, seedsOk = J(SEEDS.W64) === J(X32.SEEDS.S02) && J(SEEDS.W64) === J(X88.SEEDS.P64) && !!h2 && Array.isArray(h2.search) && SEEDS.W64.every((q) => h2.search.some((r) => r.seed === q)) && Array.isArray(s) && s.every((r) => SEEDS.W64.includes(r.seed));
    rows.push({ name: "THE SEEDS ARE H32'S FOUR", ok: !!seedsOk, text: `the four seeds are 26011-26014, H32's, H75's and H88's, and H32's stored search holds all four: ${!!seedsOk}` });
    const dj = [...TRAIN, HELD].every((q) => disjoint(q, au.range)) && au.range.from > EARLIER_AUDIT;
    rows.push({ name: "ID SETS DISJOINT, THE AUDIT PAST EVERY EARLIER ONE", ok: dj, text: `the audit ids do not overlap any train id (26000-26023 and 30000-30047) or the held-out ids 26100-26139, and start after H88's audit (${EARLIER_AUDIT}): ${dj}` });
    const pf = au.proof32, F = (r) => J([r.startTrain, r.lostFlights, r.iters, r.draws, r.finalWeights, r.checkpoints]);
    const proofOk = !!pf && !!pf.straight && !!pf.resumed && pf.killedAt === 6 && pf.resumedFrom === 4 && !!pf.config && pf.config.iters === 12 && F(pf.straight) === F(pf.resumed) && J(pf.straight.resumes) === "[]" && J(pf.resumed.resumes) === "[4]" && pf.resumed.draws > 0;
    rows.push({ name: "THE SEARCH IS RESUMABLE: H32'S RESUME PROOF", ok: !!proofOk, text: `H32's stored kill-and-resume pair (12 iterations, killed after iteration 6, resumed from the state at 4) is identical to the straight run, and the gate shows this search's own: ${!!proofOk}` });
    return rows;
}
export function report(au) {
    const R = [`ROUND H89: a warm start at 0.64 (H88's search on seeds 26011-26014, each started from H75's 0.32 network of the same seed: 72 train ids, 1800 iterations, checkpoints at 900 / 1200 / 1500 / 1800). Audit ids ${au.range.from}-${au.range.to} (${au.range.to - au.range.from + 1}), ${au.seconds} s, dark and lit; read once, penalised priced score at 0.64`];
    const checks = checksOf(au), bad = checks.filter((c) => !c.ok);
    for (const c of checks) R.push(`  ${c.ok ? "PASS" : "FAIL"} ${c.name}: ${c.text}`);
    if (bad.length) { R.push("A CHECK FAILED: the verdict below is NOT WEIGHED.", "BOTTOM LINE: NOT WEIGHED (a check failed)"); return R; }
    R.push("means (dark score / lit score; dark mean power kW; lit mean power kW; lost runs of 400):");
    for (const a of ARM_IDS) R.push(`  ${a.padEnd(10)} ${scoreMean(au, a, "dark").toFixed(4)} / ${scoreMean(au, a, "lit").toFixed(4)}   ${kwOf(au, a).toFixed(2)}   ${kwOf(au, a, "lit").toFixed(2)}   ${lostBoth(au, a)}`);
    R.push(`per arm: dark / lit gain over the autopilot, extra power (kW, dark / lit), penalised priced gain at 0.16 / 0.32 / 0.64:`);
    for (const a of ARM_IDS.slice(1)) R.push(`  ${a.padEnd(10)} ${f4(gainOf(au, a))} / ${f4(gainOf(au, a, "lit"))}  ${f3(extraKw(au, a))} / ${f3(extraKw(au, a, "lit"))}  ${[0.16, 0.32, 0.64].map((p) => f4(penGainAt(au, a, p))).join(" / ")}`);
    for (const l of bottomLines(au)) R.push(`BOTTOM LINE: ${l}`);
    return R;
}
