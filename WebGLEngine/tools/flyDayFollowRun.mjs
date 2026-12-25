#!/usr/bin/env node
// WebGLEngine/tools/flyDayFollowRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayFollow-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 28
// (committed at eb894d193, before this file existed).
//
//   node tools/flyDayFollowRun.mjs --registered --out brain/flyDay-stage15b.node.json [--workers N]
//   node tools/flyDayFollowRun.mjs --tryout [--days N] [--workers N] --out <file>
//
// STAGE 15b IN NODE (28.2's run), in the committed copy of the plume (vendor/plume/) and on the committed forage files:
//   * A JOB IS A DAY. Day k's forage act is run once an arm (15a's forageOf, stage 3 unchanged), the connections it leaves are put into a fresh fly, and that fly walks the two-source plume from the
//     day's own walk seed (15a's walk 5k). Days 0 to 9 are walked by all five arms, the rest by the day's own fly alone: 140 walks in all.
//   * WRITTEN for each walk: 15a's own record of it (its samples, the source reached, its sniffs and how many got through), with the day, the arm and the sha256 over every sample's six columns, its
//     turns and its sniff bytes. SAME-15a holds the first of those to 15a's committed record; WALKS holds the sha256 to the page's.
//   * WRITTEN for each day (the registered run only): the seven-act clock, from stage 8's committed node day (the five old acts), 11b's committed walk k (the walk upwind) and this walk's own ticks.
// PRINTS NO ROW: tools/flyDayStage15bAgg.mjs (committed before the run) reads it once. --tryout: stage 3's try-out lives and 15a's try-out walks; the file says so, the clocks are left out (a try-out day
// has no stage-8 day), and the reader refuses it. It overwrites nothing.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync, fork } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as Y from "../brain/flyDayFollow.mjs";
import * as D from "../brain/flyDayLearnedPlume.mjs";
import * as F from "../brain/flyDayForage.mjs";
import { clockWithWalk } from "../brain/flyDayPlume.mjs";
import { COPY } from "../brain/flyPlumeCopy.mjs";
import { loadCopy } from "./flyPlumeCopy.mjs";
import { modulesOf } from "./flyDayPlumeRun.mjs";
import { kitOf } from "./flyDayLearnedPlumeRun.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), C = Y.DAY_FOLLOW;
export const sha256 = (b) => createHash("sha256").update(b).digest("hex");
const readEng = (rel) => fs.readFileSync(path.join(ENG, rel));
/** A committed record this run leans on, refused unless its sha256 is 28.2's. */
export function heldOf(which, read = readEng) {
    if (!C.held[which]) throw new Error(`flyDayFollowRun.heldOf: ${which} -- one of ${Object.keys(C.held).join(", ")}`);
    const h = C.held[which], bytes = read(h.file), got = sha256(bytes);
    if (got !== h.sha256) throw new Error(`flyDayFollowRun.heldOf: ${h.file} is sha256 ${got}, not the committed ${h.sha256} (commit ${h.commit})`);
    return JSON.parse(bytes.toString("utf8"));
}
/** Every job, in the file's order: a day, with the arms that walk it (all five on the page's ten days, the day's own fly on the rest). */
export function jobsOf(tryout = false, { days = tryout ? C.tryDays.length : C.nodeDays } = {}) {
    const few = new Set(tryout ? C.tryDays : C.days);
    return Array.from({ length: days }, (_, k) => ({ kind: "day", k, arms: few.has(k) ? [...Y.ARM_NAMES] : [C.arm] }));
}
/** A job's id, as the parent matches results to jobs. */
export const idOf = (j) => `day:${j.k}`;
/** One day: each arm's forage act, then its walk, with the sha256 over every sample. `clocks` (the registered run only) gives the day's five-act and walk ticks. */
export function runDay({ k, arms }, { kit, plume, tryout, clocks = null }) {
    const out = { kind: "day", k, walks: [], drive: {} };
    for (const arm of arms) {
        const a = D.armOf(arm), fg = D.forageOf({ seed: D.lifeSeed(k, tryout), fly: D.flyFor(a, kit), nk: kit.circuit.nk });
        const spec = Y.dayWalk(k, { arm, tryout }), walker = D.walkerOf(a, kit, fg.memory.END);
        const walk = Y.walkOf(plume, { fly: walker, odors: fg.odors, seed: spec.seed, sniffSeed: spec.sniffSeed, trace: true });
        const kept = !walker || walker.w.every((v, i) => Object.is(v, fg.memory.END[i]));   // the walk must not move a single connection
        out.walks.push({ ...Y.recordOf(walk, { k, j: spec.j, arm, good: Y.goodOf(fg.bad), sha256: sha256(Buffer.concat(Y.partsOf(walk).map(Buffer.from))) }), memoryKept: kept });
        out.drive[arm] = fg.drive;
        if (arm === C.arm) out.bad = fg.bad;
    }
    if (clocks) {
        const w = out.walks.find((x) => x.arm === C.arm), c5 = clocks.five[k], up = clocks.walk[k];
        if (!c5) throw new Error(`flyDayFollowRun.runDay: no stage-8 clock for day ${k}`);
        // 11b's committed run walked days 0 to 19 only, so the days past it get the day without the walk upwind: six acts, the act still after forage (28.7's amendment)
        out.walkUp = up === undefined ? null : up;
        out.clock = Y.clockWithFollow(up === undefined ? c5 : clockWithWalk(c5, up), Y.walkTicks(w));
    }
    return out;
}
/** The two committed records' ticks, by day: { five (stage 8's five-act clocks), walk (11b's walk k by the whole walker, its ticks) }. */
export function clocksOf(read = readEng) {
    const n8 = heldOf("node8", read), n11 = heldOf("node11b", read), five = [], walk = [];
    for (const d of n8.days) five[d.k] = d.clock;
    for (const w of n11.walks) if (w.cond === "FULL") walk[w.k] = w.ticks;
    return { five, walk };
}
/** The results in the jobs' order, each job's once. */
export function assemble(jobs, results) {
    const got = new Map();
    for (const r of results) { const id = idOf(r); if (got.has(id)) throw new Error(`flyDayFollowRun.assemble: ${id} came back twice`); got.set(id, r); }
    const all = jobs.map((j) => { const r = got.get(idOf(j)); if (!r) throw new Error(`flyDayFollowRun.assemble: ${idOf(j)} came back missing`); return r; });
    if (got.size !== jobs.length) throw new Error("flyDayFollowRun.assemble: a result no job asked for came back");
    return all;
}
/** The command line, checked (it runs nothing): { ok, out, tryout, workers, days }. Pure, so that no broken refusal can make a gate start the registered run. */
export function argsOf(a) {
    const opt = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : undefined; };
    const known = new Set(["--out", "--tryout", "--registered", "--workers", "--days"]);
    const out = opt("--out"), tryout = a.includes("--tryout"), registered = a.includes("--registered"), w = opt("--workers");
    const workers = w === undefined ? Math.min(4, os.cpus().length) : Number(w);
    if (!out || out.startsWith("--") || tryout === registered || !(Number.isInteger(workers) && workers >= 1) || a.some((x) => x.startsWith("--") && !known.has(x))) return { ok: false };
    if (!tryout && a.includes("--days")) return { ok: false };   // the registered run is 28.2's: 100 days
    const days = tryout ? Number(opt("--days") ?? C.tryDays.length) : C.nodeDays;
    if (!Number.isInteger(days) || days < 1 || days > (tryout ? C.tryout : C.nodeDays)) return { ok: false };
    return { ok: true, out, tryout, workers, days };
}
/** The file's head: what was run, on what. */
export function headOf({ tryout, days }, { sha, gzip, unpacked, modules }) {
    return { round: C.round, stage: C.stage, section: C.registration.section, registration: C.registration, path: "node", tryout,
        copy: { file: COPY.file, gzip, unpacked }, forage: Object.fromEntries(Object.entries(F.DAY_FORAGE.files).map(([k, rel]) => [k, { file: rel, sha256: sha[k] }])),
        held: C.held, days, act: C.act, after: C.after, acts: Y.ACTS7, arm: C.arm, arms: Y.ARM_NAMES, sources: D.SOURCES, samples: D.LEARNED_PLUME.samples,
        seeds: { life0: D.lifeSeed(0, tryout), walk0: D.walkSeed(0, tryout), sniff0: D.sniffSeed(0, tryout) }, modules };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const a = process.argv.slice(2);
    if (a[0] === "--worker") {
        const [w, k, tryout, days] = [Number(a[1]), Number(a[2]), a[3] === "1", Number(a[4])];
        const { kit } = kitOf(), { plume } = loadCopy(), jobs = jobsOf(tryout, { days }), M = { kit, plume, tryout, clocks: tryout ? null : clocksOf() };
        let n = 0;
        for (let i = 0; i < jobs.length; i++) if (i % k === w) { process.send(runDay(jobs[i], M)); n++; }
        process.send({ kind: "done", w, n }, () => process.disconnect());
    } else {
        const A = argsOf(a);
        if (!A.ok) { console.error("usage: node tools/flyDayFollowRun.mjs --registered | --tryout [--days N] --out <json path> [--workers N]"); process.exit(2); }
        if (fs.existsSync(path.resolve(A.out))) throw new Error(`flyDayFollowRun: ${A.out} exists; a run file is not overwritten`);
        const t0 = Date.now(), before = os.loadavg(), self = fileURLToPath(import.meta.url);
        const modules = modulesOf(["tools/flyDayFollowRun.mjs"]), { sha } = kitOf(), { gzip, unpacked } = loadCopy(), jobs = jobsOf(A.tryout, { days: A.days });
        if (!A.tryout) clocksOf();   // the two committed records are checked here too, before any worker starts
        const parts = await Promise.all(Array.from({ length: A.workers }, (_, w) => new Promise((resolve, reject) => {
            const ch = fork(self, ["--worker", String(w), String(A.workers), A.tryout ? "1" : "0", String(A.days)], { stdio: ["ignore", "ignore", "inherit", "ipc"] }), got = [];
            let done = null;
            ch.on("message", (m) => { if (m && m.kind === "done") done = m; else got.push(m); }); ch.on("error", reject);
            ch.on("close", (code) => (code === 0 && done && done.n === got.length ? resolve(got) : reject(new Error(`worker ${w} exited ${code}${done ? `, ${got.length} of its ${done.n} results came` : " before it said it was done"}`))));
        })));
        const all = assemble(jobs, parts.flat()), git = (g) => { try { return execFileSync("git", g, { cwd: ENG, encoding: "utf8" }).trim(); } catch { return null; } };
        const run = { ...headOf(A, { sha, gzip, unpacked, modules }), jobs: all, workers: A.workers, machine: { cores: os.cpus().length, load: { before, after: os.loadavg() } },
            node: process.version, commit: git(["rev-parse", "HEAD"]), dirty: !!git(["status", "--porcelain"]), seconds: (Date.now() - t0) / 1000 };
        fs.writeFileSync(path.resolve(A.out), JSON.stringify(run) + "\n", { flag: "wx" });
        const walks = all.reduce((s, d) => s + d.walks.length, 0);
        console.log(`[flyDayFollowRun] wrote ${A.out}: ${all.length} days and ${walks} walks in ${run.seconds.toFixed(0)} s`
            + `${A.tryout ? " (TRYOUT: not the registered run)" : ""}; no row is printed here (tools/flyDayStage15bAgg.mjs reads it)`);
    }
}
