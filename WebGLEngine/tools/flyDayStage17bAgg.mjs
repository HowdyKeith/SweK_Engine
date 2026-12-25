#!/usr/bin/env node
// WebGLEngine/tools/flyDayStage17bAgg.mjs -- UNNUMBERED. THE ONE READER of stage 17b's run (section 30: 30.3's two rows, 30.4's forecasts, 30.10's build choices, 30.11's build).
//
// Reads the run file tools/flyWindWalkRun.mjs wrote, which is committed unread. The SHAPE comes first: the file is 30.10's run, whole, on the committed plume copy, from the modules that are on disk now, and its
// told walks are the walks 11b ran on the same seeds (committed, and read in 20.8). WHAT IS EXPECTED COMES FROM THE REGISTRATION (WANT), NEVER FROM THE FILE BEING CHECKED. If any check misses, nothing else is
// read, nothing is scored, and the exit code is 1. Then 30.3's two rows at the scored σ, their Brier, and what is reported but never scored.
//
//   node tools/flyDayStage17bAgg.mjs                       (brain/flyDay-stage17b.run.json)
//   node tools/flyDayStage17bAgg.mjs --run /tmp/x.json
"use strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { COPY } from "../brain/flyPlumeCopy.mjs";
import * as W from "../brain/flyWindWalk.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), S = W.SENSE;
const sha256 = (b) => createHash("sha256").update(b).digest("hex");
/** The registered run: 30.10's trials, samples and σ, 11b's committed file, and the files a run of this stage cannot do without. */
export const WANT = Object.freeze({
    file: "brain/flyDay-stage17b.run.json", trials: S.trials, samples: S.samples, noises: Object.freeze([S.noise, S.reportedNoise]), told11b: S.told11b,
    modules: Object.freeze(["tools/flyWindWalkRun.mjs", "tools/flyPlumeCopy.mjs", "brain/flyWindWalk.mjs", "brain/flyPlume.mjs", "brain/fixedMath.mjs", "brain/flyPlumeCopy.mjs", COPY.file]),
});

/** The command line: { run }. */
export function argsOf(argv) {
    if (argv.length === 0) return { run: WANT.file };
    if (argv.length !== 2 || argv[0] !== "--run" || argv[1].startsWith("--")) throw new Error("usage: node tools/flyDayStage17bAgg.mjs [--run <file>]");
    return { run: argv[1] };
}

/** The shape checks: [{ name, held, detail }]. `held11b` is 11b's node file and `sha11b` its bytes' sha256; `read(path from the engine's root)` gives a file's bytes. */
export function shapeOf(run, { held11b, sha11b, read, want = WANT }) {
    const out = [], add = (name, held, detail) => out.push({ name, held: !!held, detail }), r = run || {};
    const bad = W.runShapeOk(run, { trials: want.trials, samples: want.samples, noises: [...want.noises] });
    add("the file is this stage's", r.stage === S.stage && r.section === S.section && r.name === S.name, `${r.name}, stage ${r.stage}, section ${r.section}`);
    add("it was run from the registration", r.registeredAt === S.registeredAt, `${r.registeredAt} (30.10 is ${S.registeredAt})`);
    add("it is the registered run, not a try-out", r.tryout === false, r.tryout ? "A TRY-OUT" : r.tryout === false ? "registered" : "it does not say");
    add("every registered trial is there, whole and in order", bad.length === 0, bad.length ? `${bad.length} wrong: ${bad.slice(0, 3).join("; ")}` : `${want.trials} trials of ${want.samples} samples at σ ${want.noises.join(" and ")}`);
    add("the sense is 30.2's", r.antennaDeg === S.antennaDeg && r.speed === S.speed && r.noiseSeedStep === S.noiseSeedStep && r.upwindDeg === S.upwindDeg, `±${r.antennaDeg}°, speed ${r.speed}, noise stream +${r.noiseSeedStep}, upwind ${r.upwindDeg}°`);
    const c = r.copy || {};
    add("the plume is the committed copy", c.file === COPY.file && c.gzip && c.gzip.sha256 === COPY.gzip.sha256 && c.unpacked && c.unpacked.sha256 === COPY.unpacked.sha256, `${c.file}`);
    const mods = r.modules || {}, gone = want.modules.filter((m) => !mods[m]), moved = Object.keys(mods).filter((m) => { try { return sha256(read(m)) !== mods[m]; } catch { return true; } });
    add("every file the run needs is recorded", gone.length === 0, gone.length ? `not recorded: ${gone.join(", ")}` : `${Object.keys(mods).length} files recorded, the ${want.modules.length} needed among them`);
    add("those files are the ones on disk now", moved.length === 0, moved.length ? `changed since the run: ${moved.join(", ")}` : "every hash is the run's");
    const theirs = sha11b === want.told11b.sha256 && held11b ? held11b.conditions[S.cond].trials : [], ours = Array.isArray(r.trials) ? r.trials : [];
    const same = ours.filter((t, k) => t && t.told && theirs[k] && t.seed === theirs[k].seed && t.told.found === (theirs[k].found <= want.samples ? theirs[k].found : 0)).length;
    add("the told walks are the walks 11b ran", theirs.length > 0 && ours.length === theirs.length && same === ours.length, sha11b === want.told11b.sha256 ? `${same} of ${ours.length} found the source at 11b's own sample, or missed it as 11b's did` : `${want.told11b.file} is not the committed one`);
    return out;
}

/** The one reading: { lines, shapeHeld, rows, brier }. rows and brier are null when a shape check misses. */
export function readStage17b({ run, bytes, held11b, sha11b, read, want = WANT, file = want.file }) {
    const L = [], ran = (run && run.ran) || {}, load = ran.load || {}, two = (v) => (Array.isArray(v) ? v[0].toFixed(2) : "-");
    L.push(`STAGE 17b, THE ONE READ -- ${file} (${bytes.length} bytes, sha256 ${sha256(bytes)})`);
    L.push(`  run ${ran.at} on node ${ran.node} in ${ran.seconds} s (load ${two(load.before)} before, ${two(load.after)} after)`);
    const shape = shapeOf(run, { held11b, sha11b, read, want }), held = shape.filter((c) => c.held).length;
    L.push("", `SHAPE: ${held} of ${shape.length} hold${held === shape.length ? "" : " -- SO NOTHING ELSE IS READ, AND NOTHING IS SCORED"}`);
    for (const c of shape) L.push(`  ${c.held ? "holds " : "MISSES"}  ${c.name}: ${c.detail}`);
    if (held !== shape.length) return { lines: L, shapeHeld: false, rows: null, brier: null };

    const rows = W.rowsOf(run, S.noise), brier = W.brierOf(rows);
    L.push("", `THE ROWS, at the scored σ = ${S.noise}`);
    for (const [name, came, why] of W.readingsOf(rows)) L.push(`  ${came ? "CAME" : "DID NOT COME"}  ${name}: ${why}`);
    L.push("", `BRIER ${brier.brier.toFixed(4)} over ${brier.n}: ${brier.terms.map((t) => `${t.row} ${t.forecast.toFixed(2)} ${t.held ? "came" : "missed"} (${t.term.toFixed(4)})`).join(", ")}`);

    L.push("", "REPORTED, never scored");
    const mean = (pick) => (run.trials.reduce((a, t) => a + pick(t), 0) / run.trials.length).toFixed(2);
    run.noises.forEach((noise, i) => {
        const x = W.rowsOf(run, noise), c = x.counts, p = W.pairedOf(c), sign = (v) => `${v > 0 ? "+" : ""}${v}`;
        L.push(`  σ = ${noise}${noise === S.noise ? " (the scored one)" : ` (reported only: ESTIMATE ${x.ESTIMATE ? "would have come" : "would have missed"}, FINDS ${x.FINDS ? "would have come" : "would have missed"})`}`);
        L.push(`    the error: mean ${c.mean.toFixed(3)}°, spread (root mean square) ${c.rms.toFixed(3)}°, worst ${c.worst.toFixed(2)}°, over ${c.errorN} samples`);
        L.push(`    the sensed wind speed: ${c.speed.toFixed(4)} on average (the wind's own is ${S.speed})`);
        L.push(`    found the source: sensed ${c.sensed}, told ${c.told}, of ${c.trials}; by seed, both ${c.both}, only the told ${c.toldOnly}, only the sensed ${c.sensedOnly}, neither ${c.neither}`);
        L.push(`    the sensed less the told, paired by seed: ${sign(p.diff)}, ${sign(p.points.toFixed(2))} points (95% interval ${p.lo.toFixed(2)} to ${p.hi.toFixed(2)})`);
        L.push(`    how far from the source the walks ended (the model walks on after it finds it): sensed ${mean((t) => t.sensed[i].left)} cm, told ${mean((t) => t.told.left)} cm on average`);
    });
    return { lines: L, shapeHeld: true, rows, brier };
}

/** The command: reads the run, 11b's committed file and the modules through `read`, says every line to `log`, and returns the exit code. The gate hands it made-up files. */
export function main(argv, { read = (rel) => readFileSync(path.resolve(ENG, rel)), log = (s) => console.log(s), want = WANT } = {}) {
    const a = argsOf(argv), bytes = read(a.run), b11 = read(want.told11b.file);
    const r = readStage17b({ run: JSON.parse(bytes.toString("utf8")), bytes, held11b: JSON.parse(b11.toString("utf8")), sha11b: sha256(b11), read, want, file: a.run });
    for (const l of r.lines) log(l);
    return r.shapeHeld ? 0 : 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { try { process.exitCode = main(process.argv.slice(2)); } catch (e) { console.error(String((e && e.message) || e)); process.exitCode = 2; } }
