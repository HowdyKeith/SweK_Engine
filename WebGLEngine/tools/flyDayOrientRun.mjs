// WebGLEngine/tools/flyDayOrientRun.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayCompass-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 9.
//
//   node tools/flyDayOrientRun.mjs --out <json path> [--workers 4] [--tryout]
//
// STAGE 2 ON THE ANSWER KEY'S PATH, IN NODE (section 9.3's rows S1, S2, O, R, R3, O_N, R_N, R3_N, L, G; C1 and T are the card's, tools/ship/flyDay.mjs --stage 2).
// For every registered fly (brain/flyDayCompass.FLIES: PLASTIC-1 to 4 with their committed weights, HAND, OFF, TOLD) and every registered life (DAY_ORIENT.lives, 520000001 + 7919 k):
//   abstract  homeEnv's own loop (flyDayCompass.abstractLife), the reference;
//   formula   the world's life code fed compassEnv's formula (flyDayCompass.runLife with no view): S1 needs it bit-equal to abstract;
//   far, near the world's life on the answer key's ring view (flyDayCompass.keyView), the landmarks at 300 and 20 cm.
// And S2: the ring view at the door (each life's first tick, FAR) against the formula. The committed weights are read from brain/flyCompassRound.jsonl, whose sha256 is checked as tools/ship/flyHome.mjs checks
// it, and decoded twice (paintingFly.unpackWeights and flyDayCompass.decodeWeights must agree). Writes the raw run and PRINTS NO ROW: tools/flyDayStage2Agg.mjs (committed before the run) reads it once.
// --tryout: two lives that are not registered (610000001 + 7919 k) and the flies PLASTIC-1 and OFF only: a check that the command works. The file says so, and the reader refuses it.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fork } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as W from "../brain/flyDayCompass.mjs";
import * as PF from "./ship/flyHome.mjs";
import { unpackWeights } from "./ship/paintingFly.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const TRYOUT = Object.freeze({ lives: Object.freeze([610000001, 610007920]), flies: Object.freeze(["PLASTIC-1", "OFF"]) });

/** { sha256, weights: { "PLASTIC-s": [3 numbers] } } of the committed compass round, or a throw. kit.read(rel) may be scripted. */
export function committedWeights(kit = {}) {
    const read = kit.read || ((rel) => fs.readFileSync(path.join(ENG, rel)));
    const compass = PF.fileOf(read(PF.COMPASS)), balanced = PF.fileOf(read(PF.BALANCED));
    if (compass.sha256 !== PF.COMPASS_SHA256) throw new Error(`flyDayOrientRun: ${PF.COMPASS} is not the committed file (sha256 ${compass.sha256.slice(0, 16)}...)`);
    const weights = {};
    for (const s of W.DAY_ORIENT.draws) {
        const r = PF.committed("PLASTIC", s, compass, balanced); if (!r) throw new Error(`flyDayOrientRun: PLASTIC draw ${s} is not in ${PF.COMPASS}`);
        const a = unpackWeights(r.weights), b = W.decodeWeights(r.weights);
        if (a.length !== 3 || b.length !== 3 || a.some((x, i) => !Object.is(x, b[i]))) throw new Error(`flyDayOrientRun: PLASTIC draw ${s}'s weights decode differently`);
        weights[`PLASTIC-${s}`] = Array.from(b);
    }
    return { file: PF.COMPASS, sha256: compass.sha256, weights };
}
/** The jobs of a run: every fly at every life, in fly-major order. */
export const jobsOf = (flies, lives) => flies.flatMap((fly) => lives.map((seed) => ({ fly, seed })));
/** One job: { fly, seed, abstract, formula, far, near }. kit.keyView: the pure gate's stand-in for flyDayCompass.keyView. */
export function runJob({ fly, seed }, weights, kit = {}) {
    const keyView = kit.keyView || W.keyView;
    const w = weights[fly] || null, told = W.toldOf(fly), marks = new W.OrientLife().reset(seed).marks, out = { fly, seed };
    out.abstract = W.abstractLife(W.flyOf(fly, w), seed, { told });
    out.formula = W.runLife({ seed, fly: W.flyOf(fly, w), told });
    for (const arm of W.DAY_ORIENT.arms) { const key = keyView(W.landmarksOf(marks, arm)); out[arm] = W.runLife({ seed, fly: W.flyOf(fly, w), view: (P) => key(P), told }); }
    return out;
}
/** S2 of one life: { seed, maxAbs, peak } at the door, FAR. */
export function s2Of(seed) {
    const life = new W.OrientLife().reset(seed), ring = W.keyView(W.landmarksOf(life.marks, "far"))(W.poseOf(life)), f = W.formulaRing(life.marks, life.th);
    return { seed, maxAbs: W.maxAbsDiff(ring, f), peak: Math.max(...f) };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const a = process.argv.slice(2);
    if (a[0] === "--worker") {
        const [w, k, tryout] = [Number(a[1]), Number(a[2]), a[3] === "1"], C = committedWeights();
        const jobs = tryout ? jobsOf(TRYOUT.flies, TRYOUT.lives) : jobsOf(W.FLIES, W.DAY_ORIENT.lives);
        jobs.forEach((j, i) => { if (i % k === w) process.send(runJob(j, C.weights)); });
        process.disconnect();
    } else {
        const opt = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : undefined; };
        const out = opt("--out"), workers = Number(opt("--workers") || Math.min(4, os.cpus().length)), tryout = a.includes("--tryout");
        if (!out || !(Number.isInteger(workers) && workers >= 1)) { console.error("usage: node tools/flyDayOrientRun.mjs --out <json path> [--workers N] [--tryout]"); process.exit(2); }
        const t0 = Date.now(), C = committedWeights(), self = fileURLToPath(import.meta.url);
        const lives = tryout ? TRYOUT.lives : W.DAY_ORIENT.lives, flies = tryout ? TRYOUT.flies : W.FLIES, jobs = jobsOf(flies, lives);
        const parts = await Promise.all(Array.from({ length: workers }, (_, w) => new Promise((resolve, reject) => {
            const ch = fork(self, ["--worker", String(w), String(workers), tryout ? "1" : "0"], { stdio: ["ignore", "ignore", "inherit", "ipc"] }), got = [];
            ch.on("message", (m) => got.push(m)); ch.on("error", reject); ch.on("exit", (code) => (code === 0 ? resolve(got) : reject(new Error(`worker ${w} exited ${code}`))));
        })));
        const byKey = new Map(parts.flat().map((r) => [r.fly + "/" + r.seed, r])), results = jobs.map((j) => byKey.get(j.fly + "/" + j.seed) || null);
        if (results.some((r) => !r)) { console.error("[flyDayOrientRun] a job came back missing"); process.exit(3); }
        const s2 = lives.map(s2Of);
        fs.writeFileSync(out, JSON.stringify({ round: "fly-day-stage2", section: W.DAY_ORIENT.section, path: "key", tryout, lives, flies, compass: { file: C.file, sha256: C.sha256 }, weights: C.weights, s2, results, workers, seconds: (Date.now() - t0) / 1000 }) + "\n");
        console.log(`[flyDayOrientRun] wrote ${out}: ${results.length} jobs${tryout ? " (TRYOUT: not the registered experiment)" : ""}; no row is printed here (tools/flyDayStage2Agg.mjs reads it)`);
    }
}
