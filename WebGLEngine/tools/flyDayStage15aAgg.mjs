#!/usr/bin/env node
// WebGLEngine/tools/flyDayStage15aAgg.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayLearnedPlume-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md
// section 27 (committed at 19ecf90a0, before this file existed).
//
//   node tools/flyDayStage15aAgg.mjs <node json>
//
// THE ONE READER OF STAGE 15a (27.3): tools/flyDayLearnedPlumeRun.mjs's file, read once, against stage 3's committed key record (read from its own place by 27.2's sha256).
//   * FILES (integrity): the run is stage 15a's registered node run, not a try-out; the copy of the plume and the three forage files are the committed ones by their sha256s; the jobs are the registered
//     ones, in order, each with its two times and five walks on 27.2's seeds; each walk's outcome is one (its samples, which source, and the food's source for its time); each arm whose fly stage 3 ran
//     (LEARNED, FROZEN, RECOVOFF) has that fly's committed decisions, return and ticks on each of the 100 lives; FROZEN's connections never change and the other three flies' can. As a build choice,
//     FILES also asks that the four kept walks are whole -- their six columns and their sniff bytes as long as the walk, the bytes agreeing with its counts, and a sample's smell above 0 exactly where
//     its sniff got through -- so that a broken file misses FILES rather than breaking the read.
//   * SAME-DRIVE (integrity): the walk's read-out is the fly's own, bit for bit, at every visit a still fly took and at the first visit of each day for the rest (worst difference 0).
//   * CHOOSES, NOON, CHANCE, STUCK (weighed), and SWITCH, PPL1, OPEN, FEWER (predicted): flyDayLearnedPlume.rowsOf on the counts.
//   * THE CLAIM, FOLLOWS: flyDayLearnedPlume.claimOf; THE BRIER SCORE: flyDayLearnedPlume.brierOf (11 terms; the two integrity rows alone if one missed).
//   * REPORTED (27.3, not rows): each arm's walks by outcome at each time with the share and its standard error; how often each source is reached; the sniffs a walk and how many got through; how long an
//     arriving walk took; D in 10.3's four windows for each arm's forage days; the 12 RECOV draws on days 0 to 19; the kept walks; the seconds, the workers and the modules changed since the run.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as D from "../brain/flyDayLearnedPlume.mjs";
import * as F from "../brain/flyDayForage.mjs";
import * as P from "../brain/flyPlume.mjs";
import { COPY } from "../brain/flyPlumeCopy.mjs";
import { jobsOf, idOf } from "./flyDayLearnedPlumeRun.mjs";
import { modulesChanged } from "./flyDayStage11bAgg.mjs";
import { medianOf } from "./flyDayStage1Agg.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), X = D.LEARNED_PLUME;
const int = Number.isInteger, fin = (x) => typeof x === "number" && Number.isFinite(x), hex64 = (h) => /^[0-9a-f]{64}$/.test(String(h));
const sha256 = (b) => createHash("sha256").update(b).digest("hex");
const HOLD = (b) => (b ? "HOLDS" : "MISSES"), c0 = (n) => n.toLocaleString("en-US"), f3 = (x) => (fin(x) ? x.toFixed(3) : "-"), e2 = (x) => (x === 0 ? "0" : fin(x) ? x.toExponential(2) : String(x));
const some = (list, n = 6) => list.slice(0, n).join("; ") + (list.length > n ? `; and ${list.length - n} more` : "");
/** The standard error of a share over the walks that ended at a source. */
export const seOf = (c) => { const n = c.food + c.other; return n ? Math.sqrt((c.food / n) * (c.other / n) / n) : null; };
/** The fly stage 3 ran for an arm, or null (PPL1's is lesioned and OPEN has none). */
export const committedFly = (arm) => (arm.lesion || arm.fly === null ? null : arm.fly);
/** What the registered file must be (27.2); the gate gives made-up ones of its own size. */
export const WANT = Object.freeze({ copy: COPY, held: X.held, days: X.days, walksADay: X.walksADay, jobs: jobsOf(false), forage: F.DAY_FORAGE.sha256 });

// ---- FILES ---------------------------------------------------------------------------------------------------------------------------------------
const sameCopy = (c, want) => !!c && ["gzip", "unpacked"].every((k) => !!c[k] && c[k].bytes === want[k].bytes && c[k].sha256 === want[k].sha256);
/** A walk's record is one, and is the walk asked for at that time: the reasons it is not. */
export function walkWhy(w, { j, tryout = false, good }) {
    if (!w || typeof w !== "object") return ["no record"];
    const why = [];
    if (w.j !== j || w.seed !== D.walkSeed(j, tryout) || w.sniffSeed !== D.sniffSeed(j, tryout)) why.push(`not walk ${j} on its registered seeds`);
    if (!int(w.n) || w.n < 1 || w.n > X.samples || ![-1, 0, 1].includes(w.who) || w.found !== (w.who >= 0) || (w.who < 0 && w.n !== X.samples)) why.push(`walk ${j}: its samples or which source`);
    if (w.good !== good) why.push(`walk ${j}: the food's source is ${good} at this time, not ${w.good}`);
    if (!int(w.sniffs) || !int(w.through) || w.sniffs < 0 || w.through < 0 || w.through > w.sniffs || w.sniffs > w.n) why.push(`walk ${j}: its sniffs`);
    return why;
}
/** A kept walk is whole (a build choice of FILES): its columns and sniff bytes as long as the walk, the bytes agreeing with the walk's counts, and the smell above 0 exactly where the sniff got through. */
export function keptWhy(kept, walk) {
    if (!kept || typeof kept !== "object") return ["no kept walk"];
    const why = [], n = kept.n;
    if (!walk || n !== walk.n || kept.j !== walk.j || kept.good !== walk.good) return [`the kept walk is not walk ${walk ? walk.j : "?"}`];
    const col = {};
    for (const f of D.COLUMNS) {
        let b = null; try { b = Buffer.from(String(kept.columns[f]), "base64"); } catch { /* not base64 */ }
        if (!b || b.length !== 8 * n) { why.push(`${f}: ${b ? b.length : "no"} bytes for ${n} samples`); continue; }
        col[f] = new Float64Array(b.buffer, b.byteOffset, n);
    }
    const turn = Buffer.from(String(kept.turn), "base64"), sniff = Buffer.from(String(kept.sniff), "base64");
    if (turn.length !== n) why.push(`turn: ${turn.length} bytes for ${n} samples`);
    if (sniff.length !== n) why.push(`sniff: ${sniff.length} bytes for ${n} samples`);
    if (why.length) return why;
    let sniffs = 0, through = 0, off = 0;
    for (let i = 0; i < n; i++) {
        const s = sniff[i]; if (s > 0) sniffs++; if (s === D.SNIFF.THROUGH) through++;
        if ((col.odour[i] > 0) !== (s === D.SNIFF.THROUGH)) off++;
        if (![0, 1].includes(turn[i])) off++;
    }
    if (sniffs !== walk.sniffs || through !== walk.through) why.push(`its sniff bytes say ${sniffs} sniffs and ${through} through, the walk ${walk.sniffs} and ${walk.through}`);
    if (off) why.push(`${off} samples whose smell and sniff do not agree`);
    const far = D.farOf(col.x[n - 1], col.y[n - 1]);
    if (walk.who >= 0 ? !(far[walk.who] <= P.PLUME.successCm) : far.some((d) => d <= P.PLUME.successCm)) why.push("its last sample is not where the walk ended");
    return why;
}
/** The run file is the registered one, whole: the reasons it is not. */
export function filesWhy(run, stage3, sha3, want = WANT) {
    const why = [], R = run || {};
    if (R.round !== X.round || R.stage !== X.stage || R.section !== X.registration.section || R.path !== "node" || !R.registration || R.registration.registeredAt !== X.registration.registeredAt)
        why.push("the file is not stage 15a's node run (its round, stage, section or registration)");
    if (R.tryout !== false) why.push("a TRYOUT file: not the registered run");
    if (R.days !== want.days || R.walksADay !== want.walksADay) why.push(`${R.days} days of ${R.walksADay} walks, not ${want.days} of ${want.walksADay}`);
    if (!sameCopy(R.copy, want.copy)) why.push("the copy of the plume is not the committed one");
    for (const [k, rel] of Object.entries(F.DAY_FORAGE.files)) { const f = R.forage && R.forage[k]; if (!f || f.file !== rel || f.sha256 !== want.forage[k]) why.push(`${rel} is not the committed file`); }
    if (sha3 !== want.held.stage3.sha256) why.push(`${want.held.stage3.file} is not the committed record (sha256 ${String(sha3).slice(0, 16)}...)`);
    if (why.length) return why;
    const jobs = Array.isArray(R.jobs) ? R.jobs : [];
    if (jobs.length !== want.jobs.length || want.jobs.some((j, i) => !jobs[i] || idOf(jobs[i]) !== idOf(j))) { why.push(`${jobs.length} jobs, not the registered ${want.jobs.length} in order`); return why; }
    const byFly = new Map();
    for (const r of (stage3 && stage3.results) || []) byFly.set(`${r.fly}:${r.seed}`, r);
    const day3 = new Map(((stage3 && stage3.days) || []).map((d) => [d.seed, d]));
    for (const job of jobs) {
        const k = job.k, seed = D.lifeSeed(k);
        if (job.seed !== seed) { why.push(`${idOf(job)}: life ${job.seed}, not ${seed}`); continue; }
        const d3 = day3.get(seed);
        if (!d3 || job.bad !== d3.bad) { why.push(`${idOf(job)}: its bad flower is not stage 3's`); continue; }
        if (job.kind === "draw") { for (const t of D.TIMES) { const c = job.counts && job.counts[t]; if (!c || c.walks !== want.walksADay || c.food + c.other + c.none !== c.walks) why.push(`${idOf(job)}: its ${t} counts`); } continue; }
        const arm = D.armOf(job.arm), fly = committedFly(arm);
        if (job.still !== (arm.name === "FROZEN")) why.push(`${idOf(job)}: ${arm.name === "FROZEN" ? "its connections should never change" : "its connections should be able to change"}`);
        if (arm.fly === null) { if (job.day !== null) why.push(`${idOf(job)}: OPEN has no forage act`); }
        else if (!job.day || typeof job.day.g !== "string" || job.day.g.length !== F.DAY_FORAGE.visits) why.push(`${idOf(job)}: no forage day`);
        else if (fly) {
            const r3 = byFly.get(`${fly}:${seed}`);
            if (!r3) why.push(`${idOf(job)}: stage 3 has no ${fly} on life ${seed}`);
            else if (job.day.g !== r3.alt.g || job.day.ret !== r3.alt.ret || job.day.ticks !== r3.alt.ticks) why.push(`${idOf(job)}: its forage day is not stage 3's committed ${fly} day`);
        }
        for (const t of D.TIMES) {
            const list = job.walks && job.walks[t], good = D.goodAt(t, job.bad), js = D.walksOfDay(k).slice(0, want.walksADay);
            if (!Array.isArray(list) || list.length !== js.length) { why.push(`${idOf(job)} ${t}: ${list ? list.length : "no"} walks, not ${js.length}`); continue; }
            js.forEach((j, i) => { for (const w of walkWhy(list[i], { j, good })) why.push(`${idOf(job)} ${t}: ${w}`); });
            const keep = arm.name === X.kept.arm && X.kept.days.includes(k);
            if (keep) { const jj = k * X.walksADay + X.kept.inDay; for (const w of keptWhy(job.kept && job.kept[t], list[js.indexOf(jj)])) why.push(`${idOf(job)} ${t}: ${w}`); }
            else if (job.kept && job.kept[t]) why.push(`${idOf(job)} ${t}: a kept walk no day asked for`);
        }
    }
    return why;
}

// ---- the counts ----------------------------------------------------------------------------------------------------------------------------------
/** The arm jobs' walks gathered: { counts[arm][time], walks[arm][time] (the records), drive: { visits, equal, worst }, want (the visits SAME-DRIVE asks for) }. */
export function gatherOf(run, { days = X.days } = {}) {
    const counts = {}, walks = {}, drive = { visits: 0, equal: 0, worst: 0 };
    let want = 0;
    for (const a of D.ARM_NAMES) { walks[a] = Object.fromEntries(D.TIMES.map((t) => [t, []])); }
    for (const job of run.jobs) {
        if (job.kind !== "arm") continue;
        for (const t of D.TIMES) for (const w of job.walks[t]) walks[job.arm][t].push({ ...w, k: job.k });
        const d = job.drive || {};
        drive.visits += d.visits || 0; drive.equal += d.equal || 0; if ((d.worst || 0) > drive.worst) drive.worst = d.worst || 0;
        if (D.armOf(job.arm).fly !== null) want += job.still ? F.DAY_FORAGE.visits : 1;
    }
    for (const a of D.ARM_NAMES) counts[a] = Object.fromEntries(D.TIMES.map((t) => [t, D.countsOf(walks[a][t])]));
    return { counts, walks, drive, want, days };
}
/** The reported D in 10.3's four windows for one arm's forage days, pooled: { E1, PRE, E2, POST }. */
export function dWindows(run, arm, stage3) {
    const day3 = new Map((stage3.days || []).map((d) => [d.seed, d])), pooled = Object.fromEntries(Object.keys(X.windows).map((w) => [w, [0, 0, 0, 0]]));
    let n = 0;
    for (const job of run.jobs) {
        if (job.kind !== "arm" || job.arm !== arm || !job.day) continue;
        const d3 = day3.get(job.seed); if (!d3) continue;
        n++;
        for (const [w, span] of Object.entries(X.windows)) pooled[w] = F.addCounts(pooled[w], F.countsOf(d3.alt, job.day.g, job.bad, span));
    }
    return { n, d: Object.fromEntries(Object.entries(pooled).map(([w, c]) => [w, c[1] && c[3] ? F.dOfCounts(c) : null])) };
}

// ---- the read ------------------------------------------------------------------------------------------------------------------------------------
/** The one read (27.3). Returns { lines, rows, claim, brier, counts }. */
export function readStage15a({ run, stage3, sha3, bytes = 0, modulesNow = null, want = WANT }) {
    const FC = X.forecasts, lines = [`STAGE 15a (brain/FLY_DAY_DEMO_WIP.md section 27, registered at ${X.registration.registeredAt}): the smell it learned chooses the plume it follows`];
    const miss = filesWhy(run, stage3, sha3, want), files = miss.length === 0;
    lines.push(`FILES ${HOLD(files)} (integrity): the registered node run, not a try-out; the plume's copy and the three forage files committed; ${want.jobs.length} jobs in order, each with ${D.TIMES.length} times of ${want.walksADay} walks; `
        + `LEARNED's, FROZEN's and RECOVOFF's forage days are stage 3's committed days for those flies (${want.held.stage3.file}, ${want.held.stage3.sha256.slice(0, 16)}...); the four kept walks whole`
        + (files ? "" : `; missed: ${some(miss, 12)}`));
    if (!files) {
        const rows = { FILES: false, "SAME-DRIVE": false }, claim = D.claimOf(rows), brier = D.brierOf(rows, claim);
        lines.push("FILES MISSED: nothing else is weighed (27.3).", `THE CLAIM: FOLLOWS ${claim.FOLLOWS}`, `BRIER over ${brier.terms} (the integrity rows alone): ${brier.score.toFixed(4)}`);
        return { lines, rows, claim, brier, counts: null };
    }
    const g = gatherOf(run, { days: want.days }), sw = D.switchesOf(g.walks.LEARNED.NOON, g.walks.LEARNED.END);
    const rows = D.rowsOf({ files, counts: g.counts, switches: sw, drive: g.drive, want: g.want }), claim = D.claimOf(rows), brier = D.brierOf(rows, claim);
    const share = (a, t) => D.shareOf(g.counts[a][t]), c = (a, t) => g.counts[a][t];
    lines.push(`SAME-DRIVE ${HOLD(rows["SAME-DRIVE"])} (integrity): the walk's read-out is the fly's own at ${c0(g.drive.equal)} of ${c0(g.drive.visits)} visits checked (${c0(g.want)} asked for: every visit of the still fly, `
        + `the first of each day for the others), worst difference ${e2(g.drive.worst)}`);
    if (!rows["SAME-DRIVE"]) {
        lines.push("SAME-DRIVE MISSED: nothing else is weighed (27.3).", `THE CLAIM: FOLLOWS ${claim.FOLLOWS}`, `BRIER over ${brier.terms} (the integrity rows alone): ${brier.score.toFixed(4)}`);
        return { lines, rows, claim, brier, counts: g.counts };
    }
    const row = (name, a, t, rule) => lines.push(`${name} ${HOLD(rows[name])}: ${a} at ${t}, of the walks that ended at a source, the share that ended at the food's: ${f3(share(a, t))} `
        + `(${c(a, t).food} of ${c(a, t).food + c(a, t).other}, standard error ${f3(seOf(c(a, t)))}; ${c(a, t).none} of ${c(a, t).walks} reached neither) -- ${rule}`);
    row("CHOOSES", "LEARNED", "END", `at least ${X.bounds.choose}`);
    row("NOON", "LEARNED", "NOON", `at least ${X.bounds.choose}`);
    row("CHANCE", "FROZEN", "END", `${X.bounds.chanceLo} to ${X.bounds.chanceHi}`);
    const st = c("RECOVOFF", "END");
    lines.push(`STUCK ${HOLD(rows.STUCK)}: RECOVOFF at END ended at a source on ${st.food + st.other} of ${st.walks} walks (at most ${X.bounds.stuck * st.walks})`);
    lines.push(`SWITCH ${HOLD(rows.SWITCH)} (predicted): of the ${sw.both} walks whose NOON and END walk both ended at a source, ${sw.differed} ended at different sources (${f3(sw.both ? sw.differed / sw.both : null)}; more than half)`);
    row("PPL1", "PPL1", "END", `${X.bounds.chanceLo} to ${X.bounds.chanceHi}`);
    lines.push(`OPEN ${HOLD(rows.OPEN)} (predicted): with every sniff through, the share at NOON ${f3(share("OPEN", "NOON"))} and at END ${f3(share("OPEN", "END"))} (${X.bounds.chanceLo} to ${X.bounds.chanceHi} at both). `
        + "OPEN has no memory, so its two times are the same walks scored against opposite sources, and the two shares must sum to 1");
    const arr = (a) => D.TIMES.reduce((s, t) => s + c(a, t).food + c(a, t).other, 0), all = (a) => D.TIMES.reduce((s, t) => s + c(a, t).walks, 0);
    lines.push(`FEWER ${HOLD(rows.FEWER)} (predicted): LEARNED ended at a source on ${arr("LEARNED")} of its ${all("LEARNED")} walks, OPEN on ${arr("OPEN")} of ${all("OPEN")}`);
    lines.push(`THE CLAIM: FOLLOWS ${claim.FOLLOWS} (CHOOSES, NOON, CHANCE and STUCK ${X.registration.weighed.every((r) => rows[r]) ? "all hold" : "do not all hold"})`);
    lines.push(`BRIER over ${brier.terms} (the ten rows and FOLLOWS): ${brier.score.toFixed(4)} (` + Object.keys(brier.each).map((k) => `${k} ${FC[k]} -> ${k === "FOLLOWS" ? (claim.FOLLOWS === "SUPPORTED" ? 1 : 0) : rows[k] ? 1 : 0}`).join(", ") + ")");
    // reported (27.3)
    lines.push("(reported) each arm, at each time: the walks that ended at the food's source, at the other's, at neither, and the share:");
    for (const a of D.ARMS) for (const t of D.TIMES)
        lines.push(`  ${a.name.padEnd(9)} ${t.padEnd(4)}: food ${String(c(a.name, t).food).padStart(4)}, other ${String(c(a.name, t).other).padStart(4)}, neither ${String(c(a.name, t).none).padStart(4)} of ${c(a.name, t).walks}; `
            + `share ${f3(share(a.name, t))}${fin(seOf(c(a.name, t))) ? ` ± ${f3(seOf(c(a.name, t)))}` : ""}   (${a.label})`);
    for (const a of D.ARM_NAMES) {
        const ws = D.TIMES.flatMap((t) => g.walks[a][t]), west = ws.filter((w) => w.who === 0).length, east = ws.filter((w) => w.who === 1).length;
        const sn = ws.reduce((s, w) => s + w.sniffs, 0), th = ws.reduce((s, w) => s + w.through, 0), when = ws.filter((w) => w.who >= 0).map((w) => w.n / P.PLUME.hz);
        lines.push(`(reported) ${a}: the west source ${west} times, the east ${east}, of ${ws.length} walks; ${(sn / ws.length).toFixed(0)} sniffs a walk, ${sn ? (100 * th / sn).toFixed(1) : "-"}% through; `
            + `an arriving walk took a median of ${when.length ? medianOf(when).toFixed(0) : "-"} s of the fly's time`);
    }
    for (const a of D.ARMS) {
        if (a.fly === null) continue;
        const dw = dWindows(run, a.name, stage3);
        lines.push(`(reported) ${a.name}'s forage days, D (the approach rate on good visits less the rate on bad ones) pooled over ${dw.n} days, in 10.3's windows: `
            + Object.entries(dw.d).map(([w, v]) => `${w} ${f3(v)}`).join(", "));
    }
    const draws = new Map();
    for (const job of run.jobs) if (job.kind === "draw") { const e = draws.get(job.draw) || { NOON: { food: 0, other: 0, none: 0, walks: 0 }, END: { food: 0, other: 0, none: 0, walks: 0 } }; for (const t of D.TIMES) for (const f of ["food", "other", "none", "walks"]) e[t][f] += job.counts[t][f]; draws.set(job.draw, e); }
    if (draws.size) lines.push(`(reported) all 12 RECOV draws on days 0 to ${X.reported.days - 1}, the share at NOON and at END: `
        + [...draws.entries()].sort((a, b) => a[0] - b[0]).map(([s, e]) => `${s}: ${f3(D.shareOf(e.NOON))}/${f3(D.shareOf(e.END))}`).join(", "));
    const kept = run.jobs.filter((j) => j.kind === "arm" && j.kept && Object.keys(j.kept).length);
    for (const job of kept) for (const t of D.TIMES) if (job.kept[t]) {
        const w = job.walks[t].find((x) => x.j === job.kept[t].j);
        lines.push(`(reported) kept: ${job.arm} day ${job.k} at ${t}: ${D.walkWords({ ...w, left: null }, job.kept[t].good)}; ${w.sniffs} sniffs, ${w.through} through`);
    }
    lines.push(`(reported) the file: ${c0(bytes)} bytes; ${run.workers} workers, ${fin(run.seconds) ? run.seconds.toFixed(0) : "-"} s on ${run.machine ? run.machine.cores : "-"} cores; `
        + `load before ${((run.machine || {}).load || {}).before ? run.machine.load.before.map((x) => x.toFixed(2)).join(" ") : "-"}, after ${((run.machine || {}).load || {}).after ? run.machine.load.after.map((x) => x.toFixed(2)).join(" ") : "-"}`);
    if (modulesNow) lines.push(`(reported) the run's modules that differ from the files as they are now: ${modulesNow.length ? modulesNow.join(", ") : "none"}`);
    return { lines, rows, claim, brier, counts: g.counts, switches: sw };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const [nf, ...rest] = process.argv.slice(2);
    if (!nf || rest.length) { console.error("usage: node tools/flyDayStage15aAgg.mjs <node json>"); process.exit(2); }
    const nb = fs.readFileSync(nf), b3 = fs.readFileSync(path.join(ENG, X.held.stage3.file));
    const r = readStage15a({ run: JSON.parse(nb.toString("utf8")), stage3: JSON.parse(b3.toString("utf8")), sha3: sha256(b3), bytes: nb.length, modulesNow: modulesChanged([JSON.parse(nb.toString("utf8"))]) });
    for (const l of r.lines) console.log(l);
}
