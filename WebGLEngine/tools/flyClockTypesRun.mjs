// WebGLEngine/tools/flyClockTypesRun.mjs -- STAGE 20g (brain/FLY_DAY_DEMO_WIP.md section 52): runs the dose test and reads it, once.
// --run writes brain/flyDay-stage20g.run.json: 816 hours at days 18 to 23, seeds 432 to 575, which no stage has run. Seven arms over ONE set of days -- the clock's day over a 4.0 mV tone; the full twelve of section 51 RE-RUN here rather than
// carried over; DN1pA alone (8); DN1pB alone (4); DN1a alone (4, glutamatergic, DN1pB's count); a flat control; the tone alone. --read prints the fourteen rows of 52.4, the claim, the Brier score and every arm's paired night rise and depth loss,
// day for day against the same six clock-arm days. --smoke runs one hour of each arm and writes where --out says.
// Run: node tools/flyClockTypesRun.mjs --run --graph <file> [--workers 3]      about 2 hours 45 minutes on three workers
//      node tools/flyClockTypesRun.mjs --read
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import * as T from "../brain/flyTaste.mjs";
import { CLOCK, OSC, waveOf, periodOf, pnOf, groupsOf } from "../brain/flyClock.mjs";
import { SHAPE, groupMv } from "../brain/flyClockShape.mjs";
import { OUT, readOutOf } from "../brain/flyClockOut.mjs";
import { DAY } from "../brain/flyClockDay.mjs";
import { TYPES, armsOf, cutArms, planOf, cutSize, typesTrial, pairedOf, agreementOf, windowsOf, score, brierOf } from "../brain/flyClockTypes.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), RUN = path.join(ENG, TYPES.run);
const arg = (k, d = null) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };

if (!isMainThread) {
    const net = T.graphOf(workerData.graph);
    const groups = groupsOf(JSON.parse(workerData.circuit), net.ids), readOut = readOutOf(JSON.parse(workerData.readout), net.ids), wave = waveOf();
    parentPort.on("message", (job) => {
        if (job === null) return void process.exit(0);
        const t0 = Date.now();
        const r = typesTrial(net, groups, readOut, { wave, arm: job.arm, h: job.h, m: workerData.m }, job.seed);
        parentPort.postMessage({ ...job, ...r, secs: (Date.now() - t0) / 1000 });
    });
    parentPort.postMessage("ready");
} else if (process.argv.includes("--run")) {
    const graphFile = arg("--graph");
    if (!graphFile) throw new Error("flyClockTypesRun: --graph <file> is needed");
    const smoke = process.argv.includes("--smoke");
    const circuit = fs.readFileSync(path.join(ENG, "vendor/male-cns/clock-circuit.json"), "utf8");
    const readout = fs.readFileSync(path.join(ENG, "vendor/male-cns/readout-cells.json"), "utf8");
    const taste = JSON.parse(fs.readFileSync(path.join(ENG, "vendor/male-cns/taste-circuit.json"), "utf8"));
    const m = 1 / taste.scale.k, readFile = JSON.parse(readout);
    const bytes = fs.readFileSync(graphFile), graph = new SharedArrayBuffer(bytes.length);
    new Uint8Array(graph).set(bytes);
    const jobs = planOf().filter((x) => !smoke || (x.day === TYPES.days[0] && x.h === 0)), want = jobs.length, done = [];
    const t0 = Date.now(), pool = [];
    for (let w = 0; w < Number(arg("--workers", "3")); w++) {
        const k = new Worker(fileURLToPath(import.meta.url), { workerData: { graph, circuit, readout, m } });
        pool.push(k);
        k.on("message", (msg) => {
            if (msg !== "ready") { done.push(msg); if (done.length % 24 === 0 || smoke) console.log(`${done.length} of ${want} hours, ${Math.round((Date.now() - t0) / 1000)} s`); }
            k.postMessage(jobs.shift() ?? null);
        });
    }
    await new Promise((res) => { const tick = setInterval(() => { if (done.length === want) { clearInterval(tick); res(); } }, 500); });
    for (const k of pool) await k.terminate().catch(() => {});
    const arms = {};
    for (const a of armsOf()) arms[a] = Array.from({ length: TYPES.armDays[a] }, () => Array.from({ length: CLOCK.hours }, () => null));
    for (const r of done) arms[r.arm][TYPES.days.indexOf(r.day)][r.h] = { h: r.h, seed: r.seed, spikes: r.spikes, fired: r.fired, finite: r.finite, hz: r.hz, secs: r.secs };
    const wave = waveOf(), mv = {};
    for (const g of [...Object.keys(SHAPE.peak), ...SHAPE.flat]) mv[g] = Array.from({ length: CLOCK.hours }, (_, h) => Number(groupMv(wave, g, h).toFixed(3)));
    const doc = {
        section: TYPES.section, wrote: new Date().toISOString().slice(0, 10),
        code: { file: "brain/flyClockTypes.mjs", sha256: createHash("sha256").update(fs.readFileSync(path.join(ENG, "brain/flyClockTypes.mjs"))).digest("hex") },
        graph: taste.graph.sha256, circuit: JSON.parse(circuit).sources, readoutSources: readFile.sources,
        cells: { ...CLOCK.counts }, readout: { ...readFile.counts }, k: taste.scale.k, tone: OUT.tone,
        days: [...TYPES.days], armDays: { ...TYPES.armDays }, silence: JSON.parse(JSON.stringify(TYPES.silence)), cutSizes: Object.fromEntries(armsOf().map((a) => [a, cutSize(a)])),
        band: { lo: SHAPE.mv.lo, hi: SHAPE.mv.hi, mid: SHAPE.mid, jitter: SHAPE.jitter, salt: SHAPE.salt },
        phases: { ...SHAPE.peak }, flat: [...SHAPE.flat], osc: { params: { ...OSC }, period: Number(periodOf(pnOf(OSC)).period.toFixed(3)) },
        mv, arms, seconds: Math.round((Date.now() - t0) / 1000),
    };
    const where = smoke ? arg("--out", "/tmp/smoke-stage20g.json") : RUN;
    fs.writeFileSync(where, JSON.stringify(doc, null, 1) + "\n");
    console.log(`written: ${done.length} hours, ${doc.seconds} s, to ${where}`);
} else if (process.argv.includes("--read")) {
    const run = JSON.parse(fs.readFileSync(RUN, "utf8")), s = score(run);
    for (const [k, r] of Object.entries(s.rows)) console.log(`${k.padEnd(23)} ${(r.held === null ? "NOT WEIGHED" : r.held ? "CAME" : "MISSED").padEnd(11)} ${r.forecast.toFixed(2)} ${r.said}`);
    console.log(`THE NIGHT'S QUIET IS HELD BY THE DN1p CELLS TOGETHER AND BY NEITHER TYPE ALONE: ${s.claim} (forecast ${TYPES.forecast.CLAIM.toFixed(2)}); Brier ${brierOf(s).toFixed(4)}`);
    console.log(`\nZT         ${Array.from({ length: CLOCK.hours }, (_, h) => String(h).padStart(5)).join(" ")}`);
    for (const a of armsOf()) {
        const l = Array.from({ length: CLOCK.hours }, (_, h) => run.arms[a].reduce((x, d) => x + d[h].hz.DN, 0) / run.arms[a].length);
        console.log(`${(a + " DN").padEnd(10)} ${l.map((x) => x.toFixed(2).padStart(5)).join(" ")}`);
    }
    console.log("\nPAIRED, day for day against the SAME six clock-arm days -- differences in Hz a cell, never ratios:");
    for (const a of cutArms()) {
        const p = pairedOf(run.arms, a);
        console.log(`  ${a.padEnd(5)} ${String(run.cutSizes[a]).padStart(2)} cells (${run.silence[a].join(" and ")})`);
        console.log(`        night rise ${p.rises.map((x) => x.toFixed(2).padStart(6)).join(" ")}   ${p.rose} of ${p.days} up, median ${(p.medianRise ?? 0).toFixed(2)}`);
        console.log(`        depth loss ${p.losses.map((x) => x.toFixed(2).padStart(6)).join(" ")}   ${p.lost} of ${p.days} down, median ${(p.medianLoss ?? 0).toFixed(2)}`);
    }
    console.log("");
    for (const a of armsOf()) {
        const ag = agreementOf(run.arms[a]), w = windowsOf(run.arms[a]);
        console.log(`${a.padEnd(6)} agreement ${ag.mean === null ? " none" : ag.mean.toFixed(3).padStart(6)} over ${String(ag.pairs).padStart(2)} pairs; windows ${Object.keys(DAY.windows).map((k) => `${k} ${w[k].toFixed(2)}`).join(", ")}`);
    }
    console.log(`\nspikes an hour, the busiest of each arm: ${armsOf().map((a) => `${a} ${Math.max(...run.arms[a].flat().map((x) => x.spikes))}`).join("; ")}`);
    console.log(`the clock's own firing over the day, by arm: ${armsOf().map((a) => `${a} ${(run.arms[a].flat().reduce((x, y) => x + y.hz.CLOCK, 0) / run.arms[a].flat().length).toFixed(1)}`).join("; ")} Hz a cell`);
} else console.log("use --run --graph <file> [--workers 3] [--smoke --out <file>], or --read");
