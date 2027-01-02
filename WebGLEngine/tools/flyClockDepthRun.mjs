// WebGLEngine/tools/flyClockDepthRun.mjs -- STAGE 20k (brain/FLY_DAY_DEMO_WIP.md section 56): runs the depth-consistency test and reads it, once.
// --run writes brain/flyDay-stage20k.run.json: 1,248 hours, the longest run in this file, at days 54 to 77, seeds 1296 to 1871, which no stage has run. TWENTY-FOUR FRESH DAYS with one clock arm and one twelve-cell cut on the same days at the same
// seeds, plus a flat control and the tone alone. No day sets: this round's measurement is per-day, and 55.5 settled what six days at a time can say.
// --read prints the twelve rows of 56.4, the claim, the Brier score, and EVERY DAY'S TWO DEPTHS SIDE BY SIDE with the practice table 56.2 declared, so the proportion and the link are read rather than inferred.
// --smoke runs one hour of each arm and writes where --out says.
// Run: node tools/flyClockDepthRun.mjs --run --graph <file> [--workers 3]       about 4 hours 12 minutes to 5 hours 22 minutes on three workers, about 4 h 24 m at stage 20j's rate
//      node tools/flyClockDepthRun.mjs --read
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
import { DEPTH, armsOf, planOf, daysOf, cutSize, pairCount, oneTrial, fellOf, depthsOf, linkOf, pairDropOf, agreementOf, windowsOf, score, brierOf } from "../brain/flyClockDepth.mjs";

// The practice 56.2 declares, recomputed from all nine recorded day sets BEFORE any hour of this round was run. It scores NOTHING and no row turns on it; it is printed beside the fresh reading so the proportion is read and not remembered.
const SPENT = Object.freeze([
    Object.freeze({ set: "stage 20d", days: 3, rose: "3 of 3", fell: "3 of 3", median: 3.16, sdClock: 0.21, sdCut: 0.71 }),
    Object.freeze({ set: "stage 20e", days: 4, rose: "4 of 4", fell: "2 of 4", median: 0.39, sdClock: 0.71, sdCut: 0.97 }),
    Object.freeze({ set: "stage 20f", days: 6, rose: "5 of 6", fell: "5 of 6", median: 1.76, sdClock: 0.78, sdCut: 1.23 }),
    Object.freeze({ set: "stage 20g", days: 6, rose: "6 of 6", fell: "6 of 6", median: 1.90, sdClock: 0.86, sdCut: 0.73 }),
    Object.freeze({ set: "stage 20h", days: 6, rose: "6 of 6", fell: "6 of 6", median: 2.03, sdClock: 0.51, sdCut: 0.76 }),
    Object.freeze({ set: "stage 20i", days: 6, rose: "6 of 6", fell: "6 of 6", median: 1.31, sdClock: 0.37, sdCut: 0.49 }),
    Object.freeze({ set: "stage 20j A", days: 6, rose: "5 of 6", fell: "3 of 6", median: 0.30, sdClock: 0.63, sdCut: 0.78 }),
    Object.freeze({ set: "stage 20j B", days: 6, rose: "6 of 6", fell: "5 of 6", median: 1.26, sdClock: 0.54, sdCut: 1.08 }),
    Object.freeze({ set: "stage 20j C", days: 6, rose: "6 of 6", fell: "3 of 6", median: 0.49, sdClock: 0.44, sdCut: 0.97 }),
]);
// The three pooled figures of that same practice, also declared in 56.2 before any hour ran: 39 of 49 days fell, the night rose on 47, and the two arms' depths correlated at -0.052.
const POOLED_SPENT = Object.freeze({ days: 49, rose: 47, fell: 39, median: 1.326, clockMean: 4.224, sdClock: 0.650, cutMean: 2.825, sdCut: 0.981, link: -0.052 });

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), RUN = path.join(ENG, DEPTH.run);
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
    if (!graphFile) throw new Error("flyClockDepthRun: --graph <file> is needed");
    const smoke = process.argv.includes("--smoke");
    if (planOf().length !== DEPTH.hours || pairCount() !== 276) throw new Error(`flyClockDepthRun: the plan is ${planOf().length} hours over ${pairCount()} day-pairs, where section 56 registers ${DEPTH.hours} hours over 276`);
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
    for (const a of armsOf()) arms[a] = Array.from({ length: DEPTH.armDays[a] }, () => Array.from({ length: CLOCK.hours }, () => null));
    for (const r of done) arms[r.arm][daysOf(r.arm).indexOf(r.day)][r.h] = { h: r.h, seed: r.seed, spikes: r.spikes, fired: r.fired, finite: r.finite, hz: r.hz, secs: r.secs };
    const wave = waveOf(), mv = {};
    for (const g of [...Object.keys(SHAPE.peak), ...SHAPE.flat]) mv[g] = Array.from({ length: CLOCK.hours }, (_, h) => Number(groupMv(wave, g, h).toFixed(3)));
    const doc = {
        section: DEPTH.section, wrote: new Date().toISOString().slice(0, 10),
        code: { file: "brain/flyClockDepth.mjs", sha256: createHash("sha256").update(fs.readFileSync(path.join(ENG, "brain/flyClockDepth.mjs"))).digest("hex") },
        graph: taste.graph.sha256, circuit: JSON.parse(circuit).sources, readoutSources: readFile.sources,
        cells: { ...CLOCK.counts }, readout: { ...readFile.counts }, k: taste.scale.k, tone: OUT.tone,
        days: [...DEPTH.days], hours: planOf().length, pairs: pairCount(),
        armDays: { ...DEPTH.armDays }, silence: JSON.parse(JSON.stringify(DEPTH.silence)), cutSizes: Object.fromEntries(armsOf().map((a) => [a, cutSize(a)])),
        armDaysList: Object.fromEntries(armsOf().map((a) => [a, daysOf(a)])),
        band: { lo: SHAPE.mv.lo, hi: SHAPE.mv.hi, mid: SHAPE.mid, jitter: SHAPE.jitter, salt: SHAPE.salt },
        phases: { ...SHAPE.peak }, flat: [...SHAPE.flat], osc: { params: { ...OSC }, period: Number(periodOf(pnOf(OSC)).period.toFixed(3)) },
        mv, arms, seconds: Math.round((Date.now() - t0) / 1000),
    };
    const where = smoke ? arg("--out", "/tmp/smoke-stage20k.json") : RUN;
    fs.writeFileSync(where, JSON.stringify(doc, null, 1) + "\n");
    console.log(`written: ${done.length} hours, ${doc.seconds} s, to ${where}`);
} else if (process.argv.includes("--read")) {
    const run = JSON.parse(fs.readFileSync(RUN, "utf8")), s = score(run);
    for (const [k, r] of Object.entries(s.rows)) console.log(`${k.padEnd(48)} ${(r.held === null ? "NOT WEIGHED" : r.held ? "CAME" : "MISSED").padEnd(11)} ${r.forecast.toFixed(2)} ${r.said}`);
    console.log(`THE CUT DOES NOT SCALE THE DAY'S DEPTH DOWN, IT REPLACES IT: ${s.claim} (forecast ${DEPTH.forecast.CLAIM.toFixed(2)}); Brier ${brierOf(s).toFixed(4)}`);
    if (s.middle) console.log("AND IT IS THE MIDDLE OUTCOME 56.4 NAMED: the two rows disagree, or the link sits between the band and the refute leg. The rule reads UNDECIDED on purpose -- a claim rule that resolves every reading has stopped being a test.");
    const fl = fellOf(run.arms), dp = depthsOf(run.arms), lk = linkOf(run.arms), pool = pairDropOf(run.arms.WHOLE, run.arms.FULL);
    console.log(`\nTHE PROPORTION IS THE MEASUREMENT AND IT IS A BAND, NOT A FLOOR. Twenty-four fresh days, section 51's depthOf unchanged, the band ${DEPTH.bars.fellLo} to ${DEPTH.bars.fellHi} of ${fl.days} wrong in either direction.`);
    console.log(`day    clock depth   cut depth   depth loss   night rise`);
    for (let i = 0; i < fl.days; i++) {
        console.log(`  ${String(DEPTH.days[i]).padStart(2)}   ${dp.clock[i].toFixed(2).padStart(11)}   ${dp.cut[i].toFixed(2).padStart(9)}   ${fl.losses[i].toFixed(2).padStart(10)}   ${fl.rises[i].toFixed(2).padStart(10)}${fl.losses[i] > 0 ? "" : "   <- the depth did not fall"}`);
    }
    console.log(`  the depth fell on ${fl.fell} of ${fl.days} days, median ${(fl.medianLoss ?? 0).toFixed(3)}; the night rose on ${fl.rose} of ${fl.days}, median ${(fl.medianRise ?? 0).toFixed(3)}`);
    console.log(`  clock depth mean ${(dp.clock.reduce((a, x) => a + x, 0) / dp.clock.length).toFixed(3)}, sd ${(dp.sdClock ?? 0).toFixed(3)}, span ${dp.spanClock.toFixed(2)}`);
    console.log(`  cut   depth mean ${(dp.cut.reduce((a, x) => a + x, 0) / dp.cut.length).toFixed(3)}, sd ${(dp.sdCut ?? 0).toFixed(3)}, span ${dp.spanCut.toFixed(2)}  -- the wider arm: ${dp.wider ? "THE CUT" : "THE CLOCK"}`);
    console.log(`  THE ONE NUMBER ARITHMETIC DOES NOT FORCE: corr(clock depth, cut depth) = ${lk.r === null ? "none" : lk.r.toFixed(3)} over ${fl.days} days, of the registered ${DEPTH.bars.link} band and the ${DEPTH.bars.refuteLink} refute leg`);
    console.log(`  over all ${pool.pairs} fresh day-pairs at once: ${pool.worse} worse, median ${(pool.median ?? 0).toFixed(3)}, of the registered ${DEPTH.bars.pooled}`);
    console.log(`\nDECLARED IN 56.2 BEFORE ANY HOUR OF THIS ROUND RAN, SCORING NOTHING, printed so the proportion is read and not remembered:`);
    console.log(`day set        days   night rose   depth fell   median loss   sd clock   sd cut`);
    for (const r of SPENT) console.log(`  ${r.set.padEnd(12)} ${String(r.days).padStart(3)}   ${r.rose.padStart(10)}   ${r.fell.padStart(10)}   ${r.median.toFixed(2).padStart(11)}   ${r.sdClock.toFixed(2).padStart(8)}   ${r.sdCut.toFixed(2).padStart(6)}`);
    console.log(`  all recorded  ${String(POOLED_SPENT.days).padStart(3)}   ${String(POOLED_SPENT.rose + " of " + POOLED_SPENT.days).padStart(10)}   ${String(POOLED_SPENT.fell + " of " + POOLED_SPENT.days).padStart(10)}   ${POOLED_SPENT.median.toFixed(3).padStart(11)}   ${POOLED_SPENT.sdClock.toFixed(2).padStart(8)}   ${POOLED_SPENT.sdCut.toFixed(2).padStart(6)}   and corr(clock, cut) = ${POOLED_SPENT.link.toFixed(3)}`);
    console.log(`\nZT         ${Array.from({ length: CLOCK.hours }, (_, h) => String(h).padStart(5)).join(" ")}`);
    for (const a of armsOf()) {
        const l = Array.from({ length: CLOCK.hours }, (_, h) => run.arms[a].reduce((x, d) => x + d[h].hz.DN, 0) / run.arms[a].length);
        console.log(`${(a + " DN").padEnd(10)} ${l.map((x) => x.toFixed(2).padStart(5)).join(" ")}`);
    }
    console.log("");
    for (const a of armsOf()) {
        const ag = agreementOf(run.arms[a]), w = windowsOf(run.arms[a]);
        console.log(`${a.padEnd(6)} agreement ${ag.mean === null ? " none" : ag.mean.toFixed(3).padStart(6)} over ${String(ag.pairs).padStart(3)} pairs; windows ${Object.keys(DAY.windows).map((k) => `${k} ${w[k].toFixed(2)}`).join(", ")}`);
    }
    console.log(`\nspikes an hour, the busiest of each arm: ${armsOf().map((a) => `${a} ${Math.max(...run.arms[a].flat().map((x) => x.spikes))}`).join("; ")}`);
    console.log(`the clock's own firing over the day, by arm: ${armsOf().map((a) => `${a} ${(run.arms[a].flat().reduce((x, y) => x + y.hz.CLOCK, 0) / run.arms[a].flat().length).toFixed(1)}`).join("; ")} Hz a cell`);
} else console.log("use --run --graph <file> [--workers 3] [--smoke --out <file>], or --read");
