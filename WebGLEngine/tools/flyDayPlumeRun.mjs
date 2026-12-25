#!/usr/bin/env node
// WebGLEngine/tools/flyDayPlumeRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayPlume-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 20
// (committed at 2a9b226e3, before this file existed).
//
//   node tools/flyDayPlumeRun.mjs --registered --out brain/flyDay-stage11b.node.json
//   node tools/flyDayPlumeRun.mjs --tryout [--trials n] [--samples n] --out <file>
//
// STAGE 11b IN NODE (20.2's node run), in the committed copy of the plume (vendor/plume/, its size and sha256s checked):
//   * THE TRIALS: 11a's 2000 trials of each of its five conditions, 3600 samples, by 11a's own runner (tools/flyPlumeRun.runAll), so the file's body is 11a's, for COPY and for the reader's NO-ODOUR check;
//   * THE WALKS: walks 0 to 19, each of the five ways (brain/flyDayPlume.walkOf): its samples, whether it found the source, its ticks, and the sha256 of every sample. A walk is its trial cut at n, and the
//     runner refuses to write if any walk is not.
// PRINTS NO ROW: tools/flyDayStage11bAgg.mjs (committed before the run) reads it once. --tryout: 11a's try-out seeds (870000001 on), 200 trials unless told, and walks 0 and 1 of them; the file says so, and
// the reader refuses it. It overwrites nothing.
"use strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as D from "../brain/flyDayPlume.mjs";
import * as P from "../brain/flyPlume.mjs";
import { COPY } from "../brain/flyPlumeCopy.mjs";
import { loadCopy } from "./flyPlumeCopy.mjs";
import { runAll, seedsOf } from "./flyPlumeRun.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), X = D.DAY_PLUME;
const sha256 = (b) => createHash("sha256").update(b).digest("hex"), readEng = (rel) => readFileSync(path.join(ENG, rel));

/** Every module `entries` import, themselves included, by their relative imports, and `data` files: { path (from the engine's root): sha256 }, in path order. */
export function modulesOf(entries, { data = [COPY.file], read = readEng } = {}) {
    const seen = new Map(), todo = [...entries];
    while (todo.length) {
        const rel = todo.pop();
        if (seen.has(rel)) continue;
        const b = read(rel); seen.set(rel, sha256(b));
        for (const m of b.toString("utf8").matchAll(/^\s*(?:import|export)\b[^;"']*?["'](\.{1,2}\/[^"']+)["']/gm)) todo.push(path.posix.join(path.posix.dirname(rel), m[1]));
    }
    for (const rel of data) seen.set(rel, sha256(read(rel)));
    return Object.fromEntries([...seen].sort((a, b) => (a[0] < b[0] ? -1 : 1)));
}
/** The sha256 of a walk's every sample (brain/flyDayPlume.partsOf). */
export const walkSha = (walk) => { const h = createHash("sha256"); for (const p of D.partsOf(walk)) h.update(p); return h.digest("hex"); };
/** The run's trials and walks in `plume`: { body (runAll's), walks: [recordOf] }. Every walk whose trial was run must be it, cut at its end; the walks are at most 2700 samples whatever `samples` is. */
export function runNode(plume, { seeds, samples, walks, log = () => {} }) {
    const body = runAll(plume, { seeds, samples, log }), at = new Map(seeds.map((s, i) => [s, i]));
    const recs = walks.map((w) => {
        const walk = D.walkOf(plume, w), i = at.get(w.seed), t = i === undefined ? null : body.conditions[w.cond].trials[i];
        if (t && samples >= X.samples && (walk.n !== (P.successBy(t) ? t.found : X.samples) || walk.found !== P.successBy(t))) throw new Error(`flyDayPlumeRun: walk ${w.k} ${w.cond} is ${walk.n} samples, and its trial found the source at ${t.found}`);
        return D.recordOf(walk, walkSha(walk));
    });
    return { body, walks: recs };
}

/** The command line, checked (it runs nothing): { tryout, out, seed0, trials, samples }. */
export function argsOf(argv) {
    const got = new Map(), flags = new Set();
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--registered" || a === "--tryout") { if (flags.has(a)) throw new Error(`flyDayPlumeRun: ${a} twice`); flags.add(a); continue; }
        if (!["--out", "--trials", "--samples"].includes(a)) throw new Error(`flyDayPlumeRun: unknown argument ${a}`);
        if (got.has(a) || i + 1 >= argv.length || argv[i + 1].startsWith("--")) throw new Error(`flyDayPlumeRun: ${a} takes one value, once`);
        got.set(a, argv[++i]);
    }
    const tryout = flags.has("--tryout");
    if (flags.size !== 1) throw new Error("flyDayPlumeRun: --registered or --tryout, one of them");
    if (!got.has("--out")) throw new Error("flyDayPlumeRun: --out <file>");
    if (!tryout && (got.has("--trials") || got.has("--samples"))) throw new Error("flyDayPlumeRun: the registered run is 20.2's: 2000 trials of 3600 samples");
    const trials = tryout ? Number(got.get("--trials") ?? 200) : X.trials.n, samples = tryout ? Number(got.get("--samples") ?? X.trials.samples) : X.trials.samples;
    if (!Number.isInteger(trials) || trials < 1 || !Number.isInteger(samples) || samples < 1 || samples > COPY.frames) throw new Error(`flyDayPlumeRun: --trials is a whole number from 1, and --samples one from 1 to ${COPY.frames}`);
    return { tryout, out: got.get("--out"), seed0: tryout ? X.trySeed0 : X.seed0, trials, samples };
}
/** The run file: 11a's fields for its body, the copy's sizes and sha256s, and the walks. */
export function fileOf({ tryout, seed0, trials, samples }, { gzip, unpacked, stats, body, walks, extra = {} }) {
    return { round: X.round, stage: "11b", section: X.registration.section, registration: X.registration, path: "node", tryout, copy: { file: COPY.file, gzip, unpacked },
        seeds: { seed0, trials }, samples, scoreAt: P.PLUME.scoreAt, plume: { kind: "copy", stats }, ...body, walks, ...extra };
}

function main() {
    const A = argsOf(process.argv.slice(2)), log = (m) => process.stderr.write(`${m}\n`);
    if (existsSync(path.resolve(A.out))) throw new Error(`flyDayPlumeRun: ${A.out} exists; a run file is not overwritten`);
    const t0 = Date.now(), before = os.loadavg(), modules = modulesOf(["tools/flyDayPlumeRun.mjs"]), { plume, gzip, unpacked } = loadCopy(), loadMs = Date.now() - t0;
    log(`the copy: checked and unpacked in ${loadMs} ms`);
    const { body, walks } = runNode(plume, { seeds: seedsOf(A.seed0, A.trials), samples: A.samples, walks: D.runWalks(A.tryout), log });
    const git = (a) => { try { return execFileSync("git", a, { cwd: ENG, encoding: "utf8" }).trim(); } catch { return null; } };
    const run = fileOf(A, { gzip, unpacked, stats: P.plumeStats(plume), body, walks, extra: { modules, loadMs, runMs: Date.now() - t0, machine: { cores: os.cpus().length, load: { before, after: os.loadavg() } },
        node: process.version, commit: git(["rev-parse", "HEAD"]), dirty: !!git(["status", "--porcelain"]) } });
    writeFileSync(path.resolve(A.out), JSON.stringify(run) + "\n", { flag: "wx" });
    console.log(`[flyDayPlumeRun] wrote ${A.out}: ${A.trials} trials of each of five conditions and ${walks.length} walks in ${run.runMs} ms${A.tryout ? " (TRYOUT: not the registered run)" : ""}; no row is printed here `
        + "(tools/flyDayStage11bAgg.mjs reads it with the page's file)");
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
