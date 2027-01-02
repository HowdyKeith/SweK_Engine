// WebGLEngine/tools/flyClockOneRun.mjs -- STAGE 20i (brain/FLY_DAY_DEMO_WIP.md section 54): runs the collapse test and reads it, once.
// --run writes brain/flyDay-stage20i.run.json: 384 hours at days 30 to 35, seeds 720 to 863, which no stage has run. Four arms over ONE set of days -- the clock's day over a 4.0 mV tone; the full twelve-cell cut; a flat control; the tone alone.
// --read prints the thirteen rows of 54.4, the claim, the Brier score, and BOTH READINGS OF EACH EFFECT SIDE BY SIDE: the depth and the day-pair drops over the whole day, and then over the eighteen hours that are not the night.
// --smoke runs one hour of each arm and writes where --out says.
// Run: node tools/flyClockOneRun.mjs --run --graph <file> [--workers 3]      about 1 hour 25 minutes on three workers
//      node tools/flyClockOneRun.mjs --read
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
import { ONE, armsOf, cutArms, planOf, cutSize, oneTrial, pairDropOf, dayPairDropOf, dayDepthOf, dayPairedOf, pairedOf, agreementOf, windowsOf, score, brierOf, nightHours, isNightHour } from "../brain/flyClockOne.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), RUN = path.join(ENG, ONE.run);
const arg = (k, d = null) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };

if (!isMainThread) {
    const net = T.graphOf(workerData.graph);
    const groups = groupsOf(JSON.parse(workerData.circuit), net.ids), readOut = readOutOf(JSON.parse(workerData.readout), net.ids), wave = waveOf();
    parentPort.on("message", (job) => {
        if (job === null) return void process.exit(0);
        const t0 = Date.now();
        const r = oneTrial(net, groups, readOut, { wave, arm: job.arm, h: job.h, m: workerData.m }, job.seed);
        parentPort.postMessage({ ...job, ...r, secs: (Date.now() - t0) / 1000 });
    });
    parentPort.postMessage("ready");
} else if (process.argv.includes("--run")) {
    const graphFile = arg("--graph");
    if (!graphFile) throw new Error("flyClockOneRun: --graph <file> is needed");
    const smoke = process.argv.includes("--smoke");
    const circuit = fs.readFileSync(path.join(ENG, "vendor/male-cns/clock-circuit.json"), "utf8");
    const readout = fs.readFileSync(path.join(ENG, "vendor/male-cns/readout-cells.json"), "utf8");
    const taste = JSON.parse(fs.readFileSync(path.join(ENG, "vendor/male-cns/taste-circuit.json"), "utf8"));
    const m = 1 / taste.scale.k, readFile = JSON.parse(readout);
    const bytes = fs.readFileSync(graphFile), graph = new SharedArrayBuffer(bytes.length);
    new Uint8Array(graph).set(bytes);
    const jobs = planOf().filter((x) => !smoke || (x.day === ONE.days[0] && x.h === 0)), want = jobs.length, done = [];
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
    for (const a of armsOf()) arms[a] = Array.from({ length: ONE.armDays[a] }, () => Array.from({ length: CLOCK.hours }, () => null));
    for (const r of done) arms[r.arm][ONE.days.indexOf(r.day)][r.h] = { h: r.h, seed: r.seed, spikes: r.spikes, fired: r.fired, finite: r.finite, hz: r.hz, secs: r.secs };
    const wave = waveOf(), mv = {};
    for (const g of [...Object.keys(SHAPE.peak), ...SHAPE.flat]) mv[g] = Array.from({ length: CLOCK.hours }, (_, h) => Number(groupMv(wave, g, h).toFixed(3)));
    const doc = {
        section: ONE.section, wrote: new Date().toISOString().slice(0, 10),
        code: { file: "brain/flyClockOne.mjs", sha256: createHash("sha256").update(fs.readFileSync(path.join(ENG, "brain/flyClockOne.mjs"))).digest("hex") },
        graph: taste.graph.sha256, circuit: JSON.parse(circuit).sources, readoutSources: readFile.sources,
        cells: { ...CLOCK.counts }, readout: { ...readFile.counts }, k: taste.scale.k, tone: OUT.tone,
        days: [...ONE.days], armDays: { ...ONE.armDays }, silence: JSON.parse(JSON.stringify(ONE.silence)), cutSizes: Object.fromEntries(armsOf().map((a) => [a, cutSize(a)])),
        dayWindows: [...ONE.dayWindows], nightHours: [...nightHours()],
        band: { lo: SHAPE.mv.lo, hi: SHAPE.mv.hi, mid: SHAPE.mid, jitter: SHAPE.jitter, salt: SHAPE.salt },
        phases: { ...SHAPE.peak }, flat: [...SHAPE.flat], osc: { params: { ...OSC }, period: Number(periodOf(pnOf(OSC)).period.toFixed(3)) },
        mv, arms, seconds: Math.round((Date.now() - t0) / 1000),
    };
    const where = smoke ? arg("--out", "/tmp/smoke-stage20i.json") : RUN;
    fs.writeFileSync(where, JSON.stringify(doc, null, 1) + "\n");
    console.log(`written: ${done.length} hours, ${doc.seconds} s, to ${where}`);
} else if (process.argv.includes("--read")) {
    const run = JSON.parse(fs.readFileSync(RUN, "utf8")), s = score(run);
    for (const [k, r] of Object.entries(s.rows)) console.log(`${k.padEnd(23)} ${(r.held === null ? "NOT WEIGHED" : r.held ? "CAME" : "MISSED").padEnd(11)} ${r.forecast.toFixed(2)} ${r.said}`);
    console.log(`THE THREE EFFECTS ARE NOT ONE -- THE DEPTH LOSS SURVIVES PUTTING THE NIGHT ASIDE: ${s.claim} (forecast ${ONE.forecast.CLAIM.toFixed(2)}); Brier ${brierOf(s).toFixed(4)}`);
    console.log(`\nZT         ${Array.from({ length: CLOCK.hours }, (_, h) => String(h).padStart(5)).join(" ")}`);
    for (const a of armsOf()) {
        const l = Array.from({ length: CLOCK.hours }, (_, h) => run.arms[a].reduce((x, d) => x + d[h].hz.DN, 0) / run.arms[a].length);
        console.log(`${(a + " DN").padEnd(10)} ${l.map((x) => x.toFixed(2).padStart(5)).join(" ")}`);
    }
    console.log(`\nEACH EFFECT READ TWICE: over the whole ${CLOCK.hours} hours, and over the ${CLOCK.hours - (nightHours()[1] - nightHours()[0] + 1)} hours that are NOT the night (ZT ${nightHours().join(" to ")} left out).`);
    console.log("No arithmetic is done on any recorded number: the night window is simply left out, of BOTH arms alike. A night-only effect reads as exactly nothing in the day-only column.");
    const names = [];
    for (let i2 = 0; i2 < ONE.days.length; i2++) for (let j2 = i2 + 1; j2 < ONE.days.length; j2++) names.push(`${ONE.days[i2]}-${ONE.days[j2]}`);
    for (const a of cutArms()) {
        const pw = pairedOf(run.arms, a), pd = dayPairedOf(run.arms, a);
        const dw = pairDropOf(run.arms.WHOLE, run.arms[a]), dd = dayPairDropOf(run.arms.WHOLE, run.arms[a]);
        console.log(`  ${a} -- ${run.cutSizes[a]} cells (${run.silence[a].join(" and ")})`);
        console.log(`        night rise           ${pw.rises.map((x) => x.toFixed(2).padStart(6)).join(" ")}   ${pw.rose} of ${pw.days} up, median ${(pw.medianRise ?? 0).toFixed(2)}`);
        console.log(`        depth loss, whole    ${pw.losses.map((x) => x.toFixed(2).padStart(6)).join(" ")}   ${pw.lost} of ${pw.days} down, median ${(pw.medianLoss ?? 0).toFixed(2)}`);
        console.log(`        depth loss, DAY ONLY ${pd.losses.map((x) => x.toFixed(2).padStart(6)).join(" ")}   ${pd.lost} of ${pd.days} down, median ${(pd.medianLoss ?? 0).toFixed(2)}`);
        console.log(`\n  day-pair             ${names.map((x) => x.padStart(6)).join(" ")}`);
        console.log(`        drops, whole day ${dw.drops.map((x) => x.toFixed(2).padStart(6)).join(" ")}   ${dw.worse} of ${dw.pairs} worse, median ${(dw.median ?? 0).toFixed(3)}`);
        console.log(`        drops, DAY ONLY  ${dd.drops.map((x) => x.toFixed(2).padStart(6)).join(" ")}   ${dd.worse} of ${dd.pairs} worse, median ${(dd.median ?? 0).toFixed(3)}`);
        console.log(`        the depth each arm holds, day windows only: clock ${(run.arms.WHOLE.reduce((x, d) => x + dayDepthOf(d), 0) / run.arms.WHOLE.length).toFixed(2)}, cut ${(run.arms[a].reduce((x, d) => x + dayDepthOf(d), 0) / run.arms[a].length).toFixed(2)} Hz a cell`);
    }
    console.log("");
    for (const a of armsOf()) {
        const ag = agreementOf(run.arms[a]), w = windowsOf(run.arms[a]);
        console.log(`${a.padEnd(6)} agreement ${ag.mean === null ? " none" : ag.mean.toFixed(3).padStart(6)} over ${String(ag.pairs).padStart(2)} pairs; windows ${Object.keys(DAY.windows).map((k) => `${k} ${w[k].toFixed(2)}`).join(", ")}`);
    }
    console.log(`\nspikes an hour, the busiest of each arm: ${armsOf().map((a) => `${a} ${Math.max(...run.arms[a].flat().map((x) => x.spikes))}`).join("; ")}`);
    console.log(`the clock's own firing over the day, by arm: ${armsOf().map((a) => `${a} ${(run.arms[a].flat().reduce((x, y) => x + y.hz.CLOCK, 0) / run.arms[a].flat().length).toFixed(1)}`).join("; ")} Hz a cell`);
} else console.log("use --run --graph <file> [--workers 3] [--smoke --out <file>], or --read");
