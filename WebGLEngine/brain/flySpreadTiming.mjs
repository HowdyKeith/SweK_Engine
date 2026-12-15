// WebGLEngine/brain/flySpreadTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flySpread-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 36 (committed at cd01a2cd7, before this file existed).
//
// THE 1024-BODY COST, REPEATED. 34.3 read 2.25 ms over one body, 35.3 read 0.45. One LAUNCH is one page on a fresh browser and device holding one field per N of its ladder (2p's still balls, one level), counted
// once, then rounds of every N ascending: a pipelined block and a few lone steps (brain/flyManyTiming.mjs's handle and blocks). Its cost: median(top N) - median(1), pipelined and lone. Two pages -- (P) the pair
// 1, 1024 and (L) the ladder 1, 16, 128, 1024 -- launched P, L, P, L; their spread compared. Pure but for ./flyManyTiming.mjs (itself pure). NOTHING IS ASSERTED ON TIME.
"use strict";
import { manyStats, pipeBlock, loneSteps } from "./flyManyTiming.mjs";

/** Register 36's configuration. */
export const SPREAD_REGISTERED = Object.freeze({ size: 256, rounds: 2, reps: 10, warmup: 2, lone: 2, frames: 6, advance: 1.5, ring: 2,
    pages: Object.freeze({ P: Object.freeze([1, 1024]), L: Object.freeze([1, 16, 128, 1024]) }), launches: Object.freeze(["P", "L", "P", "L"]) });
/** The thresholds of register 36. */
export const SPREAD_THRESHOLDS = Object.freeze({ span: 1.0, pageGap: 0.5, lo: 0.45, hi: 2.25, lone: 0.5 });
/** What one lone frame claims at every N. */
export const SPREAD_CLAIM = Object.freeze({ calls: 1, cbs: 2 });

const whole = (name, what, x, lo) => { if (!Number.isInteger(x) || x < lo) throw new Error(`${name}: ${what} ${x} -- a whole number, at least ${lo}`); };
const mid = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length, m = n >> 1; return n % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;

/**
 * One launch on `h` (flyManyTiming.makeManyHandle over this page's ladder): every N counted, then `rounds` rounds of every N ascending, a pipelined block and `lone` lone steps.
 * Returns { ladder, rounds, reps, warmup, lone, counted, pipe: { N: stats }, alone: { N: stats }, perRound: { N: [pipelined medians] }, cost: { pipe, lone } }.
 */
export async function runLaunch(h, { rounds = SPREAD_REGISTERED.rounds, reps = SPREAD_REGISTERED.reps, warmup = SPREAD_REGISTERED.warmup, lone = SPREAD_REGISTERED.lone } = {}) {
    whole("runLaunch", "rounds", rounds, 1); whole("runLaunch", "reps", reps, 1); whole("runLaunch", "warmup", warmup, 0); whole("runLaunch", "lone", lone, 1);
    const L = h.ladder;
    if (!Array.isArray(L) || L.length < 2 || L[0] !== 1 || L.some((N, i) => i > 0 && !(N > L[i - 1]))) throw new Error("runLaunch: the ladder must start at 1 and rise, at least two rungs");
    const counted = {}; for (const N of L) counted[N] = await h.count(N, 0);
    const pooled = Object.fromEntries(L.map((N) => [N, []])), alone = Object.fromEntries(L.map((N) => [N, []])), perRound = Object.fromEntries(L.map((N) => [N, []]));
    for (let r = 0; r < rounds; r++) for (const N of L) {
        const ms = await pipeBlock(h, N, { reps, warmup }); pooled[N].push(...ms); perRound[N].push(manyStats(ms).median);
        alone[N].push(...(await loneSteps(h, N, lone)));
    }
    const pipe = Object.fromEntries(L.map((N) => [N, manyStats(pooled[N])])), al = Object.fromEntries(L.map((N) => [N, manyStats(alone[N])])), top = L[L.length - 1];
    return { ladder: [...L], rounds, reps, warmup, lone, counted, pipe, alone: al, perRound, cost: { pipe: pipe[top].median - pipe[1].median, lone: al[top].median - al[1].median } };
}

/** The spread of launches [{ page, cost }]: the costs in launch order, their span (max - min), their median, and the mean per page. Pure. */
export function spreadOf(launches) {
    if (!Array.isArray(launches) || !launches.length) throw new Error("spreadOf: no launches");
    const c = launches.map((x) => x.cost.pipe), per = {};
    for (const x of launches) (per[x.page] = per[x.page] || []).push(x.cost.pipe);
    return { pipe: c, lone: launches.map((x) => x.cost.lone), span: Math.max(...c) - Math.min(...c), median: mid(c), meanOf: Object.fromEntries(Object.entries(per).map(([k, v]) => [k, mean(v)])) };
}

// ---- the forecasts of register 36 ---------------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));

/** The rows of register 36: S1 on any device, S2 to S5 on hardware (r.software false). S6 is the gate's. r = { software, launches: [{ page, ...runLaunch }] }. */
export function forecastRows(r) {
    const th = SPREAD_THRESHOLDS, soft = r.software !== false, rows = [], Ls = r.launches || [], want = SPREAD_REGISTERED.launches;
    const ran = Ls.length === want.length && Ls.every((x, i) => x.page === want[i] && JSON.stringify(x.ladder) === JSON.stringify(SPREAD_REGISTERED.pages[x.page]));
    rows.push({ id: "S1", text: `all ${want.length} launches (${want.join(", ")}) ran, each with every N at ${SPREAD_CLAIM.calls} call and ${SPREAD_CLAIM.cbs} buffers`, held: ran && Ls.every((x) => x.ladder.every((N) => x.counted[N] && x.counted[N].calls === SPREAD_CLAIM.calls && x.counted[N].cbs === SPREAD_CLAIM.cbs)),
        detail: Ls.map((x) => `${x.page}: ` + x.ladder.map((N) => `${N} ${x.counted[N] ? x.counted[N].calls + "/" + x.counted[N].cbs : "-"}`).join(" ")).join("; ") || "no launch" });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    const sp = Ls.length ? spreadOf(Ls) : null;
    hw("S2", `the pipelined cost spans more than ${th.span} ms across the launches`, () => ({ held: !!sp && sp.span > th.span, detail: sp ? `${sp.pipe.map(f).join(", ")} ms: span ${f(sp.span)}` : "no launch" }));
    hw("S3", `the mean of L's costs exceeds P's by at least ${th.pageGap} ms`, () => ({ held: !!sp && sp.meanOf.L - sp.meanOf.P >= th.pageGap, detail: sp ? `L ${f(sp.meanOf.L)}, P ${f(sp.meanOf.P)} ms` : "no launch" }));
    hw("S4", `the median of the costs lies between ${th.lo} and ${th.hi} ms`, () => ({ held: !!sp && sp.median >= th.lo && sp.median <= th.hi, detail: sp ? f(sp.median) + " ms" : "no launch" }));
    hw("S5", `every launch's lone cost is at most ${th.lone} ms`, () => ({ held: !!sp && sp.lone.every((x) => x <= th.lone), detail: sp ? sp.lone.map(f).join(", ") + " ms" : "no launch" }));
    return rows;
}

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [], R = r.launches[0];
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}; ${r.launches.length} launches (${r.launches.map((x) => x.page).join(", ")}), each a fresh page: ${R.rounds} rounds of every N ascending, ${R.warmup} warm-up and ${R.reps} pipelined steps, then ${R.lone} lone`);
    r.launches.forEach((x, i) => {
        L.push(`  ----  launch ${i + 1} (${x.page}, N ${x.ladder.join(", ")}): pipelined medians ` + x.ladder.map((N) => `${N} ${f(x.pipe[N].median)}`).join(", ") + `; lone ` + x.ladder.map((N) => `${N} ${f(x.alone[N].median)}`).join(", ") +
            `; round medians at ${x.ladder.at(-1)} ${x.perRound[x.ladder.at(-1)].map(f).join(", ")}; THE COST ${f(x.cost.pipe)} pipelined, ${f(x.cost.lone)} lone`);
    });
    const sp = spreadOf(r.launches);
    L.push(`  ----  the spread: pipelined costs ${sp.pipe.map(f).join(", ")} ms (span ${f(sp.span)}, median ${f(sp.median)}); mean per page ` + Object.entries(sp.meanOf).map(([k, v]) => `${k} ${f(v)}`).join(", ") + `; lone costs ${sp.lone.map(f).join(", ")}`);
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
