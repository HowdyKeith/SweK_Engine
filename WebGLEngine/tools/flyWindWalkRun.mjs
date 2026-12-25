#!/usr/bin/env node
// WebGLEngine/tools/flyWindWalkRun.mjs -- UNNUMBERED. The run of stage 17b (section 30: the sense at dcfc7fdcb, what it left open at 01c9bb5c9), in node, on the committed plume copy.
//
// Walks each seed TWICE (30.10): once by 11a's own walker with the published wind table (told), once with the wind sense in its place (sensed), at each σ. Writes the run file RAW -- every trial's walks, each
// sensed walk's error as a count, a sum, a sum of squares and a worst, and nothing else. No row, no mean, no verdict: tools/flyDayStage17bAgg.mjs is the one reader. Nothing it prints is a result.
//
//   node tools/flyWindWalkRun.mjs --tryout --trials 20 --samples 600 --out /tmp/x.json      (the build's try-out, never scored)
//   node tools/flyWindWalkRun.mjs --registered --out brain/flyDay-stage17b.run.json          (30.10's 2,000 trials of 2,700 samples)
"use strict";
import { createHash } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { COPY } from "../brain/flyPlumeCopy.mjs";
import * as W from "../brain/flyWindWalk.mjs";
import { loadCopy } from "./flyPlumeCopy.mjs";
import { modulesOf } from "./flyDayPlumeRun.mjs";

const S = W.SENSE;
/** What the run hashes: this file and every module it imports, and theirs, with the plume's copy (tools/flyDayPlumeRun.modulesOf). */
export const ENTRY = Object.freeze(["tools/flyWindWalkRun.mjs"]);

/** The command line, checked (it runs nothing): { tryout, out, trials, samples, noises }. The registered run takes no other value: it is 30.10's. */
export function argsOf(argv) {
    const got = new Map(), flags = new Set();
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--registered" || a === "--tryout") { if (flags.has(a)) throw new Error(`flyWindWalkRun: ${a} twice`); flags.add(a); continue; }
        if (!["--out", "--trials", "--samples", "--noises"].includes(a)) throw new Error(`flyWindWalkRun: unknown argument ${a}`);
        if (got.has(a) || i + 1 >= argv.length || argv[i + 1].startsWith("--")) throw new Error(`flyWindWalkRun: ${a} takes one value, once`);
        got.set(a, argv[++i]);
    }
    const tryout = flags.has("--tryout");
    if (flags.size !== 1) throw new Error("flyWindWalkRun: --registered or --tryout, one of them");
    if (!got.has("--out")) throw new Error("flyWindWalkRun: --out <file>");
    if (!tryout && got.size > 1) throw new Error("flyWindWalkRun: the registered run is 30.10's: 2000 trials of 2700 samples at σ 0.2 and 0.4");
    const trials = Number(got.get("--trials") ?? (tryout ? 20 : S.trials)), samples = Number(got.get("--samples") ?? S.samples);
    const noises = got.has("--noises") ? got.get("--noises").split(",").map(Number) : [S.noise, S.reportedNoise];
    if (!Number.isInteger(trials) || trials < 1) throw new Error("flyWindWalkRun: --trials is a whole number from 1");
    if (!Number.isInteger(samples) || samples < 1 || samples > COPY.frames) throw new Error(`flyWindWalkRun: --samples is a whole number from 1 to ${COPY.frames}`);
    if (noises.some((v) => !Number.isFinite(v) || v < 0)) throw new Error("flyWindWalkRun: --noises is a comma-separated list of σ from 0");
    return { tryout, out: got.get("--out"), trials, samples, noises };
}

/** The run's trials: each seed walked once by the table and once at each σ (brain/flyWindWalk.walkPair). `log` is told only how many are done. */
export function runTrials(plume, { tryout, trials, samples, noises, log = () => {} }) {
    const out = [];
    for (let k = 0; k < trials; k++) {
        out.push(W.walkPair(W.trialSeed(k, { tryout }), { plume, samples, noises }));
        if ((k + 1) % 500 === 0 || k + 1 === trials) log(`  ${k + 1} of ${trials} trials`);
    }
    return out;
}

/** The run file (raw): what was run, the copy's and the modules' hashes, and the trials. */
export function fileOf({ tryout, trials, samples, noises }, { gzip, unpacked, modules, trialRecords, ran }) {
    return {
        stage: S.stage, section: S.section, name: S.name, registeredAt: S.registeredAt, path: "node", tryout,
        cond: S.cond, samples, noises, antennaDeg: S.antennaDeg, speed: S.speed, noiseSeedStep: S.noiseSeedStep, upwindDeg: S.upwindDeg,
        seeds: { seed0: tryout ? S.trySeed0 : S.seed0, trials },
        copy: { file: COPY.file, gzip, unpacked },
        modules, ran, trials: trialRecords,
    };
}

/** The command. The gate hands it a made-up plume and catches what it writes; the command line hands it nothing. */
export function main(argv, { load = loadCopy, modules = () => modulesOf([...ENTRY]), exists = existsSync, write = (f, text) => writeFileSync(f, text, { flag: "wx" }), log = (l) => console.log(l) } = {}) {
    const a = argsOf(argv), out = path.resolve(a.out);
    if (exists(out)) throw new Error(`flyWindWalkRun: ${a.out} is there already (a run is never written over)`);
    // the modules are hashed BEFORE the walks: the files that ran, not files changed while they ran
    const t0 = Date.now(), before = os.loadavg(), hashes = modules(), { plume, gzip, unpacked } = load();
    log(`${a.tryout ? "TRY-OUT" : "REGISTERED"}: ${a.trials} trials of ${a.samples} samples in ${COPY.file}, told then sensed at σ ${a.noises.join(" and ")}`);
    const trialRecords = runTrials(plume, { ...a, log });
    const ran = { at: new Date().toISOString(), node: process.version, seconds: (Date.now() - t0) / 1000, cores: os.cpus().length, load: { before, after: os.loadavg() } };
    const text = `${JSON.stringify(fileOf(a, { gzip, unpacked, modules: hashes, trialRecords, ran }))}\n`;
    write(out, text);
    log(`wrote ${a.out} (${Buffer.byteLength(text)} bytes, sha256 ${createHash("sha256").update(text).digest("hex")}) in ${ran.seconds.toFixed(1)} s`);
    log("NOT READ: tools/flyDayStage17bAgg.mjs is the one reader, after this file is committed.");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { try { main(process.argv.slice(2)); } catch (e) { console.error(String((e && e.message) || e)); process.exit(2); } }
