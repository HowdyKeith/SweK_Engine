// WebGLEngine/tools/flyClockOutRun.mjs -- STAGE 20c (brain/FLY_DAY_DEMO_WIP.md section 48): runs the clock's read-out and reads it, once.
// --run writes brain/flyDay-stage20c.run.json: 288 hours (four arms of three days of twenty-four) of his whole nervous system, each an hour of the clock's day over a 4.0 mV tone, with the read-outs' rates.
// --read prints the nine rows of 48.4, the claim and the Brier score, and nothing else. The run is committed before it is read.
// Workers share one copy of the graph through a SharedArrayBuffer; the module is imported once at start, so a later edit cannot change a running trial.
// Run: node tools/flyClockOutRun.mjs --run --graph <file> [--workers 3]      about 70 minutes on three workers
//      node tools/flyClockOutRun.mjs --read
"use strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import * as T from "../brain/flyTaste.mjs";
import { CLOCK, OSC, waveOf, periodOf, pnOf } from "../brain/flyClock.mjs";
import { SHAPE, groupMv } from "../brain/flyClockShape.mjs";
import { groupsOf } from "../brain/flyClock.mjs";
import { OUT, readOutOf, outTrial, planOf, score, brierOf } from "../brain/flyClockOut.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..");
const RUN = path.join(ENG, OUT.run);

function graphOf(file) {
    const b = fs.readFileSync(file), sab = new SharedArrayBuffer(b.length);
    new Uint8Array(sab).set(b);
    return sab;
}

if (!isMainThread) {
    const net = T.graphOf(workerData.graph);
    const circuit = JSON.parse(workerData.circuit), readFile = JSON.parse(workerData.readout);
    const groups = groupsOf(circuit, net.ids), readOut = readOutOf(readFile, net.ids), wave = waveOf();
    parentPort.on("message", (job) => {
        if (job === null) return void process.exit(0);
        const t0 = Date.now();
        const r = outTrial(net, groups, readOut, { wave, arm: job.arm, h: job.h, m: workerData.m }, job.seed);
        parentPort.postMessage({ ...job, ...r, secs: (Date.now() - t0) / 1000 });
    });
    parentPort.postMessage("ready");
} else {
    const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
    if (process.argv.includes("--run")) {
        const graphFile = arg("--graph");
        if (!graphFile) throw new Error("flyClockOutRun: --graph <file> is needed");
        const workers = Number(arg("--workers", "3"));
        const circuitText = fs.readFileSync(path.join(ENG, "vendor/male-cns/clock-circuit.json"), "utf8");
        const readoutText = fs.readFileSync(path.join(ENG, "vendor/male-cns/readout-cells.json"), "utf8");
        const taste = JSON.parse(fs.readFileSync(path.join(ENG, "vendor/male-cns/taste-circuit.json"), "utf8"));
        const m = 1 / taste.scale.k, graph = graphOf(graphFile);
        const net = T.graphOf(graph), readFile = JSON.parse(readoutText);
        const readOut = readOutOf(readFile, net.ids), wave = waveOf();
        const smoke = process.argv.includes("--smoke");       // one hour of each arm, written where --out says: exercises the writer without an hour of trials. It is never the registered run
        const jobs = planOf().filter((x) => !smoke || (x.day === 0 && x.h === 0)), want = jobs.length, done = [];
        const t0 = Date.now();
        const pool = [];
        for (let w = 0; w < workers; w++) {
            const k = new Worker(fileURLToPath(import.meta.url), { workerData: { graph, circuit: circuitText, readout: readoutText, m } });
            pool.push(k);
            k.on("message", (msg) => {
                if (msg !== "ready") { done.push(msg); if (done.length % 24 === 0 || smoke) console.log(`${done.length} of ${want} hours, ${Math.round((Date.now() - t0) / 1000)} s`); }
                const next = jobs.shift();
                if (next) k.postMessage(next); else k.postMessage(null);
            });
        }
        await new Promise((res) => { const tick = setInterval(() => { if (done.length === want) { clearInterval(tick); res(); } }, 500); });
        for (const k of pool) await k.terminate().catch(() => {});
        const arms = {};
        for (const a of OUT.arms) arms[a] = Array.from({ length: OUT.days }, () => Array.from({ length: CLOCK.hours }, () => null));
        for (const r of done) arms[r.arm][r.day][r.h] = { h: r.h, seed: r.seed, spikes: r.spikes, fired: r.fired, finite: r.finite, hz: r.hz, secs: r.secs };
        const mv = {};
        for (const g of [...Object.keys(SHAPE.peak), ...SHAPE.flat]) mv[g] = Array.from({ length: CLOCK.hours }, (_, h) => Number(groupMv(wave, g, h).toFixed(3)));
        const doc = {
            section: OUT.section, wrote: new Date().toISOString().slice(0, 10),
            code: { file: "brain/flyClockOut.mjs", sha256: createHash("sha256").update(fs.readFileSync(path.join(ENG, "brain/flyClockOut.mjs"))).digest("hex") },
            graph: taste.graph.sha256, circuit: JSON.parse(circuitText).sources, readoutSources: readFile.sources,
            cells: { ...CLOCK.counts }, readout: { ...readFile.counts }, readoutMissing: readOut.missing,
            k: taste.scale.k, tone: OUT.tone, band: { lo: SHAPE.mv.lo, hi: SHAPE.mv.hi, mid: SHAPE.mid, jitter: SHAPE.jitter, salt: SHAPE.salt },
            phases: { ...SHAPE.peak }, flat: [...SHAPE.flat], osc: { params: { ...OSC }, period: Number(periodOf(pnOf(OSC)).period.toFixed(3)) },
            mv, arms, seconds: Math.round((Date.now() - t0) / 1000),
        };
        const where = smoke ? arg("--out", "/tmp/smoke-stage20c.json") : RUN;
        fs.writeFileSync(where, JSON.stringify(doc, null, 1) + "\n");
        console.log(`written: ${done.length} hours, ${doc.seconds} s, to ${where}`);
    } else if (process.argv.includes("--read")) {
        const run = JSON.parse(fs.readFileSync(RUN, "utf8"));
        const s = score(run);
        for (const [k, r] of Object.entries(s.rows)) console.log(`${k.padEnd(12)} ${(r.held === null ? "NOT WEIGHED" : r.held ? "CAME" : "MISSED").padEnd(11)} ${r.forecast.toFixed(2)} ${r.said}`);
        console.log(`THE CLOCK SHAPES WHAT LEAVES HIM: ${s.claim} (forecast ${OUT.forecast.CLAIM.toFixed(2)}); Brier ${brierOf(s).toFixed(4)}`);
        const hdr = ["ZT", ...Array.from({ length: CLOCK.hours }, (_, h) => String(h).padStart(5))].join(" ");
        console.log(`\n${hdr}`);
        for (const a of OUT.arms) for (const g of OUT.groups) {
            const l = Array.from({ length: CLOCK.hours }, (_, h) => run.arms[a].reduce((x, d) => x + d[h].hz[g], 0) / run.arms[a].length);
            console.log(`${(a + " " + g).padEnd(10)} ${l.map((x) => x.toFixed(2).padStart(5)).join(" ")}`);
        }
        console.log(`\nspikes an hour, the busiest of each arm: ${OUT.arms.map((a) => `${a} ${Math.max(...run.arms[a].flat().map((x) => x.spikes))}`).join("; ")}`);
        console.log(`cells that fired, the most of each arm: ${OUT.arms.map((a) => `${a} ${Math.max(...run.arms[a].flat().map((x) => x.fired))}`).join("; ")}`);
        console.log(`the read-outs' cells: ${OUT.groups.map((g) => `${g} ${run.readout[g]} (${run.readoutMissing[g]} not in the graph)`).join(", ")}`);
    } else console.log("use --run --graph <file> [--workers 3], or --read");
}
