#!/usr/bin/env node
// WebGLEngine/tools/flyDayLearnedPlumeRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayLearnedPlume-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md
// section 27 (committed at 19ecf90a0, before this file existed).
//
//   node tools/flyDayLearnedPlumeRun.mjs --registered --out brain/flyDay-stage15a.node.json [--workers N]
//   node tools/flyDayLearnedPlumeRun.mjs --tryout [--days N] [--walks N] [--workers N] --out <file>
//
// STAGE 15a IN NODE (27.2's run), in the committed copy of the plume (vendor/plume/) and on the committed forage files:
//   * A JOB IS AN ARM AND A DAY. Its forage act is run once (stage 3, unchanged) and its connections taken at NOON and at END; then, with each memory put back into a fresh fly, the day's five walks
//     (brain/flyDayLearnedPlume.walkOf) in the two-source plume. OPEN has no forage act: its life is reset for the two odours and the bad flower, and nothing else is taken from it.
//   * WRITTEN for each job: the life's bad flower, the forage day's 30 decisions, its return and its ticks (FILES holds them to stage 3's committed record), the read-out against the fly's own act
//     (SAME-DRIVE), and each walk's outcome. Days 0 and 1 of the LEARNED arm also carry their first walk at each time, every sample (its six columns and its sniff bytes, base64).
//   * REPORTED, NOT WEIGHED: all 12 RECOV draws on days 0 to 19, as counts only.
// PRINTS NO ROW: tools/flyDayStage15aAgg.mjs (committed before the run) reads it once. --tryout: stage 3's try-out lives and 27.2's try-out walks (1810000001 on); the file says so, and the reader
// refuses it. It overwrites nothing.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync, fork } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as D from "../brain/flyDayLearnedPlume.mjs";
import * as F from "../brain/flyDayForage.mjs";
import { COPY } from "../brain/flyPlumeCopy.mjs";
import { loadCopy } from "./flyPlumeCopy.mjs";
import { modulesOf } from "./flyDayPlumeRun.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), X = D.LEARNED_PLUME;
export const sha256 = (b) => createHash("sha256").update(b).digest("hex");
const readEng = (rel) => fs.readFileSync(path.join(ENG, rel));

/** The forage kit from the three committed files, each refused unless its sha256 is 10.2's (flyDayForage.kitOf does the refusing): { kit, sha }. `read` lets the gate give made-up files. */
export function kitOf(read = readEng) {
    const text = Object.fromEntries(Object.entries(F.DAY_FORAGE.files).map(([k, rel]) => [k, read(rel)])), sha = Object.fromEntries(Object.entries(text).map(([k, b]) => [k, sha256(b)]));
    const kit = F.kitOf({ circuitJson: JSON.parse(text.circuit.toString("utf8")), recoverText: text.recover.toString("utf8"), mushroomText: text.mushroom.toString("utf8"), sha });
    return { kit, sha };
}
/** Every job, in the file's order: an arm and a day, then the reported RECOV draws on the first days. */
export function jobsOf(tryout = false, { days = tryout ? X.tryDays : X.days } = {}) {
    const out = [];
    for (const a of D.ARMS) for (let k = 0; k < days; k++) out.push({ kind: "arm", arm: a.name, k });
    for (const s of F.DAY_FORAGE.draws) for (let k = 0; k < Math.min(X.reported.days, days); k++) out.push({ kind: "draw", draw: s, k });
    return out;
}
/** A job's id, as the parent matches results to jobs. */
export const idOf = (j) => (j.kind === "arm" ? `arm:${j.arm}:${j.k}` : `draw:${j.draw}:${j.k}`);
/** A walk's six columns and its sniff bytes, base64 (a kept walk only). */
export const keptOf = (w) => ({ n: w.n, columns: Object.fromEntries(D.COLUMNS.map((f) => [f, Buffer.from(w.trace[f].buffer, w.trace[f].byteOffset, w.trace[f].byteLength).toString("base64")])),
    turn: Buffer.from(w.trace.turn).toString("base64"), sniff: Buffer.from(w.sniff).toString("base64") });

/** One arm on one day: its forage act, then its five walks at each of the two times. */
export function runArmJob({ arm: name, k }, { kit, plume, tryout, walks: nw = X.walksADay }) {
    const arm = D.armOf(name), seed = D.lifeSeed(k, tryout), nk = kit.circuit.nk;
    const fg = D.forageOf({ seed, fly: D.flyFor(arm, kit), nk });
    const out = { kind: "arm", arm: name, k, seed, bad: fg.bad, still: fg.still, drive: fg.drive, walks: {}, kept: {} };
    out.day = fg.day === null ? null : { g: F.goOf(fg.day), ret: fg.day.ret, ticks: fg.day.ticks };
    for (const time of D.TIMES) {
        const good = D.goodAt(time, fg.bad), walker = D.walkerOf(arm, kit, fg.memory[time]), recs = [];
        for (const j of D.walksOfDay(k, { days: tryout ? X.tryDays : X.days }).slice(0, nw)) {
            const keep = name === X.kept.arm && X.kept.days.includes(k) && j === k * X.walksADay + X.kept.inDay;
            const w = D.walkOf(plume, { fly: walker, odors: fg.odors, seed: D.walkSeed(j, tryout), sniffSeed: D.sniffSeed(j, tryout), trace: keep });
            recs.push(D.recordOf(w, j, good));
            if (keep) out.kept[time] = { j, good, ...keptOf(w) };
        }
        out.walks[time] = recs;
    }
    return out;
}
/** One reported RECOV draw on one day: the same walks, counted only. */
export function runDrawJob({ draw, k }, { kit, plume, tryout, walks: nw = X.walksADay }) {
    const arm = { name: `RECOV-${draw}`, fly: `RECOV-${draw}`, lesion: null }, seed = D.lifeSeed(k, tryout), nk = kit.circuit.nk;
    const fg = D.forageOf({ seed, fly: D.flyFor(arm, kit), nk }), counts = {};
    for (const time of D.TIMES) {
        const good = D.goodAt(time, fg.bad), walker = D.walkerOf(arm, kit, fg.memory[time]), recs = [];
        for (const j of D.walksOfDay(k, { days: tryout ? X.tryDays : X.days }).slice(0, nw))
            recs.push(D.recordOf(D.walkOf(plume, { fly: walker, odors: fg.odors, seed: D.walkSeed(j, tryout), sniffSeed: D.sniffSeed(j, tryout) }), j, good));
        counts[time] = D.countsOf(recs);
    }
    return { kind: "draw", draw, k, seed, bad: fg.bad, counts };
}
export const runJob = (job, M) => (job.kind === "arm" ? runArmJob(job, M) : job.kind === "draw" ? runDrawJob(job, M) : (() => { throw new Error(`flyDayLearnedPlumeRun.runJob: no job kind ${job.kind}`); })());
/** The jobs' results in the file's order, or a throw if one is missing or doubled. */
export function assemble(jobs, results) {
    const got = new Map();
    for (const r of results) { const id = idOf(r); if (got.has(id)) throw new Error(`flyDayLearnedPlumeRun.assemble: ${id} came back twice`); got.set(id, r); }
    const all = jobs.map((j) => { const r = got.get(idOf(j)); if (!r) throw new Error(`flyDayLearnedPlumeRun.assemble: ${idOf(j)} came back missing`); return r; });
    if (got.size !== jobs.length) throw new Error("flyDayLearnedPlumeRun.assemble: a result no job asked for came back");
    return all;
}
/** The command line, checked (it runs nothing): { ok, out, tryout, workers, days, walks }. Pure, so that no broken refusal can make a gate start the registered run. */
export function argsOf(a) {
    const opt = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : undefined; };
    const known = new Set(["--out", "--tryout", "--registered", "--workers", "--days", "--walks"]);
    const out = opt("--out"), tryout = a.includes("--tryout"), registered = a.includes("--registered"), w = opt("--workers");
    const workers = w === undefined ? Math.min(4, os.cpus().length) : Number(w);
    if (!out || out.startsWith("--") || tryout === registered || !(Number.isInteger(workers) && workers >= 1) || a.some((x) => x.startsWith("--") && !known.has(x))) return { ok: false };
    if (!tryout && (a.includes("--days") || a.includes("--walks"))) return { ok: false };   // the registered run is 27.2's: 100 days and five walks a day
    const days = tryout ? Number(opt("--days") ?? X.tryDays) : X.days, walks = tryout ? Number(opt("--walks") ?? X.walksADay) : X.walksADay;
    if (!Number.isInteger(days) || days < 1 || days > (tryout ? X.tryDays : X.days) || !Number.isInteger(walks) || walks < 1 || walks > X.walksADay) return { ok: false };
    return { ok: true, out, tryout, workers, days, walks };
}
/** The file's head: what was run, on what. */
export function headOf({ tryout, days, walks }, { sha, gzip, unpacked, modules }) {
    return { round: X.round, stage: X.stage, section: X.registration.section, registration: X.registration, path: "node", tryout,
        copy: { file: COPY.file, gzip, unpacked }, forage: Object.fromEntries(Object.entries(F.DAY_FORAGE.files).map(([k, rel]) => [k, { file: rel, sha256: sha[k] }])),
        days, walksADay: walks, arms: D.ARM_NAMES, times: D.TIMES, sources: D.SOURCES, samples: X.samples,
        seeds: { life0: D.lifeSeed(0, tryout), walk0: D.walkSeed(0, tryout), sniff0: D.sniffSeed(0, tryout) }, modules };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const a = process.argv.slice(2);
    if (a[0] === "--worker") {
        const [w, k, tryout, days, walks] = [Number(a[1]), Number(a[2]), a[3] === "1", Number(a[4]), Number(a[5])];
        const { kit } = kitOf(), { plume } = loadCopy(), jobs = jobsOf(tryout, { days }), M = { kit, plume, tryout, walks };
        let n = 0;
        for (let i = 0; i < jobs.length; i++) if (i % k === w) { process.send(runJob(jobs[i], M)); n++; }
        process.send({ kind: "done", w, n }, () => process.disconnect());
    } else {
        const A = argsOf(a);
        if (!A.ok) { console.error("usage: node tools/flyDayLearnedPlumeRun.mjs --registered | --tryout [--days N] [--walks N] --out <json path> [--workers N]"); process.exit(2); }
        if (fs.existsSync(path.resolve(A.out))) throw new Error(`flyDayLearnedPlumeRun: ${A.out} exists; a run file is not overwritten`);
        const t0 = Date.now(), before = os.loadavg(), self = fileURLToPath(import.meta.url);
        const modules = modulesOf(["tools/flyDayLearnedPlumeRun.mjs"]), { sha } = kitOf(), { gzip, unpacked } = loadCopy(), jobs = jobsOf(A.tryout, { days: A.days });
        const parts = await Promise.all(Array.from({ length: A.workers }, (_, w) => new Promise((resolve, reject) => {
            const ch = fork(self, ["--worker", String(w), String(A.workers), A.tryout ? "1" : "0", String(A.days), String(A.walks)], { stdio: ["ignore", "ignore", "inherit", "ipc"] }), got = [];
            let done = null;
            ch.on("message", (m) => { if (m && m.kind === "done") done = m; else got.push(m); }); ch.on("error", reject);
            ch.on("close", (code) => (code === 0 && done && done.n === got.length ? resolve(got) : reject(new Error(`worker ${w} exited ${code}${done ? `, ${got.length} of its ${done.n} results came` : " before it said it was done"}`))));
        })));
        const all = assemble(jobs, parts.flat()), git = (g) => { try { return execFileSync("git", g, { cwd: ENG, encoding: "utf8" }).trim(); } catch { return null; } };
        const run = { ...headOf(A, { sha, gzip, unpacked, modules }), jobs: all, workers: A.workers, machine: { cores: os.cpus().length, load: { before, after: os.loadavg() } },
            node: process.version, commit: git(["rev-parse", "HEAD"]), dirty: !!git(["status", "--porcelain"]), seconds: (Date.now() - t0) / 1000 };
        fs.writeFileSync(path.resolve(A.out), JSON.stringify(run) + "\n", { flag: "wx" });
        const arms = all.filter((r) => r.kind === "arm").length, draws = all.length - arms;
        console.log(`[flyDayLearnedPlumeRun] wrote ${A.out}: ${arms} arm-days and ${draws} draw-days, ${A.walks} walks at each of two times, in ${run.seconds.toFixed(0)} s`
            + `${A.tryout ? " (TRYOUT: not the registered run)" : ""}; no row is printed here (tools/flyDayStage15aAgg.mjs reads it)`);
    }
}
