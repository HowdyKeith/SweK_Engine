// WebGLEngine/tools/flyDayStage15bAgg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayFollow-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 28
// (committed at eb894d193, before this file existed).
//
//   node tools/flyDayStage15bAgg.mjs <node json> <page json>
//
// THE ONE READER OF STAGE 15b (28.3): tools/flyDayFollowRun.mjs's node file and tools/ship/flyDay.mjs --stage 15b's page file, read once, against the four committed records they are held to (15a's node
// record, 11b's, stage 8's and stage 3's key, read from their own places by 28.2's sha256s).
//   * FILES (integrity): both files are the registered runs, not try-outs, in order, and hold what they say -- node's 100 days and 140 walks with their clocks, the page's 50 walks and 10 days, days 0
//     and 1 of the day's own fly with every sample (their bytes give the walk's sha256), every shown walk timed sample by sample, every day whole by stage 8's own check. The four held records are the
//     committed ones by sha256, and the copy and the three forage files are the committed ones too.
//   * SAME-15a: every walk in both files is 15a's committed walk for its day and arm -- the same samples, the same source reached, the same sniffs and the same count through (flyDayFollow.sameAs15a),
//     on 140 of node's and 50 of the page's.
//   * WALKS: the page's 50 walks are node's, bit for bit, by the sha256 over every sample (flyDayFollow.sameWalk).
//   * DAY: on each of days 0 to 9: the seven-act clock is stage 8's with 11b's walk and this walk in it; the walk upwind is 11b's committed walk k; the follow walk is node's; forage by C1, the threat by
//     stage 6's SAME and the chase by C1' (stage 8's sameDayRow); the six orient fields, `out` too, and every tick's phi within 1e-9 (16.8).
//   * MEMORY: on each of those days, the forage act's record is stage 8's -- the act that follows it changed nothing -- the walk reports that it left every connection as the forage act did, and its
//     sniffs are 15a's, so the memory it used is the memory 15a used.
//   * D3-FOLLOW: over every sample of the ten shown walks, its drawing with its share of the walk's computing: median <= 6.67 ms, p95 <= 13.3 ms.
//   * THE CLAIM, IN-DAY-15b: flyDayFollow.claimOf; THE BRIER SCORE: flyDayFollow.brierOf (7 terms; FILES alone if FILES missed).
//   * REPORTED (28.3, not rows): which source each day's walk reached and after how long; the sniffs a walk and the share through, by arm; each act's share of a day, and the day's length with neither
//     walk, with one and with both; how often the day's own fly reached the food's source over the 100 days, against 27.8's 0.855; the files' sizes; the browser; and the modules changed since the runs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as Y from "../brain/flyDayFollow.mjs";
import * as D from "../brain/flyDayLearnedPlume.mjs";
import * as F from "../brain/flyDayForage.mjs";
import * as Pl from "../brain/flyDayPlume.mjs";
import { COPY } from "../brain/flyPlumeCopy.mjs";
import { SIX, orientDiffs, pageIntegrity, sameDayRow } from "./flyDayStage8Agg.mjs";
import { medianOf, nearestRank } from "./flyDayStage1Agg.mjs";
import { modulesChanged } from "./flyDayStage11bAgg.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const C = Y.DAY_FOLLOW, B = C.bounds, J = (x) => JSON.stringify(x), int = Number.isInteger, fin = (x) => typeof x === "number" && Number.isFinite(x), hex64 = (h) => /^[0-9a-f]{64}$/.test(String(h));
export const sha256 = (b) => createHash("sha256").update(b).digest("hex");
const HOLD = (b) => (b ? "HOLDS" : "MISSES"), c0 = (n) => n.toLocaleString("en-US"), ms2 = (x) => (fin(x) ? x.toFixed(2) : "-"), e2 = (x) => (x === 0 ? "0" : fin(x) ? x.toExponential(2) : String(x));
const some = (list, n = 6) => list.slice(0, n).join("; ") + (list.length > n ? `; and ${list.length - n} more` : "");
const maxOf = (a) => { let m = null; for (const x of a) if (m === null || x > m) m = x; return m; };
const pc = (a, b) => (b > 0 ? `${(100 * a / b).toFixed(1)}%` : "-");
/** What the registered files must be (28.2); the gate reads made-up ones of its own size. */
export const WANT = Object.freeze({ copy: COPY, held: C.held, nodeWalks: Y.runWalks(false), pageWalks: Y.pageWalks(false), days: C.days, nodeDays: C.nodeDays });

// ---- FILES ---------------------------------------------------------------------------------------------------------------------------------------
const sameCopy = (c, want) => !!c && ["gzip", "unpacked"].every((k) => !!c[k] && c[k].bytes === want[k].bytes && c[k].sha256 === want[k].sha256);
/** A walk's record is one (its own numbers agree) and is the walk asked for: the reasons it is not. */
export function walkWhy(w, ask) {
    const why = [];
    if (!w) return [`walk ${ask.arm} of day ${ask.k} is missing`];
    const who = `day ${ask.k}'s ${ask.arm} walk`;
    for (const [f, v] of [["k", ask.k], ["arm", ask.arm], ["j", ask.j], ["seed", ask.seed], ["sniffSeed", ask.sniffSeed]]) if (w[f] !== v) why.push(`${who}: ${f} ${J(w[f])}, not ${J(v)}`);
    if (!(int(w.n) && w.n >= 1 && w.n <= D.LEARNED_PLUME.samples)) why.push(`${who}: ${J(w.n)} samples`);
    if (![-1, 0, 1].includes(w.who)) why.push(`${who}: who ${J(w.who)}`);
    if (w.found !== (w.who >= 0)) why.push(`${who}: found ${J(w.found)} with who ${J(w.who)}`);
    if (![0, 1].includes(w.good)) why.push(`${who}: good ${J(w.good)}`);
    if (!(int(w.sniffs) && w.sniffs >= 0 && w.sniffs <= w.n)) why.push(`${who}: ${J(w.sniffs)} sniffs in ${J(w.n)} samples`);
    if (!(int(w.through) && w.through >= 0 && w.through <= w.sniffs)) why.push(`${who}: ${J(w.through)} through of ${J(w.sniffs)}`);
    if (!hex64(w.sha256)) why.push(`${who}: sha256 ${J(w.sha256)}`);
    return why;
}
const headWhy = (f, what, want) => {
    const why = [];
    if (!f || typeof f !== "object") return [`${what} is not a record`];
    if (f.tryout !== false) why.push(`${what} is a TRYOUT file: not the registered run`);
    if (f.round !== C.round || f.stage !== C.stage || f.section !== C.registration.section) why.push(`${what} says round ${J(f.round)}, stage ${J(f.stage)}, section ${J(f.section)}`);
    if (f.registration && f.registration.registeredAt !== C.registration.registeredAt) why.push(`${what} was run from a registration at ${J(f.registration.registeredAt)}`);
    if (!sameCopy(f.copy, want.copy)) why.push(`${what}'s plume copy is not the committed one`);
    for (const [k, rel] of Object.entries(F.DAY_FORAGE.files)) if (!f.forage || !f.forage[k] || f.forage[k].sha256 !== F.DAY_FORAGE.sha256[k]) why.push(`${what}'s forage file ${rel} is not the committed one`);
    return why;
};
/** Node's file holds what 28.2 asked of it. */
export function nodeWhy(node, want = WANT, { upDays = null } = {}) {
    const why = headWhy(node, "node's file", want);
    if (why.length && !node) return why;
    if (node.path !== "node") why.push(`node's file says path ${J(node.path)}`);
    const jobs = Array.isArray(node.jobs) ? node.jobs : [];
    if (jobs.length !== want.nodeDays) why.push(`node's file holds ${jobs.length} days, not ${want.nodeDays}`);
    jobs.forEach((d, i) => { if (d.k !== i) why.push(`node's day ${i} says k ${J(d.k)}`); });
    const got = new Map();
    for (const d of jobs) for (const w of d.walks || []) got.set(`${w.k}:${w.arm}`, w);
    if (got.size !== want.nodeWalks.length) why.push(`node's file holds ${got.size} walks, not ${want.nodeWalks.length}`);
    for (const ask of want.nodeWalks) why.push(...walkWhy(got.get(`${ask.k}:${ask.arm}`), ask));
    for (const d of jobs) {
        // 28.7's amendment: the seven-act clock where 11b's committed record holds that day's walk upwind, the six-act day without it elsewhere
        const seven = !upDays || upDays.has(d.k);
        if (!Y.clockOkActs(d.clock, seven ? Y.ACTS7 : Y.ACTS6)) why.push(`node's day ${d.k} has no ${seven ? "seven" : "six"}-act clock`);
        const hasUp = (d.walkUp ?? null) !== null;
        if (hasUp !== seven) why.push(`node's day ${d.k} says the walk upwind took ${J(d.walkUp ?? null)} ticks, and 11b's committed record ${seven ? "holds" : "has no"} that day's walk`);
    }
    return why;
}
/** The page's file holds what 28.2 asked of it. `dayCheck` is stage 8's own wholeness check, which the gate replaces. */
export function pageWhy(page, want = WANT, { dayCheck = pageIntegrity } = {}) {
    const why = headWhy(page, "the page's file", want);
    if (why.length && !page) return why;
    if (page.path !== "page") why.push(`the page's file says path ${J(page.path)}`);
    const walks = Array.isArray(page.walks) ? page.walks : [];
    if (walks.length !== want.pageWalks.length) why.push(`the page's file holds ${walks.length} walks, not ${want.pageWalks.length}`);
    want.pageWalks.forEach((ask, i) => {
        const w = walks[i];
        why.push(...walkWhy(w, ask));
        if (!w) return;
        if (ask.show) {
            if (!(int(w.shown) && w.shown === w.n && w.early === false)) why.push(`day ${ask.k}'s ${ask.arm} walk was shown ${J(w.shown)} of ${J(w.n)} samples`);
            if (!(Array.isArray(w.draw) && w.draw.length === w.n && w.draw.every((d) => fin(d) && d >= 0))) why.push(`day ${ask.k}'s ${ask.arm} walk has no time for every sample it drew`);
        } else if (w.draw !== undefined) why.push(`day ${ask.k}'s ${ask.arm} walk was shown, and 28.2 asks it computed only`);
        if (ask.every) {
            if (typeof w.every !== "string" || !w.every.length) why.push(`day ${ask.k}'s walk does not carry every sample`);
            else if (sha256(Buffer.from(w.every, "base64")) !== w.sha256) why.push(`day ${ask.k}'s walk's bytes do not give its own sha256`);
        } else if (w.every !== undefined) why.push(`day ${ask.k}'s ${ask.arm} walk carries every sample, and 28.2 asks it of days ${want.days.filter((k) => C.kept.includes(k)).join(" and ")} only`);
    });
    const days = Array.isArray(page.days) ? page.days : [];
    if (days.length !== want.days.length) why.push(`the page's file holds ${days.length} days, not ${want.days.length}`);
    days.forEach((d, i) => {
        if (d.k !== want.days[i]) why.push(`the page's day ${i} says k ${J(d.k)}`);
        const bad = dayCheck(d);
        if (bad.length) why.push(`the page's day ${d.k}: ${some(bad)}`);
        if (!d.follow) why.push(`the page's day ${d.k} has no follow act`);
        if (!d.walk) why.push(`the page's day ${d.k} has no walk upwind`);
    });
    return why;
}
/** The four committed records are the committed ones (28.2's sha256s). */
export function heldWhy(sha) {
    return Object.entries(C.held).filter(([k, h]) => sha[k] !== h.sha256).map(([, h]) => `${h.file} is not the record committed at ${h.commit}`);
}
export function filesRow({ node, page, sha }, want = WANT, opts = {}) {
    const why = [...nodeWhy(node, want, opts), ...pageWhy(page, want, opts), ...heldWhy(sha)];
    return { held: why.length === 0, why };
}

// ---- the rows -------------------------------------------------------------------------------------------------------------------------------------
/** 15a's committed walks, by day and arm: its LEARNED-at-END walk 5k and the other arms' same. */
export function walksOf15a(node15a) {
    const by = new Map();
    for (const job of node15a.jobs || []) if (job.kind === "arm") { const w = (job.walks && job.walks.END || [])[0]; if (w) by.set(`${job.k}:${job.arm}`, w); }
    return by;
}
/** SAME-15a: every walk in both files against 15a's committed record. */
export function sameRow(node, page, node15a) {
    const by = walksOf15a(node15a), why = [];
    let n = 0, of = 0;
    const one = (w, where) => {
        of++;
        const b = by.get(`${w.k}:${w.arm}`);
        if (!b) { why.push(`15a's record has no ${w.arm} walk for day ${w.k}`); return; }
        if (Y.sameAs15a(w, b)) { n++; return; }
        why.push(`${where} day ${w.k}'s ${w.arm} walk: ${Y.SAME_FIELDS.filter((f) => w[f] !== b[f]).map((f) => `${f} ${J(w[f])} against 15a's ${J(b[f])}`).join(", ") || "another walk altogether"}`);
    };
    for (const d of node.jobs || []) for (const w of d.walks || []) one(w, "node's");
    for (const w of page.walks || []) one(w, "the page's");
    return { n, of, why };
}
/** WALKS: the page's walks are node's, bit for bit. */
export function walksRow(node, page) {
    const by = new Map();
    for (const d of node.jobs || []) for (const w of d.walks || []) by.set(`${w.k}:${w.arm}`, w);
    const why = [];
    let n = 0, of = 0;
    for (const w of page.walks || []) {
        of++;
        const b = by.get(`${w.k}:${w.arm}`);
        if (!b) { why.push(`node's file has no ${w.arm} walk for day ${w.k}`); continue; }
        if (Y.sameWalk(w, b)) n++; else why.push(`day ${w.k}'s ${w.arm} walk is not node's (sha256 ${String(w.sha256).slice(0, 8)} against ${String(b.sha256).slice(0, 8)})`);
    }
    return { n, of, why };
}
/** DAY: each page day against stage 8's committed day, 11b's committed walk, node's follow walk and the seven-act clock. */
export function dayRow(node, page, node8, node11b, tol = B.tol) {
    const up = new Map((node11b.walks || []).filter((w) => w.cond === "FULL").map((w) => [w.k, w]));
    const mine = new Map();
    for (const d of node.jobs || []) for (const w of d.walks || []) if (w.arm === C.arm) mine.set(w.k, w);
    const days = (page.days || []).map((d) => {
        const n = (node8.days || [])[d.k], w = up.get(d.k), fw = mine.get(d.k), why = [];
        if (!n || !n.full || !w || !fw) return { k: d.k, held: false, why: ["no such day in stage 8's record, or no such walk in 11b's or node's"] };
        if (!Y.clockOkActs(d.clock)) why.push("the clock is not seven acts, whole from tick 0");
        if (J(d.clock) !== J(Y.clockWithFollow(Pl.clockWithWalk(n.clock, w.ticks), Y.walkTicks(fw)))) why.push(`the clock is not stage 8's with the walk's ${w.ticks} ticks and this act's ${Y.walkTicks(fw)} in it`);
        if (!Pl.sameWalk(w, d.walk)) why.push(`the walk upwind is not 11b's walk ${d.k}`);
        if (!Y.sameWalk({ ...d.follow }, fw)) why.push(`the follow walk is not node's day ${d.k}`);
        const s = sameDayRow(node8, { days: [{ ...d, clock: n.clock }] }).days[0], o = orientDiffs(d, n);
        if (!s.forage) why.push("forage (C1)");
        if (!s.threat) why.push(`the threat (${s.threatMiss.join(", ")})`);
        if (!s.chase) why.push("the chase (C1')");
        for (const f of SIX) if (!(o.fields[f] <= tol)) why.push(`the orient life's ${f} (by ${e2(o.fields[f])})`);
        if (o.phi.ticks !== 1500 || !(o.phi.largest <= tol)) why.push(`phi (by ${e2(o.phi.largest)} over ${o.phi.ticks} ticks)`);
        return { k: d.k, held: why.length === 0, why, forage: !!s.forage, orient: o.fields, phi: o.phi.largest };
    });
    return { n: days.filter((x) => x.held).length, of: days.length, days };
}
/** MEMORY: the forage act's record is the day without this act, the walk left every connection as it found it, and its sniffs are 15a's. */
export function memoryRow(page, node8, node15a) {
    const by = walksOf15a(node15a);
    const days = (page.days || []).map((d) => {
        const n = (node8.days || [])[d.k], b = by.get(`${d.k}:${C.arm}`), why = [];
        if (!n || !b || !d.follow) return { k: d.k, held: false, why: ["no such day in stage 8's record or in 15a's, or no follow act"] };
        const s = sameDayRow(node8, { days: [{ ...d, clock: n.clock }] }).days[0];
        if (!s.forage) why.push("the forage act's record is not the day's without this act (C1)");
        if (d.follow.memoryKept !== true) why.push(`the walk did not leave every connection as the forage act did (memoryKept ${J(d.follow.memoryKept)})`);
        for (const f of ["sniffs", "through"]) if (d.follow[f] !== b[f]) why.push(`${f} ${J(d.follow[f])} against 15a's ${J(b[f])}`);
        return { k: d.k, held: why.length === 0, why };
    });
    return { n: days.filter((x) => x.held).length, of: days.length, days };
}
/** D3-FOLLOW: every shown sample's time (its drawing and its share of the computing). */
export function d3Row(page) {
    const a = (page.walks || []).filter((w) => w.draw).flatMap((w) => Y.drawOf(w));
    return { n: a.length, median: a.length ? medianOf(a) : null, p95: a.length ? nearestRank(a, 0.95) : null, max: maxOf(a) };
}

// ---- the read -------------------------------------------------------------------------------------------------------------------------------------
const actShare = (d) => (d.clock || []).map((s) => `${s.act} ${pc(s.ticks, d.clock.reduce((t, x) => t + x.ticks, 0))}`).join(", ");
/** The whole read: { lines, rows, claim, brier }. */
export function readStage15b({ node, page, node15a, node11b, node8, sha, bytes = {}, modulesNow = null, want = WANT, opts = {} }) {
    const lines = [], L = (s) => lines.push(s);
    L(`STAGE 15b (brain/FLY_DAY_DEMO_WIP.md section ${C.registration.section}, registered at ${C.registration.registeredAt}): the walk it learned, in the day and on the page`);
    const upDays = new Set((node11b.walks || []).filter((w) => w.cond === "FULL").map((w) => w.k));
    const files = filesRow({ node, page, sha }, want, { upDays, ...opts });
    L(`FILES ${HOLD(files.held)} (integrity): ${files.held
        ? `both registered runs, in order: node's ${c0(want.nodeDays)} days and ${c0(want.nodeWalks.length)} walks, ${c0(upDays.size)} of the days with the seven-act clock and ${c0(want.nodeDays - upDays.size)} with the six-act day 11b's committed record allows, the page's ${c0(want.pageWalks.length)} walks and ${want.days.length} days, days ${C.kept.join(" and ")} whole; the four committed records are the committed ones`
        : some(files.why)}`);
    const same = sameRow(node, page, node15a), walks = walksRow(node, page), day = dayRow(node, page, node8, node11b), mem = memoryRow(page, node8, node15a), d3 = d3Row(page);
    const rows = Y.rowsOf({ files: files.held, same: same.n, sameOf: same.of, walks: walks.n, walksOf: walks.of, days: day.n, daysOf: day.of, memory: mem.n, memoryOf: mem.of, median: d3.median, p95: d3.p95 });
    L(`SAME-15a ${HOLD(rows["SAME-15a"])}: ${same.n} of ${same.of} walks are 15a's committed walk for their day and arm, on all of ${Y.SAME_FIELDS.join(", ")}${same.why.length ? ` -- ${some(same.why)}` : ""}`);
    L(`WALKS ${HOLD(rows.WALKS)}: ${walks.n} of ${walks.of} of the page's walks are node's, bit for bit${walks.why.length ? ` -- ${some(walks.why)}` : ""}`);
    L(`DAY ${HOLD(rows.DAY)}: ${day.n} of ${day.of} days${day.days.some((x) => !x.held) ? ` -- ${some(day.days.filter((x) => !x.held).map((x) => `day ${x.k}: ${x.why.join("; ")}`))}` : ""}`);
    L(`MEMORY ${HOLD(rows.MEMORY)}: ${mem.n} of ${mem.of} days kept the forage act's record and every connection, and sniffed as 15a did${mem.days.some((x) => !x.held) ? ` -- ${some(mem.days.filter((x) => !x.held).map((x) => `day ${x.k}: ${x.why.join("; ")}`))}` : ""}`);
    L(`D3-FOLLOW ${HOLD(rows["D3-FOLLOW"])}: over ${c0(d3.n)} samples, a sample's drawing with its share of the walk's computing took ${ms2(d3.median)} ms (median) and ${ms2(d3.p95)} ms (p95), against bounds of ${B.median} and ${B.p95}`);
    const claim = Y.claimOf(rows), brier = Y.brierOf(rows, claim), name = C.registration.claim;
    L(`THE CLAIM: ${name} ${claim[name]}${claim.weighed ? ` (${C.registration.weighed.join(", ")}${C.registration.weighed.every((r) => rows[r] === true) ? " all hold" : ""})` : ""}`);
    const came = (k) => (k === name ? claim[name] === "SUPPORTED" : rows[k] === true);
    L(`BRIER over ${brier.terms} (the six rows and ${name}): ${brier.score.toFixed(4)} (${Object.keys(brier.each).map((k) => `${k} ${C.forecasts[k]} -> ${came(k) ? 1 : 0}`).join(", ")})`);
    // reported
    const mineAll = [];
    for (const d of node.jobs || []) for (const w of d.walks || []) if (w.arm === C.arm) mineAll.push(w);
    const arrived = mineAll.filter((w) => w.who >= 0), food = arrived.filter((w) => w.who === w.good).length;
    L(`(reported) over node's ${mineAll.length} days, the day's own fly reached a source on ${arrived.length} walks and the food's on ${food} of them (${arrived.length ? (food / arrived.length).toFixed(3) : "-"}; 27.8 read 0.855 over its 166)`);
    for (const a of Y.ARM_NAMES) {
        const ws = [];
        for (const d of node.jobs || []) for (const w of d.walks || []) if (w.arm === a) ws.push(w);
        if (!ws.length) continue;
        const arr = ws.filter((w) => w.who >= 0), f2 = arr.filter((w) => w.who === w.good).length, sn = ws.reduce((s, w) => s + w.sniffs, 0), th = ws.reduce((s, w) => s + w.through, 0);
        L(`(reported) ${a.padEnd(8)}: ${arr.length} of ${ws.length} walks reached a source, ${f2} at the food's; ${Math.round(sn / ws.length)} sniffs a walk, ${pc(th, sn)} through   (${D.armOf(a).label})`);
    }
    for (const d of (page.days || []).slice(0, 2)) L(`(reported) the page's day ${d.k}, act by act: ${actShare(d)}`);
    const lens = (page.days || []).map((d) => (d.clock || []).reduce((t, x) => t + x.ticks, 0)), up = (page.days || []).map((d) => (d.walk ? d.walk.ticks : 0)), fw = (page.days || []).map((d) => (d.follow ? Y.walkTicks(d.follow) : 0));
    if (lens.length) L(`(reported) a day with both walks ran ${c0(Math.round(lens.reduce((a, b) => a + b, 0) / lens.length))} ticks on the clock; without this act ${c0(Math.round((lens.reduce((a, b) => a + b, 0) - fw.reduce((a, b) => a + b, 0)) / lens.length))}; without either walk ${c0(Math.round((lens.reduce((a, b) => a + b, 0) - fw.reduce((a, b) => a + b, 0) - up.reduce((a, b) => a + b, 0)) / lens.length))}`);
    for (const d of (page.days || []).slice(0, 3)) if (d.follow) L(`(reported) the page's day ${d.k}: ${Y.walkWords({ ...d.follow, arm: C.arm, k: d.k })}`);
    L(`(reported) the files: node's ${c0(bytes.node || 0)} bytes in ${fin(node.seconds) ? node.seconds.toFixed(0) : "-"} s on ${node.workers || "-"} workers; the page's ${c0(bytes.page || 0)} bytes in ${fin(page.seconds) ? page.seconds.toFixed(0) : "-"} s`);
    L(`(reported) the browser: ${page.browser ? `${page.browser.userAgent} (${page.browser.cores} cores)` : "-"}`);
    if (modulesNow) L(`(reported) the runs' modules that differ from the files as they are now: ${modulesNow.length ? modulesNow.join(", ") : "none"}`);
    return { lines, rows, claim, brier, parts: { files, same, walks, day, mem, d3 } };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const [nodePath, pagePath] = process.argv.slice(2);
    if (!nodePath || !pagePath) { console.error("usage: node tools/flyDayStage15bAgg.mjs <node json> <page json>"); process.exit(2); }
    const nb = fs.readFileSync(path.resolve(nodePath)), pb = fs.readFileSync(path.resolve(pagePath));
    const node = JSON.parse(nb.toString("utf8")), page = JSON.parse(pb.toString("utf8"));
    const held = {}, sha = {};
    for (const [k, h] of Object.entries(C.held)) { const b = fs.readFileSync(path.join(ENG, h.file)); sha[k] = sha256(b); held[k] = JSON.parse(b.toString("utf8")); }
    const r = readStage15b({ node, page, node15a: held.node15a, node11b: held.node11b, node8: held.node8, sha, bytes: { node: nb.length, page: pb.length }, modulesNow: modulesChanged([node, page]) });
    for (const l of r.lines) console.log(l);
}
