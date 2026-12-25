#!/usr/bin/env node
// WebGLEngine/tools/plumeOctaveRef.mjs -- stage 11a's Octave cross-check (brain/FLY_DAY_DEMO_WIP.md 19.5).
//   node tools/plumeOctaveRef.mjs [--out brain/flyPlume-octave-ref.json] [--trials 20] [--samples 900]
// Runs the port (brain/flyPlume.mjs) on try-out seeds 870000001 + k on the synthetic plume, keeping every draw it makes; feeds those draws to my Octave transcription of the model's loop
// (tools/plumeOctaveRef.m); compares the two; and writes Octave's trajectories and turns as the gate's fixture. Needs octave-cli. The gate (tools/ship/flyPlume-selfcheck.mjs) reads the fixture
// and does not need Octave.
"use strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as F from "../brain/fixedMath.mjs";
import * as P from "../brain/flyPlume.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, "..");
const arg = (name, dflt) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : dflt; };
const out = resolve(ROOT, arg("--out", "brain/flyPlume-octave-ref.json")), trials = Number(arg("--trials", 20)), samples = Number(arg("--samples", 900));
if (!Number.isInteger(trials) || trials < 2 || !Number.isInteger(samples) || samples < 2) throw new Error("plumeOctaveRef: --trials and --samples are whole numbers from 2");

// the port, keeping its draws
const plume = P.synthPlume(samples), seeds = Array.from({ length: trials }, (_, k) => P.PLUME.tryoutSeed0 + k), js = [], draws = [];
for (const seed of seeds) {
    const rec = F.recordingStream(seed), r = P.runTrial(seed, { plume, samples, draws: rec, trace: true });
    if (rec.kept.length !== 3 + 3 * samples) throw new Error(`plumeOctaveRef: seed ${seed} drew ${rec.kept.length} values, not ${3 + 3 * samples}`);
    const again = P.runTrial(seed, { plume, samples, trace: true });   // the stream itself gives the same trial
    if (!again.trace.x.every((v, i) => v === r.trace.x[i]) || !again.trace.y.every((v, i) => v === r.trace.y[i])) throw new Error(`plumeOctaveRef: seed ${seed}: the recorded run is not the stream's`);
    js.push(r); draws.push(rec.kept);
}
const flat = new Float64Array(2 + trials * (3 + 3 * samples));
flat[0] = trials; flat[1] = samples;
draws.forEach((d, k) => flat.set(d, 2 + k * (3 + 3 * samples)));
const tmp = mkdtempSync(join(process.env.TMPDIR || tmpdir(), "plumeOct-")), drawsFile = join(tmp, "draws.bin"), outFile = join(tmp, "out.bin");
writeFileSync(drawsFile, Buffer.from(flat.buffer));
const drawsSha = createHash("sha256").update(Buffer.from(flat.buffer)).digest("hex");

// Octave
const version = execFileSync("octave-cli", ["--no-gui", "--quiet", "--eval", "printf('%s', version())"], { encoding: "utf8" }).trim();
const t0 = Date.now();
execFileSync("octave-cli", ["--no-gui", "--quiet", "--eval", `addpath('${HERE}'); plumeOctaveRef('${drawsFile}', '${outFile}')`], { stdio: ["ignore", "inherit", "inherit"] });
const octMs = Date.now() - t0, buf = readFileSync(outFile), o = new Float64Array(buf.buffer, buf.byteOffset, buf.byteLength / 8);
rmSync(tmp, { recursive: true, force: true });
if (o[0] !== trials || o[1] !== samples || o.length !== 2 + 4 * trials * samples) throw new Error("plumeOctaveRef: Octave's output is not the size asked for");
const part = (q, k) => o.subarray(2 + q * trials * samples + k * samples, 2 + q * trials * samples + (k + 1) * samples);   // q: 0 x, 1 y, 2 turn, 3 odor; column k is trial k

// the comparison
let maxDx = 0, maxDy = 0, maxDodour = 0, turnsDiffer = 0, firstDiverge = null;
const fx = [], fy = [], fturn = [];
js.forEach((r, k) => {
    const ox = part(0, k), oy = part(1, k), ot = part(2, k), od = part(3, k);
    for (let i = 0; i < samples; i++) {
        const dx = Math.abs(ox[i] - r.trace.x[i]), dy = Math.abs(oy[i] - r.trace.y[i]);
        maxDx = Math.max(maxDx, dx); maxDy = Math.max(maxDy, dy); maxDodour = Math.max(maxDodour, Math.abs(od[i] - r.trace.odour[i]));
        if (ot[i] !== r.trace.turn[i]) turnsDiffer++;
        if (firstDiverge === null && (dx > 1e-9 || dy > 1e-9)) firstDiverge = { trial: k, sample: i + 1, dx, dy };
    }
    fx.push(Array.from(ox)); fy.push(Array.from(oy)); fturn.push(Array.from(ot, (v) => (v ? "1" : "0")).join(""));
});
// the samples whose lookup fell inside the frame on a NaN (each must have read 0 on both sides)
let nanHits = 0, nanNotZero = 0;
js.forEach((r, k) => { const od = part(3, k); for (let i = 0; i < samples; i++) {
    const xi = P.roundM(10 * r.trace.x[i] / 0.74) + 108, yi = -P.roundM(10 * r.trace.y[i] / 0.74) + 1;
    if (xi >= 1 && xi <= 216 && yi >= 1 && yi <= 406 && Number.isNaN(P.synthAt(yi, xi, i + 1))) { nanHits++; if (od[i] !== 0 || r.trace.odour[i] !== 0) nanNotZero++; }
} });
const summary = { trials, samples, maxDx, maxDy, maxDodour, turnsDiffer, firstDiverge, nanSamples: nanHits, nanNotZero, octaveMs: octMs };
console.log(JSON.stringify(summary));
writeFileSync(out, JSON.stringify({
    note: "brain/FLY_DAY_DEMO_WIP.md 19.5: Octave's run of tools/plumeOctaveRef.m (my transcription of navigation_model_vec.m's loop) on the synthetic plume, fed the port's draws on these seeds.",
    octave: version, seeds, samples, plume: "synthAt", drawsSha256: drawsSha, check: summary, x: fx, y: fy, turn: fturn,
}) + "\n");
console.log(`wrote ${out}`);
