#!/usr/bin/env node
// WebGLEngine/tools/flyPlumeRun.mjs -- stage 11a's run (brain/FLY_DAY_DEMO_WIP.md 19.5).
//   node tools/flyPlumeRun.mjs --plume <dir> --registered --out brain/flyDay-stage11a.node.json   (the deposit's file only: 19.8)
//   node tools/flyPlumeRun.mjs --plume <dir> | --synth  --tryout [--trials n] [--samples n] --out <file>
// --plume <dir>: tools/plumeToRaw.py's directory (header.json and plume.raw; the raw file's sha256 is checked against the header). --synth: the gate's synthetic plume (try-outs only).
// Every condition (FULL, NO-ODOUR, WIND-OFF, ON×0, OFF×0) runs the same seeds: the registered 2000 from 770000001, or the try-outs' from 870000001. The run file holds each trial's summary, FULL's
// ON and OFF by distance from the midline, the first 10 FULL trials whole, the plume's header and statistics, and the run's time. It prints no row: the reader (tools/flyDayStage11aAgg.mjs) does.
"use strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { closeSync, existsSync, fstatSync, openSync, readFileSync, readSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as P from "../brain/flyPlume.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** Throws unless the header is of the deposit's file, by its size and sha256, read as 19.8 reads it: /dataset2, stored (3600, 406, 216), each frame's rows and columns swapped. */
export function depositOnly(header) {
    const d = P.PLUME.file.deposit, s = header.storedShape;
    if (header.sourceSha256 !== d.sha256 || header.sourceBytes !== d.bytes) throw new Error(`flyPlumeRun: the registered run reads the deposit's file only, ${d.name} (19.8), not ${header.source}`);
    if (header.dataset !== d.dataset || header.swapped !== true || !Array.isArray(s) || s.length !== 3 || s.some((v, i) => v !== d.h5pyShape[i]))
        throw new Error(`flyPlumeRun: the deposit's file is not read as 19.8 reads it: ${header.dataset} stored ${s}, swapped ${header.swapped}`);
}
/** tools/plumeToRaw.py's directory as a plume: { header, plume }. The header must give the code's extents (or `shape`, the gate's small files'), and the raw file its size and sha256; a registered
 *  run's header must also be the deposit's (depositOnly). */
export function loadPlume(dir, { shape = P.PLUME.file.h5pyShape, registered = false } = {}) {
    const header = JSON.parse(readFileSync(join(dir, "header.json"), "utf8")), S = shape;
    if (!Array.isArray(header.shape) || header.shape.length !== 3 || header.shape.some((v, i) => v !== S[i])) throw new Error(`flyPlumeRun.loadPlume: the header's shape is ${header.shape}, not ${S}`);
    if (header.dtype !== "float32" && header.dtype !== "float64") throw new Error(`flyPlumeRun.loadPlume: the header's dtype is ${header.dtype}`);
    if (header.testShape && S === P.PLUME.file.h5pyShape) throw new Error("flyPlumeRun.loadPlume: the header is a test file's (--shape)");
    if (registered) depositOnly(header);
    const width = header.dtype === "float32" ? 4 : 8, n = S[0] * S[1] * S[2], fd = openSync(join(dir, header.raw), "r");
    try {
        if (fstatSync(fd).size !== n * width || header.rawBytes !== n * width) throw new Error("flyPlumeRun.loadPlume: the raw file is not the header's size");
        const ab = new ArrayBuffer(n * width), u8 = new Uint8Array(ab), h = createHash("sha256"), CH = 1 << 26;
        for (let off = 0; off < u8.length; ) { const got = readSync(fd, u8, off, Math.min(CH, u8.length - off), off); if (got <= 0) throw new Error("flyPlumeRun.loadPlume: the raw file ended early"); h.update(u8.subarray(off, off + got)); off += got; }
        const sha = h.digest("hex");
        if (sha !== header.rawSha256) throw new Error(`flyPlumeRun.loadPlume: the raw file's sha256 is ${sha}, not the header's ${header.rawSha256}`);
        const little = new Uint8Array(new Uint16Array([1]).buffer)[0] === 1;
        if (!little) throw new Error("flyPlumeRun.loadPlume: this machine is big-endian, and the raw file is little-endian");
        return { header, plume: P.arrayPlume(width === 4 ? new Float32Array(ab) : new Float64Array(ab), { frames: S[0], cols: S[1], rows: S[2] }) };
    } finally { closeSync(fd); }
}

const fix = (a) => Array.from(a, (v) => Number(v.toPrecision(9)));
/** The seeds seed0, seed0 + 1, ..., `trials` of them (each a whole number 0 .. 2^32 - 1). */
export function seedsOf(seed0, trials) {
    if (!Number.isInteger(seed0) || !Number.isInteger(trials) || trials < 1 || seed0 < 0 || seed0 + trials - 1 > 0xffffffff) throw new Error(`flyPlumeRun.seedsOf: ${trials} seeds from ${seed0}`);
    return Array.from({ length: trials }, (_, k) => seed0 + k);
}
/** Every condition on `seeds` (the same seeds for each), `samples` long, on `plume`: the run file's body. */
export function runAll(plume, { seeds, samples, whole = P.PLUME.whole, log = () => {} }) {
    const conditions = {}, bins = P.midlineBins(), wholeTrials = [], trials = seeds.length;
    for (const cond of P.PLUME.conditions) {
        const t0 = Date.now(), list = [];
        for (let k = 0; k < trials; k++) {
            const keep = cond === "FULL" && k < whole, r = P.runTrial(seeds[k], { plume, cond, samples, trace: keep, onSample: cond === "FULL" ? bins.add : null });
            if (keep) wholeTrials.push({ seed: r.seed, x: fix(r.trace.x), y: fix(r.trace.y), odour: fix(r.trace.odour), on: fix(r.trace.on), off: fix(r.trace.off), turn: Array.from(r.trace.turn).join("") });
            const { trace, ...s } = r;
            list.push(s);
        }
        conditions[cond] = { trials: list, ms: Date.now() - t0 };
        log(`${cond}: ${trials} trials in ${Date.now() - t0} ms`);
    }
    return { conditions, bins: bins.result(), whole: wholeTrials };
}

/** The command line, checked (it runs nothing): { registered, synth, dir, out, seed0, trials, samples }. The registered run takes --plume <dir> and --out only. */
export function argsOf(argv) {
    const known = new Set(["--registered", "--tryout", "--synth", "--plume", "--out", "--trials", "--samples"]), withValue = new Set(["--plume", "--out", "--trials", "--samples"]);
    for (let i = 0; i < argv.length; i++) {
        if (!known.has(argv[i])) throw new Error(`flyPlumeRun: unknown argument ${argv[i]}`);
        if (withValue.has(argv[i])) { if (i + 1 >= argv.length || argv[i + 1].startsWith("--")) throw new Error(`flyPlumeRun: ${argv[i]} needs a value`); i++; }
    }
    const arg = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; }, has = (name) => argv.includes(name);
    const registered = has("--registered"), tryout = has("--tryout"), synth = has("--synth"), dir = arg("--plume"), out = arg("--out");
    if (registered === tryout) throw new Error("flyPlumeRun: --registered or --tryout");
    if (!out) throw new Error("flyPlumeRun: --out <file>");
    if (registered && (synth || !dir || arg("--trials") !== undefined || arg("--samples") !== undefined)) throw new Error("flyPlumeRun: the registered run takes --plume <dir> and nothing else (19.2)");
    if (synth === !!dir) throw new Error("flyPlumeRun: --plume <dir> or --synth, not both");
    const seed0 = registered ? P.PLUME.seed0 : P.PLUME.tryoutSeed0, trials = registered ? P.PLUME.trials : Number(arg("--trials") || 200), samples = registered ? P.PLUME.samples : Number(arg("--samples") || P.PLUME.samples);
    if (!Number.isInteger(trials) || trials < 1 || !Number.isInteger(samples) || samples < 1) throw new Error("flyPlumeRun: --trials and --samples are whole numbers from 1");
    return { registered, synth, dir, out, seed0, trials, samples };
}

function main() {
    const { registered, synth, dir, out, seed0, trials, samples } = argsOf(process.argv.slice(2));
    if (existsSync(resolve(out))) throw new Error(`flyPlumeRun: ${out} exists; a run file is not overwritten`);
    const t0 = Date.now(), log = (m) => process.stderr.write(`${m}\n`);
    let header = null, plume;
    if (synth) plume = P.synthPlume(samples);
    else { const L = loadPlume(resolve(dir), { registered }); header = L.header; plume = L.plume; }
    const loadMs = Date.now() - t0, stats = P.plumeStats(plume);
    log(`plume: ${synth ? "synthetic" : header.source} in ${loadMs} ms`);
    const body = runAll(plume, { seeds: seedsOf(seed0, trials), samples, log });
    const git = (a) => { try { return execFileSync("git", a, { cwd: ROOT, encoding: "utf8" }).trim(); } catch { return null; } };
    const run = {
        stage: "11a", kind: registered ? "registered" : "tryout", note: `${P.PLUME.note} section ${P.PLUME.section} (registered at ${P.PLUME.registeredAt}, amended in ${P.PLUME.amendedIn} at ${P.PLUME.amendedAt})`,
        seeds: { seed0, trials }, samples, scoreAt: P.PLUME.scoreAt, plume: { kind: synth ? "synth" : "measured", header, stats },
        ...body, loadMs, runMs: Date.now() - t0, node: process.version, commit: git(["rev-parse", "HEAD"]), dirty: !!git(["status", "--porcelain"]),
    };
    writeFileSync(resolve(out), JSON.stringify(run) + "\n");
    log(`wrote ${out} in ${run.runMs} ms (commit ${run.commit ? run.commit.slice(0, 9) : "?"}${run.dirty ? ", tree not clean" : ""})`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
