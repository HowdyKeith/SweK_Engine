// WebGLEngine/tools/flyDayStage3Agg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayForage-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 10.
//
//   node tools/flyDayStage3Agg.mjs <key json> [<card json>]
//
// THE ONE READER OF STAGE 3 (section 10.3), committed before the registered runs. The key file is tools/flyDayForageRun.mjs's; the card file is tools/ship/flyDay.mjs --stage 3's.
// The integrity checks come first: a failed check, or S1 missed, means nothing else is weighed. Then LEARN and RELEARN (the recovery round's fly in the world), C1 (the page against the key file's card
// block), the registered predictions UNDO, P0, W, N, F0 and H, the reported rows, and the verdict. D is the approach rate on good visits less that on bad ones, each pooled over the 200 lives; an arm's D is
// its draws' mean. Every bound is flyDayForage.DAY_FORAGE.bounds.
"use strict";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import * as S from "../brain/flyDayForage.mjs";
import { jobsOf } from "./flyDayForageRun.mjs";

export const STAGE3 = Object.freeze({ ...S.DAY_FORAGE.bounds, visits: S.DAY_FORAGE.visits, windows: S.DAY_FORAGE.windows, wins: Object.freeze(["E1", "PRE", "E2", "POST"]) });
export const VISIT_FIELDS = Object.freeze(["t", "flower", "bad", "tick", "drive", "go", "us"]);
const fin = (x) => typeof x === "number" && Number.isFinite(x), mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const bitsOk = (s) => typeof s === "string" && s.length === STAGE3.visits && /^[01]+$/.test(s), hexOk = (s) => typeof s === "string" && /^[0-9a-f]{16}$/.test(s);
const flowersOk = (s) => typeof s === "string" && s.length === STAGE3.visits && /^[01]+$/.test(s);
const alternates = (alt, env) => alt[0] === env[0] && [...alt].every((c, t) => t === 0 || c !== alt[t - 1]);
const visitOk = (v, t) => !!v && v.t === t && (v.flower === 0 || v.flower === 1) && typeof v.bad === "boolean" && Number.isInteger(v.tick) && v.tick > 0 && fin(v.drive) && v.go === v.drive > 0 && (v.us === 0 || v.us === 1 || v.us === -1)
    && v.us === (v.go ? (v.bad ? -1 : 1) : 0);
const dayOk = (d) => !!d && !d.early && Array.isArray(d.visits) && d.visits.length === STAGE3.visits && d.visits.every(visitOk) && fin(d.ret) && Number.isInteger(d.ticks) && d.ticks > 0;
const cardLives = () => S.DAY_FORAGE.card.lives.map((k) => S.DAY_FORAGE.lives[k]);

/** The key file's problems (none: []). */
export function integrity(key) {
    const bad = [], D = S.DAY_FORAGE, push = (m) => { if (bad.length < 12) bad.push(m); };
    if (!key || key.round !== "fly-day-stage3" || key.section !== D.section || key.path !== "key") return ["not stage 3's key-path file (round fly-day-stage3, section 10, path key)"];
    if (key.tryout !== false) bad.push("a TRYOUT file: not the registered experiment");
    if (JSON.stringify(key.lives) !== JSON.stringify(D.lives)) bad.push("the lives are not the registered 200 (530000001 + 7919 k)");
    if (JSON.stringify(key.flies) !== JSON.stringify(S.FLIES)) bad.push("the flies are not the registered 50");
    for (const k of ["recover", "mushroom", "circuit"]) if (!key.files || !key.files[k] || key.files[k].file !== D.files[k] || key.files[k].sha256 !== D.sha256[k]) bad.push(`${D.files[k]} is not the committed file`);
    if (!key.recovery || D.draws.some((s) => !fin(key.recovery[`RECOV-${s}`]) || key.recovery[`RECOV-${s}`] < 0)) bad.push("RECOV's recovery rates are not all there");
    const days = Array.isArray(key.days) ? key.days : [];
    if (days.length !== D.lives.length) bad.push(`${days.length} days of flowers (registered: ${D.lives.length})`);
    else days.forEach((d, i) => {
        if (!d || d.seed !== D.lives[i] || (d.bad !== 0 && d.bad !== 1) || !flowersOk(d.alt) || !flowersOk(d.coin) || !flowersOk(d.env)) { push(`life ${i}'s flowers are not whole`); return; }
        if (!alternates(d.alt, d.env)) push(`life ${d.seed}: the world's order is not the registered alternation from odorEnv's first flower`);
    });
    const jobs = jobsOf(S.FLIES, D.lives), res = Array.isArray(key.results) ? key.results : [];
    if (res.length !== jobs.length) bad.push(`${res.length} results (registered: ${jobs.length})`);
    else jobs.forEach((j, i) => {
        const r = res[i];
        if (!r || r.fly !== j.fly || r.seed !== j.seed) { push(`result ${i} is not ${j.fly} at life ${j.seed}`); return; }
        if (r.same !== true) push(`${j.fly} at life ${j.seed}: its flowers are not its life's`);
        if (!r.alt || !bitsOk(r.alt.g) || !fin(r.alt.ret) || !Number.isInteger(r.alt.ticks) || r.alt.ticks <= 0) push(`${j.fly} at life ${j.seed}: the world's day is not whole`);
        for (const k of ["coin", "env"]) if (!r[k] || !bitsOk(r[k].g) || !fin(r[k].ret) || !hexOk(r[k].h)) push(`${j.fly} at life ${j.seed}: the ${k} day is not whole`);
    });
    const c = key.card;
    if (!c || c.fly !== D.card.fly || JSON.stringify(c.lives) !== JSON.stringify(cardLives()) || !Array.isArray(c.days) || c.days.length !== c.lives.length || c.days.some((d, i) => !dayOk(d) || d.seed !== c.lives[i])) bad.push(`the card block is not ${D.card.fly}'s two whole card days`);
    return bad;
}
/** The card file's problems (none: []). */
export function cardIntegrity(card) {
    const bad = [], D = S.DAY_FORAGE;
    if (!card || card.round !== "fly-day-stage3-card" || card.section !== D.section) return ["not stage 3's card file (round fly-day-stage3-card, section 10)"];
    if (card.tryout !== false) bad.push("a TRYOUT card file: not the registered run");
    if (card.fly !== D.card.fly) bad.push(`not the registered card fly (${D.card.fly})`);
    const lives = Array.isArray(card.lives) ? card.lives : [];
    if (JSON.stringify(lives.map((x) => x && x.seed)) !== JSON.stringify(cardLives())) bad.push(`the card's lives are not ${cardLives().join(" and ")}`);
    for (const x of lives) if (x && !dayOk(x)) bad.push(`card life ${x.seed} is not a whole day`);
    if (Array.isArray(card.pageErrors) && card.pageErrors.length) bad.push(`the page reported errors: ${card.pageErrors.join(" | ").slice(0, 200)}`);
    return bad;
}

/** S1 as registered (10.3): the coin order against odorEnv, every fly at every life: the flowers, the decisions, the drives (their hash) and the return, bit-equal. */
export function s1Of(key) {
    const miss = [];
    for (const d of key.days) if (d.coin !== d.env) miss.push(`life ${d.seed}: the flowers`);
    for (const r of key.results) if (r.coin.g !== r.env.g || r.coin.h !== r.env.h || !Object.is(r.coin.ret, r.env.ret)) miss.push(`${r.fly} at ${r.seed}`);
    return { held: miss.length === 0, miss };
}
/** One fly's D in each window, in one order ("alt", the world, or "coin", the abstract life), pooled over the lives; and its mean return. */
export function flyWindows(key, fly, order) {
    const byLife = new Map(key.days.map((d) => [d.seed, d])), R = key.results.filter((r) => r.fly === fly), c = Object.fromEntries(STAGE3.wins.map((w) => [w, [0, 0, 0, 0]]));
    for (const r of R) { const d = byLife.get(r.seed); for (const w of STAGE3.wins) c[w] = S.addCounts(c[w], S.countsOf(d[order], r[order].g, d.bad, STAGE3.windows[w])); }
    return { fly, ...Object.fromEntries(STAGE3.wins.map((w) => [w, S.dOfCounts(c[w])])), counts: c, ret: mean(R.map((r) => r[order].ret)), n: R.length };
}
/** An arm's D in each window (its draws' mean) and its mean return, in one order, with each draw's. */
export function armWindows(key, arm, order) {
    const per = key.flies.filter((f) => S.armOf(f) === arm).map((f) => flyWindows(key, f, order));
    return { arm, ...Object.fromEntries(STAGE3.wins.map((w) => [w, mean(per.map((p) => p[w]))])), ret: mean(per.map((p) => p.ret)), per };
}
/** C1: the page's card days against the key file's card block, every registered field of every visit and the return, bit for bit. */
export function cardRows(key, card) {
    const miss = [], extra = [];
    card.lives.forEach((x, i) => {
        const k = key.card.days[i];
        x.visits.forEach((v, t) => { for (const f of VISIT_FIELDS) if (!Object.is(v[f], k.visits[t][f])) miss.push(`life ${x.seed} visit ${t + 1}: ${f}`); });
        if (!Object.is(x.ret, k.ret)) miss.push(`life ${x.seed}: the return`);
        if (x.ticks !== k.ticks) extra.push(`life ${x.seed}: the day's ticks ${x.ticks} against ${k.ticks}`);
    });
    return { held: miss.length === 0, miss, extra };
}
/** The verdict (10.3). */
export function verdictOf({ s1, learn, relearn, c1 }) {
    if (!s1) return "NOT WEIGHED (S1 missed)";
    if (!learn || !relearn || (c1 && !c1.held)) return "NOT SUPPORTED";
    if (!c1) return "INCOMPLETE (no card run: C1 not read)";
    return "SUPPORTED";
}
const f3 = (x) => (fin(x) ? x.toFixed(3) : String(x)), f4 = (x) => (fin(x) ? x.toFixed(4) : String(x));
const came = (x) => (x ? "CAME" : "DID NOT COME");
/** All the rows as lines, and the parts. */
export function rows(key, card) {
    const lines = [], bad = integrity(key), cbad = card ? cardIntegrity(card) : [], b = STAGE3;
    if (bad.length) { lines.push("THE KEY FILE'S CHECKS FAILED, AND NOTHING IS WEIGHED:"); for (const x of bad) lines.push("  " + x); return { lines, verdict: "NOT WEIGHED (the checks failed)", checks: bad }; }
    if (cbad.length) { lines.push("THE CARD FILE'S CHECKS FAILED: C1 is not weighed:"); for (const x of cbad) lines.push("  " + x); }
    const s1 = s1Of(key);
    lines.push(`S1: ${s1.held ? "HELD" : "MISSED"} -- the coin order against odorEnv's own life: flowers, decisions, drives and return bit-equal for every fly at every life (${key.results.length})${s1.held ? "" : `; first misses: ${s1.miss.slice(0, 5).join(", ")}`}`);
    if (!s1.held) { lines.push("VERDICT: NOT WEIGHED (S1 missed)"); return { lines, verdict: "NOT WEIGHED (S1 missed)", checks: [], s1 }; }
    const A = {}; for (const arm of S.ARMS) A[arm] = { alt: armWindows(key, arm, "alt"), coin: armWindows(key, arm, "coin") };
    const R = A.RECOV.alt, learn = R.PRE >= b.learn, relearn = R.POST >= b.relearn;
    lines.push(`LEARN: ${learn ? "HOLDS" : "MISSES"} -- RECOV in the world, D in visits 6-15: ${f3(R.PRE)} (bound ${b.learn}); the coin order's ${f3(A.RECOV.coin.PRE)}`);
    lines.push(`RELEARN: ${relearn ? "HOLDS" : "MISSES"} -- RECOV in the world, D in visits 21-30: ${f3(R.POST)} (bound ${b.relearn}); the coin order's ${f3(A.RECOV.coin.POST)}`);
    let c1 = null;
    if (card && !cbad.length) {
        c1 = cardRows(key, card);
        lines.push(`C1: ${c1.held ? "HOLDS" : "MISSES"} -- the page's ${card.lives.length} card days (${S.DAY_FORAGE.card.fly}) against the key path: every visit's ${VISIT_FIELDS.join(", ")} and the return, bit for bit${c1.held ? "" : `; first misses: ${c1.miss.slice(0, 5).join(", ")}`}; adapter ${card.adapter || "?"}`);
        lines.push(`  (reported) the days' ticks: ${c1.extra.length ? c1.extra.join("; ") : "equal"}`);
        for (const x of card.lives) lines.push(`  card life ${x.seed}: return ${f4(x.ret)}, ${x.ticks} ticks; flowers ${x.visits.map((v) => v.flower).join("")}, bad ${x.visits.map((v) => (v.bad ? "x" : ".")).join("")}, landed ${x.visits.map((v) => (v.go ? "1" : "0")).join("")}`);
    } else lines.push(`C1: NOT READ -- ${card ? "the card file failed its checks" : "no card file"}`);
    const undo = R.POST - A.RECOVOFF.alt.POST, P = A.PLASTIC.alt, F = A.FROZEN.alt, H = A.HAND.alt, HB = A.HAND_B.alt;
    lines.push(`UNDO (predicted >= ${b.undo}): ${came(undo >= b.undo)} -- RECOV's D in visits 21-30 less RECOV with b off's: ${f3(R.POST)} - ${f3(A.RECOVOFF.alt.POST)} = ${f3(undo)}`);
    lines.push(`P0 (predicted visits 6-15 >= ${b.p0Pre} and 21-30 < ${b.p0Post}): ${came(P.PRE >= b.p0Pre && P.POST < b.p0Post)} -- PLASTIC in the world: ${f3(P.PRE)} and ${f3(P.POST)}`);
    lines.push(`W (predicted world >= coin - ${b.w}): ${came(A.RECOV.alt.ret >= A.RECOV.coin.ret - b.w)} -- RECOV's mean return: world ${f4(A.RECOV.alt.ret)}, coin order ${f4(A.RECOV.coin.ret)}, difference ${f4(A.RECOV.alt.ret - A.RECOV.coin.ret)}`);
    const nDraws = R.per.filter((p) => p.POST >= b.nPost);
    lines.push(`N (predicted ${b.nCount}): ${came(nDraws.length === b.nCount)} -- ${nDraws.length} of ${R.per.length} RECOV draws have D in visits 21-30 >= ${b.nPost}`);
    lines.push(`F0 (predicted both within +-${b.f0}): ${came(Math.abs(F.PRE) <= b.f0 && Math.abs(F.POST) <= b.f0)} -- FROZEN in the world: ${f3(F.PRE)} and ${f3(F.POST)}`);
    lines.push(`H (predicted HAND >= ${b.hPre} and < ${b.hPost}; HAND_B 21-30 >= ${b.hbPost}): ${came(H.PRE >= b.hPre && H.POST < b.hPost && HB.POST >= b.hbPost)} -- HAND ${f3(H.PRE)} and ${f3(H.POST)}; HAND_B 21-30 ${f3(HB.POST)}`);
    lines.push("Reported: each arm's D in visits 1-5, 6-15, 16-20, 21-30 and its mean return, world (alt) / coin order:");
    for (const arm of S.ARMS) { const x = A[arm]; lines.push(`  ${arm.padEnd(9)} ${STAGE3.wins.map((w) => `${f3(x.alt[w])} / ${f3(x.coin[w])}`).join("   ")}   return ${f4(x.alt.ret)} / ${f4(x.coin.ret)}`); }
    lines.push("  RECOV's draws, D in visits 21-30 (world) beside its recovery rate b: " + R.per.map((p) => `${p.fly.slice(6)}: ${f3(p.POST)} (b ${f3(key.recovery[p.fly])})`).join(", "));
    const ticks = key.results.map((r) => r.alt.ticks).sort((x, y) => x - y);
    lines.push(`  the world's days: median ${ticks[Math.floor((ticks.length - 1) / 2)]} ticks (${(ticks[Math.floor((ticks.length - 1) / 2)] * S.DAY_FORAGE.tickMs / 1000).toFixed(1)} s), least ${ticks[0]}, most ${ticks[ticks.length - 1]}`);
    const verdict = card && cbad.length && learn && relearn ? "INCOMPLETE (the card file failed its checks: C1 not read)" : verdictOf({ s1: s1.held, learn, relearn, c1 });
    lines.push(`VERDICT: ${verdict}`);
    return { lines, verdict, checks: cbad, s1, A, learn, relearn, c1, undo, nDraws: nDraws.length };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const [kf, cf] = process.argv.slice(2);
    if (!kf) { console.error("usage: node tools/flyDayStage3Agg.mjs <key json> [<card json>]"); process.exit(2); }
    const key = JSON.parse(fs.readFileSync(kf, "utf8")), card = cf ? JSON.parse(fs.readFileSync(cf, "utf8")) : null;
    for (const l of rows(key, card).lines) console.log(l);
}
