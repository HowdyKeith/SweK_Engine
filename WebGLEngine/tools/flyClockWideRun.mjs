// WebGLEngine/tools/flyClockWideRun.mjs -- STAGE 20l (brain/FLY_DAY_DEMO_WIP.md section 57): runs the spread test and reads it, once.
// --run writes brain/flyDay-stage20l.run.json: 2,400 hours, much the longest run in this file, at days 78 to 125, seeds 1872 to 3023, which no stage has run. FORTY-EIGHT FRESH DAYS with one clock arm and one twelve-cell cut on the same days at
// the same seeds, plus a flat control and the tone alone. The forty-eight days split into EIGHT DISJOINT SIX-DAY SUB-SETS fixed by 57.3 -- 78-83, 84-89, ... 120-125 -- and the sub-sets are read for a SIGN and nothing else.
// --read prints the twelve rows of 57.4, the claim, the Brier score, each sub-set's sign beside its ratio, and the practice table 57.2 declared, so the spread ordering is read rather than remembered.
// --smoke runs one hour of each arm and writes where --out says.
// Run: node tools/flyClockWideRun.mjs --run --graph <file> [--workers 3]       about 7 hours 55 minutes to 10 hours 18 minutes on three workers, about 7 h 55 m at stage 20k's rate
//      node tools/flyClockWideRun.mjs --read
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
import { WIDE, armsOf, planOf, daysOf, cutSize, pairCount, subsetsOf, oneTrial, fellOf, ratioOf, signOf, linkOf, pairDropOf, agreementOf, windowsOf, score, brierOf } from "../brain/flyClockWide.mjs";

// The practice 57.2 declares, recomputed from all TEN recorded day sets BEFORE any hour of this round was run. It scores NOTHING and no row turns on it; it is printed beside the fresh reading so the spread ordering is read and not remembered.
// THE ONE READING WITH ENOUGH DAYS TO MEAN ANYTHING (stage 20k, 24 days, ratio 0.961) IS ONE OF THE TWO THAT DISAGREE. The eight that favour the cut are three to six days each.
const SPENT = Object.freeze([
    Object.freeze({ set: "stage 20d", days: 3, sdClock: 0.211, sdCut: 0.707, ratio: 3.344 }),
    Object.freeze({ set: "stage 20e", days: 4, sdClock: 0.707, sdCut: 0.968, ratio: 1.368 }),
    Object.freeze({ set: "stage 20f", days: 6, sdClock: 0.782, sdCut: 1.230, ratio: 1.572 }),
    Object.freeze({ set: "stage 20g", days: 6, sdClock: 0.863, sdCut: 0.725, ratio: 0.841 }),
    Object.freeze({ set: "stage 20h", days: 6, sdClock: 0.506, sdCut: 0.759, ratio: 1.500 }),
    Object.freeze({ set: "stage 20i", days: 6, sdClock: 0.372, sdCut: 0.495, ratio: 1.330 }),
    Object.freeze({ set: "stage 20j A", days: 6, sdClock: 0.632, sdCut: 0.780, ratio: 1.235 }),
    Object.freeze({ set: "stage 20j B", days: 6, sdClock: 0.536, sdCut: 1.079, ratio: 2.012 }),
    Object.freeze({ set: "stage 20j C", days: 6, sdClock: 0.442, sdCut: 0.972, ratio: 2.201 }),
    Object.freeze({ set: "stage 20k", days: 24, sdClock: 0.942, sdCut: 0.905, ratio: 0.961 }),
]);
// The pooled figures of that same practice, also declared in 57.2 before any hour ran: over all 73 recorded paired days the ratio is 1.266, the night rose on 71 and the depth fell on 59.
const POOLED_SPENT = Object.freeze({ days: 73, sdClock: 0.761, sdCut: 0.964, ratio: 1.266, rose: 71, fell: 59, median: 1.402, link: -0.055 });
// AND THE ELEVEN SIX-DAY RATIO READINGS ON RECORD -- the seven six-day sets above plus stage 20k's own four disjoint six-day sub-sets, which are the reason the sub-set row counts SIGNS and nothing else (57.1).
const SIX_DAY_SPENT = Object.freeze({ readings: Object.freeze([1.572, 0.841, 1.500, 1.330, 1.235, 2.012, 2.201, 0.331, 1.729, 0.637, 2.245]), wider: 8, of: 11, median: 1.500, lo: 0.331, hi: 2.245, within20k: "0.33, 1.73, 0.64, 2.25 -- one run, one box, one build, one set of days" });
// The standard error of the log ratio at 48 days, printed with the band so the band's width is read in the units that matter and not in ratio points.
const SE_LOG = Object.freeze({ days: 48, se: 0.144, loEdge: 0.66, hiEdge: 4.45, halfWidth: 1.89 });

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), RUN = path.join(ENG, WIDE.run);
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
    if (!graphFile) throw new Error("flyClockWideRun: --graph <file> is needed");
    const smoke = process.argv.includes("--smoke");
    if (planOf().length !== WIDE.hours || pairCount() !== 1128 || subsetsOf().length !== WIDE.bars.subsets) {
        throw new Error(`flyClockWideRun: the plan is ${planOf().length} hours over ${pairCount()} day-pairs in ${subsetsOf().length} sub-sets, where section 57 registers ${WIDE.hours} hours over 1128 in ${WIDE.bars.subsets}`);
    }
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
    for (const a of armsOf()) arms[a] = Array.from({ length: WIDE.armDays[a] }, () => Array.from({ length: CLOCK.hours }, () => null));
    for (const r of done) arms[r.arm][daysOf(r.arm).indexOf(r.day)][r.h] = { h: r.h, seed: r.seed, spikes: r.spikes, fired: r.fired, finite: r.finite, hz: r.hz, secs: r.secs };
    const wave = waveOf(), mv = {};
    for (const g of [...Object.keys(SHAPE.peak), ...SHAPE.flat]) mv[g] = Array.from({ length: CLOCK.hours }, (_, h) => Number(groupMv(wave, g, h).toFixed(3)));
    const doc = {
        section: WIDE.section, wrote: new Date().toISOString().slice(0, 10),
        code: { file: "brain/flyClockWide.mjs", sha256: createHash("sha256").update(fs.readFileSync(path.join(ENG, "brain/flyClockWide.mjs"))).digest("hex") },
        graph: taste.graph.sha256, circuit: JSON.parse(circuit).sources, readoutSources: readFile.sources,
        cells: { ...CLOCK.counts }, readout: { ...readFile.counts }, k: taste.scale.k, tone: OUT.tone,
        days: [...WIDE.days], hours: planOf().length, pairs: pairCount(),
        subsets: subsetsOf().map((s) => s[0]), subsetDays: subsetsOf().map((s) => [s[0], s[s.length - 1]]), subsetSize: WIDE.subsetSize,
        armDays: { ...WIDE.armDays }, silence: JSON.parse(JSON.stringify(WIDE.silence)), cutSizes: Object.fromEntries(armsOf().map((a) => [a, cutSize(a)])),
        armDaysList: Object.fromEntries(armsOf().map((a) => [a, daysOf(a)])),
        band: { lo: SHAPE.mv.lo, hi: SHAPE.mv.hi, mid: SHAPE.mid, jitter: SHAPE.jitter, salt: SHAPE.salt },
        phases: { ...SHAPE.peak }, flat: [...SHAPE.flat], osc: { params: { ...OSC }, period: Number(periodOf(pnOf(OSC)).period.toFixed(3)) },
        mv, arms, seconds: Math.round((Date.now() - t0) / 1000),
        // A smoke file says so in the file. It carries the full register -- 2,400 hours, 48 days, the eight sub-sets -- and four filled hours, so nothing in its SHAPE tells it from the registered run at a glance;
        // score() refuses any document carrying this field outright, before it looks at anything else, so a smoke write can never be read as the run.
        ...(smoke ? { smoke: true } : {}),
    };
    const where = smoke ? arg("--out", "/tmp/smoke-stage20l.json") : RUN;
    fs.writeFileSync(where, JSON.stringify(doc, null, 1) + "\n");
    console.log(`written: ${done.length} hours, ${doc.seconds} s, to ${where}`);
} else if (process.argv.includes("--read")) {
    const run = JSON.parse(fs.readFileSync(RUN, "utf8")), s = score(run);
    for (const [k, r] of Object.entries(s.rows)) console.log(`${k.padEnd(52)} ${(r.held === null ? "NOT WEIGHED" : r.held ? "CAME" : "MISSED").padEnd(11)} ${r.forecast.toFixed(2)} ${r.said}`);
    console.log(`THE CUT'S SUBSTITUTED DEPTH IS DRAWN FROM A WIDER SPREAD THAN THE CLOCK'S: ${s.claim} (forecast ${WIDE.forecast.CLAIM.toFixed(2)}); Brier ${brierOf(s).toFixed(4)}`);
    if (s.middle) console.log("AND IT IS THE MIDDLE OUTCOME 57.4 NAMED: the two instruments disagree, or neither leg is met. The rule reads UNDECIDED on purpose -- a claim rule that resolves every reading has stopped being a test.");
    const fl = fellOf(run.arms), rt = ratioOf(run.arms), sg = signOf(run.arms), lk = linkOf(run.arms), pool = pairDropOf(run.arms.WHOLE, run.arms.FULL);
    console.log(`\nINSTRUMENT ONE: THE SIGN COUNT. Eight disjoint six-day sub-sets fixed in 57.3 before any hour ran; the SIGN is read and nothing else, because 20k's own four sub-sets gave ${SIX_DAY_SPENT.within20k}.`);
    console.log(`sub-set        sd clock    sd cut     ratio   the wider arm`);
    for (const x of sg.each) {
        console.log(`  days ${String(x.days[0]).padStart(3)}-${String(x.days[1]).padEnd(4)} ${(x.sdClock ?? 0).toFixed(3).padStart(8)}  ${(x.sdCut ?? 0).toFixed(3).padStart(8)}  ${(x.ratio === null ? "none" : x.ratio.toFixed(3)).padStart(8)}   ${x.wider ? "THE CUT" : "the clock"}`);
    }
    console.log(`  the cut is the wider arm on ${sg.wider} of ${sg.sets} sub-sets, of the registered ${WIDE.bars.widerSets}; a coin flip gives 6 of 8 with probability 0.1445 and 7 of 8 with 0.0352`);
    console.log(`\nINSTRUMENT TWO: THE RATIO ON ALL ${fl.days} DAYS AT ONCE, AGAINST A BAND AND NOT A BAR -- which is 56.5's own lesson applied to the row that taught it.`);
    console.log(`  clock depth mean ${(rt.clock.reduce((a, x) => a + x, 0) / rt.clock.length).toFixed(3)}, sd ${(rt.sdClock ?? 0).toFixed(3)}, span ${rt.spanClock.toFixed(2)}`);
    console.log(`  cut   depth mean ${(rt.cut.reduce((a, x) => a + x, 0) / rt.cut.length).toFixed(3)}, sd ${(rt.sdCut ?? 0).toFixed(3)}, span ${rt.spanCut.toFixed(2)}`);
    console.log(`  the ratio is ${rt.ratio === null ? "none" : rt.ratio.toFixed(3)}, of the registered band ${WIDE.bars.ratioLo} to ${WIDE.bars.ratioHi} -- whose edges sit ${SE_LOG.loEdge} and ${SE_LOG.hiEdge} standard errors above equality at ${SE_LOG.days} days (SE of the log ratio ${SE_LOG.se}), half-width ${SE_LOG.halfWidth} SE`);
    console.log(`  the wider arm over all ${fl.days} days: ${rt.sdCut > rt.sdClock ? "THE CUT" : "THE CLOCK"}${rt.equalOrLess ? "  <- at or below 1.00, which is one half of the REFUTED leg" : ""}`);
    console.log(`\nday    clock depth   cut depth   depth loss   night rise`);
    for (let i = 0; i < fl.days; i++) {
        console.log(`  ${String(WIDE.days[i]).padStart(3)}   ${rt.clock[i].toFixed(2).padStart(11)}   ${rt.cut[i].toFixed(2).padStart(9)}   ${fl.losses[i].toFixed(2).padStart(10)}   ${fl.rises[i].toFixed(2).padStart(10)}${fl.losses[i] > 0 ? "" : "   <- the depth did not fall"}`);
    }
    console.log(`  the depth fell on ${fl.fell} of ${fl.days} days, median ${(fl.medianLoss ?? 0).toFixed(3)}; the night rose on ${fl.rose} of ${fl.days}, median ${(fl.medianRise ?? 0).toFixed(3)}`);
    console.log(`  THE THIRD READING OF THE ONE NUMBER ARITHMETIC DOES NOT FORCE, and no row of this round's claim turns on it: corr(clock depth, cut depth) = ${lk.r === null ? "none" : lk.r.toFixed(3)} over ${fl.days} days, of the registered ${WIDE.bars.link}`);
    console.log(`  over all ${pool.pairs} fresh day-pairs at once: ${pool.worse} worse, median ${(pool.median ?? 0).toFixed(3)}, of the registered ${WIDE.bars.pooled}`);
    console.log(`\nDECLARED IN 57.2 BEFORE ANY HOUR OF THIS ROUND RAN, SCORING NOTHING, printed so the spread ordering is read and not remembered:`);
    console.log(`day set        days   sd clock    sd cut     ratio   the wider arm`);
    for (const r of SPENT) console.log(`  ${r.set.padEnd(12)} ${String(r.days).padStart(3)}   ${r.sdClock.toFixed(3).padStart(8)}  ${r.sdCut.toFixed(3).padStart(8)}  ${r.ratio.toFixed(3).padStart(8)}   ${r.ratio > 1 ? "THE CUT" : "the clock"}`);
    console.log(`  all pooled   ${String(POOLED_SPENT.days).padStart(4)}   ${POOLED_SPENT.sdClock.toFixed(3).padStart(8)}  ${POOLED_SPENT.sdCut.toFixed(3).padStart(8)}  ${POOLED_SPENT.ratio.toFixed(3).padStart(8)}   -- and corr(clock, cut) = ${POOLED_SPENT.link.toFixed(3)}, the night rose on ${POOLED_SPENT.rose}, the depth fell on ${POOLED_SPENT.fell}`);
    console.log(`  THE CUT IS THE WIDER ARM ON ${SPENT.filter((r) => r.ratio > 1).length} OF ${SPENT.length} RECORDED DAY SETS -- AND THE ONE WITH ENOUGH DAYS TO MEAN ANYTHING (stage 20k, 24 days, 0.961) IS ONE OF THE TWO THAT DISAGREE.`);
    console.log(`  over every six-day reading on record: ${SIX_DAY_SPENT.wider} of ${SIX_DAY_SPENT.of} wider, median ${SIX_DAY_SPENT.median.toFixed(3)}, range ${SIX_DAY_SPENT.lo.toFixed(2)} to ${SIX_DAY_SPENT.hi.toFixed(2)} -- a factor of seven, which is why the sub-set row counts signs`);
    console.log(`\nZT         ${Array.from({ length: CLOCK.hours }, (_, h) => String(h).padStart(5)).join(" ")}`);
    for (const a of armsOf()) {
        const l = Array.from({ length: CLOCK.hours }, (_, h) => run.arms[a].reduce((x, d) => x + d[h].hz.DN, 0) / run.arms[a].length);
        console.log(`${(a + " DN").padEnd(10)} ${l.map((x) => x.toFixed(2).padStart(5)).join(" ")}`);
    }
    console.log("");
    for (const a of armsOf()) {
        const ag = agreementOf(run.arms[a]), w = windowsOf(run.arms[a]);
        console.log(`${a.padEnd(6)} agreement ${ag.mean === null ? " none" : ag.mean.toFixed(3).padStart(6)} over ${String(ag.pairs).padStart(4)} pairs; windows ${Object.keys(DAY.windows).map((k) => `${k} ${w[k].toFixed(2)}`).join(", ")}`);
    }
    console.log(`\nspikes an hour, the busiest of each arm: ${armsOf().map((a) => `${a} ${Math.max(...run.arms[a].flat().map((x) => x.spikes))}`).join("; ")}`);
    console.log(`the clock's own firing over the day, by arm: ${armsOf().map((a) => `${a} ${(run.arms[a].flat().reduce((x, y) => x + y.hz.CLOCK, 0) / run.arms[a].flat().length).toFixed(1)}`).join("; ")} Hz a cell`);
} else console.log("use --run --graph <file> [--workers 3] [--smoke --out <file>], or --read");
