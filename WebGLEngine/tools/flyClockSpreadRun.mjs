// WebGLEngine/tools/flyClockSpreadRun.mjs -- STAGE 20j (brain/FLY_DAY_DEMO_WIP.md section 55): runs the spread test and reads it, once.
// --run writes brain/flyDay-stage20j.run.json: 960 hours, the longest run in this file, at days 36 to 53, seeds 864 to 1295, which no stage has run. THREE DISJOINT SIX-DAY SETS, each with its own clock arm and its own twelve-cell cut, plus a flat
// control and the tone alone. The three sets share no day with each other or with stages 20c to 20i.
// --read prints the thirteen rows of 55.4, the claim, the Brier score, and THE THREE COUNTS SIDE BY SIDE with the four spent readings 55.2 declared, so the spread can be seen rather than inferred.
// --smoke runs one hour of each arm and writes where --out says.
// Run: node tools/flyClockSpreadRun.mjs --run --graph <file> [--workers 3]      about 3 hours 30 minutes to 3 hours 45 minutes on three workers
//      node tools/flyClockSpreadRun.mjs --read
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
import { SPREAD, armsOf, setArms, planOf, daysOf, cutSize, disjoint, oneTrial, countsOf, spreadOf, pooledOf, nightsOf, agreementOf, windowsOf, score, brierOf } from "../brain/flyClockSpread.mjs";

// The four spent readings 55.2 declares, written down before any hour of this round was run. They score NOTHING and no row turns on them; they are printed beside the fresh three so the spread is read and not remembered.
const SPENT = Object.freeze([
    Object.freeze({ set: "stage 20f", days: 6, count: "11 of 15", median: 0.221, clock: 0.478, cut: 0.235 }),
    Object.freeze({ set: "stage 20g", days: 6, count: "13 of 15", median: 0.278, clock: 0.508, cut: 0.243 }),
    Object.freeze({ set: "stage 20h", days: 6, count: "15 of 15", median: 0.291, clock: 0.523, cut: 0.199 }),
    Object.freeze({ set: "stage 20i", days: 6, count: " 8 of 15", median: 0.010, clock: 0.520, cut: 0.522 }),
]);

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), RUN = path.join(ENG, SPREAD.run);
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
    if (!graphFile) throw new Error("flyClockSpreadRun: --graph <file> is needed");
    const smoke = process.argv.includes("--smoke");
    if (planOf().length !== SPREAD.hours || !disjoint()) throw new Error(`flyClockSpreadRun: the plan is ${planOf().length} hours and disjoint is ${disjoint()}, where section 55 registers ${SPREAD.hours} hours and three sets sharing no day`);
    const circuit = fs.readFileSync(path.join(ENG, "vendor/male-cns/clock-circuit.json"), "utf8");
    const readout = fs.readFileSync(path.join(ENG, "vendor/male-cns/readout-cells.json"), "utf8");
    const taste = JSON.parse(fs.readFileSync(path.join(ENG, "vendor/male-cns/taste-circuit.json"), "utf8"));
    const m = 1 / taste.scale.k, readFile = JSON.parse(readout);
    const bytes = fs.readFileSync(graphFile), graph = new SharedArrayBuffer(bytes.length);
    new Uint8Array(graph).set(bytes);
    const jobs = planOf().filter((x) => !smoke || (x.day === daysOf(x.arm)[0] && x.h === 0)), want = jobs.length, done = [];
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
    for (const a of armsOf()) arms[a] = Array.from({ length: SPREAD.armDays[a] }, () => Array.from({ length: CLOCK.hours }, () => null));
    for (const r of done) arms[r.arm][daysOf(r.arm).indexOf(r.day)][r.h] = { h: r.h, seed: r.seed, spikes: r.spikes, fired: r.fired, finite: r.finite, hz: r.hz, secs: r.secs };
    const wave = waveOf(), mv = {};
    for (const g of [...Object.keys(SHAPE.peak), ...SHAPE.flat]) mv[g] = Array.from({ length: CLOCK.hours }, (_, h) => Number(groupMv(wave, g, h).toFixed(3)));
    const doc = {
        section: SPREAD.section, wrote: new Date().toISOString().slice(0, 10),
        code: { file: "brain/flyClockSpread.mjs", sha256: createHash("sha256").update(fs.readFileSync(path.join(ENG, "brain/flyClockSpread.mjs"))).digest("hex") },
        graph: taste.graph.sha256, circuit: JSON.parse(circuit).sources, readoutSources: readFile.sources,
        cells: { ...CLOCK.counts }, readout: { ...readFile.counts }, k: taste.scale.k, tone: OUT.tone,
        sets: [...SPREAD.sets], setDays: Object.fromEntries(SPREAD.sets.map((s) => [s, [...SPREAD.setDays[s]]])), hours: planOf().length,
        armDays: { ...SPREAD.armDays }, silence: JSON.parse(JSON.stringify(SPREAD.silence)), cutSizes: Object.fromEntries(armsOf().map((a) => [a, cutSize(a)])),
        armDaysList: Object.fromEntries(armsOf().map((a) => [a, daysOf(a)])),
        band: { lo: SHAPE.mv.lo, hi: SHAPE.mv.hi, mid: SHAPE.mid, jitter: SHAPE.jitter, salt: SHAPE.salt },
        phases: { ...SHAPE.peak }, flat: [...SHAPE.flat], osc: { params: { ...OSC }, period: Number(periodOf(pnOf(OSC)).period.toFixed(3)) },
        mv, arms, seconds: Math.round((Date.now() - t0) / 1000),
    };
    const where = smoke ? arg("--out", "/tmp/smoke-stage20j.json") : RUN;
    fs.writeFileSync(where, JSON.stringify(doc, null, 1) + "\n");
    console.log(`written: ${done.length} hours, ${doc.seconds} s, to ${where}`);
} else if (process.argv.includes("--read")) {
    const run = JSON.parse(fs.readFileSync(RUN, "utf8")), s = score(run);
    for (const [k, r] of Object.entries(s.rows)) console.log(`${k.padEnd(25)} ${(r.held === null ? "NOT WEIGHED" : r.held ? "CAME" : "MISSED").padEnd(11)} ${r.forecast.toFixed(2)} ${r.said}`);
    console.log(`ONE SIX-DAY READING CANNOT SETTLE THE DAY-PAIR COUNT: ${s.claim} (forecast ${SPREAD.forecast.CLAIM.toFixed(2)}); Brier ${brierOf(s).toFixed(4)}`);
    if (s.thirdCase) console.log("AND IT IS THE THIRD CASE 55.4 NAMED: ALL THREE FRESH COUNTS ARE BELOW SECTION 53'S BAR. The rule reads UNDECIDED on purpose; this outcome is sharper than either verdict and 55.5 must be written as such.");
    const cnt = countsOf(run.arms), sp = spreadOf(cnt), pool = pooledOf(cnt), ng = nightsOf(run.arms);
    console.log(`\nTHE COUNT IS THE MEASUREMENT. Three DISJOINT six-day sets, section 53's pairDropOf unchanged, no row barring a single reading.`);
    console.log(`day set      days   the count   median drop   clock arm agrees   the cut agrees`);
    for (const s2 of SPREAD.sets) {
        const { base, cut } = setArms(s2), c = cnt[s2];
        console.log(`  set ${s2} ${String(SPREAD.setDays[s2][0])} to ${SPREAD.setDays[s2][5]}   6   ${String(c.worse).padStart(2)} of ${c.pairs}   ${(c.median ?? 0).toFixed(3).padStart(11)}   ${(agreementOf(run.arms[base]).mean ?? 0).toFixed(3).padStart(16)}   ${(agreementOf(run.arms[cut]).mean ?? 0).toFixed(3).padStart(14)}`);
    }
    console.log(`  the three fresh counts: ${sp.list.join(", ")} of 15 -- range ${sp.range} pairs, of the registered ${SPREAD.bars.range}`);
    console.log(`  over all ${pool.pairs} fresh pairs at once: ${pool.worse} worse, median ${(pool.median ?? 0).toFixed(3)}, of the registered ${SPREAD.bars.pooled}`);
    console.log(`\nDECLARED IN 55.2 BEFORE ANY HOUR OF THIS ROUND RAN, SCORING NOTHING, printed so the spread is read and not remembered:`);
    for (const r of SPENT) console.log(`  ${r.set}      ${r.days}   ${r.count}   ${r.median.toFixed(3).padStart(11)}   ${r.clock.toFixed(3).padStart(16)}   ${r.cut.toFixed(3).padStart(14)}`);
    console.log(`\nZT         ${Array.from({ length: CLOCK.hours }, (_, h) => String(h).padStart(5)).join(" ")}`);
    for (const a of armsOf()) {
        const l = Array.from({ length: CLOCK.hours }, (_, h) => run.arms[a].reduce((x, d) => x + d[h].hz.DN, 0) / run.arms[a].length);
        console.log(`${(a + " DN").padEnd(10)} ${l.map((x) => x.toFixed(2).padStart(5)).join(" ")}`);
    }
    console.log(`\nthe night rise and the whole-day depth loss, each day paired against its OWN set's clock day at the same seeds:`);
    console.log(`        night rise   ${ng.rises.map((x) => x.toFixed(2).padStart(6)).join(" ")}   ${ng.rose} of ${ng.days} up, median ${(ng.medianRise ?? 0).toFixed(2)}`);
    console.log(`        depth loss   ${ng.losses.map((x) => x.toFixed(2).padStart(6)).join(" ")}   ${ng.lost} of ${ng.days} down, median ${(ng.medianLoss ?? 0).toFixed(2)}`);
    console.log("");
    for (const a of armsOf()) {
        const ag = agreementOf(run.arms[a]), w = windowsOf(run.arms[a]);
        console.log(`${a.padEnd(8)} agreement ${ag.mean === null ? " none" : ag.mean.toFixed(3).padStart(6)} over ${String(ag.pairs).padStart(2)} pairs; windows ${Object.keys(DAY.windows).map((k) => `${k} ${w[k].toFixed(2)}`).join(", ")}`);
    }
    console.log(`\nspikes an hour, the busiest of each arm: ${armsOf().map((a) => `${a} ${Math.max(...run.arms[a].flat().map((x) => x.spikes))}`).join("; ")}`);
    console.log(`the clock's own firing over the day, by arm: ${armsOf().map((a) => `${a} ${(run.arms[a].flat().reduce((x, y) => x + y.hz.CLOCK, 0) / run.arms[a].flat().length).toFixed(1)}`).join("; ")} Hz a cell`);
} else console.log("use --run --graph <file> [--workers 3] [--smoke --out <file>], or --read");
