#!/usr/bin/env node
// WebGLEngine/tools/flyClockRun.mjs -- STAGE 20: THE DAY'S CLOCK. Registered first: brain/FLY_DAY_DEMO_WIP.md section 46 (before this file existed).
//   node tools/flyClockRun.mjs --run --graph <his graph, as tools/flyTasteFetch.mjs left it> [--workers 3]   writes brain/flyDay-stage20.run.json, once; prints no result
//   node tools/flyClockRun.mjs --read                                                                       the one reader
// Gate: tools/ship/flyClock-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "../brain/flyTaste.mjs";
import * as C from "../brain/flyClock.mjs";

const HERE = fileURLToPath(import.meta.url), ENG = path.resolve(path.dirname(HERE), ".."), read = (f) => fs.readFileSync(path.join(ENG, f)), sha = (b) => createHash("sha256").update(b).digest("hex"), of = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
if (!isMainThread && workerData?.clock) {
    const net = T.graphOf(workerData.graph), groups = C.groupsOf(JSON.parse(read(C.CLOCK.file)), net.ids);
    parentPort.on("message", ({ j, a, seed }) => parentPort.postMessage({ j, t: C.clockTrial(net, groups, a, seed) })); parentPort.postMessage({ ready: true });
} else if (isMainThread && process.argv[1] && path.resolve(process.argv[1]) === HERE) {
    const out = path.join(ENG, C.CLOCK.run);
    if (process.argv.includes("--run")) {
        if (fs.existsSync(out)) { console.error("the run is made once, and it is there"); process.exit(1); } if (!of("--graph")) { console.error("--graph"); process.exit(2); }
        const b = fs.readFileSync(of("--graph")), hash = sha(b); if (hash !== C.CLOCK.graph) { console.error("that is not the graph the fetch left"); process.exit(1); }
        const graph = new SharedArrayBuffer(b.length); new Uint8Array(graph).set(b); const net = T.graphOf(graph), text = read(C.CLOCK.file), file = JSON.parse(text), g = C.groupsOf(file, net.ids);
        const k = JSON.parse(read("vendor/male-cns/taste-circuit.json")).scale.k, into = C.inputsTo(net), names = [...Object.keys(C.CLOCK.types), "CLOCK"];
        // the oscillator, in this thread: the port's own day, the paper's claim about vd, and 36 nudges of the 18 parameters
        const base = C.periodOf(C.pnOf()), wave = C.waveOf(), day = C.dayOf(wave);
        const vd = [0.05, 0.1, 0.2, 4, 8, 16].map((x) => ({ vd: x, ...C.periodOf(C.pnOf({ ...C.OSC, vd: x })) }));
        const nudged = Object.keys(C.OSC).flatMap((key) => [0.9, 1.1].map((f) => ({ key, times: f, ...C.periodOf(C.pnOf({ ...C.OSC, [key]: C.OSC[key] * f })) })));
        const osc = { params: { ...C.OSC }, start: [...C.OSC_START], step: C.OSC_STEP, settle: C.OSC_SETTLE, hours: C.OSC_RUN, period: base.period, peaks: base.peaks, swing: base.swing, wavePeriod: wave.period, day, vd, nudged };
        // the days: WHOLE and CUT at the registered weight, then the ladder
        const plan = [];
        const put = (arm, times, days, silence) => { const rows = []; for (let s = 0; s < days; s++) { const d = []; for (let h = 0; h < C.CLOCK.hours; h++) { const job = { arm, times, mv: Object.fromEntries(Object.keys(C.CLOCK.peak).map((x) => [x, day[x][h]])), silence, seed: C.seedOf(s, h), h }; plan.push(job); d.push(job); } rows.push(d); } return rows; };
        const whole = put("whole", 1, C.CLOCK.days, []), cut = put("cut", 1, C.CLOCK.days, ["DN1P"]);
        const ladder = C.CLOCK.ladder.map((times) => ({ times, whole: put(`x${times} whole`, times, C.CLOCK.ladderDays, []), cut: put(`x${times} cut`, times, C.CLOCK.ladderDays, ["DN1P"]) }));
        plan.forEach((job, j) => { job.j = j; });
        const t0 = Date.now(); let next = 0, done = 0;
        await Promise.all(Array.from({ length: Math.min(3, Math.max(1, Number(of("--workers")) || 3)) }, () => new Promise((okp, no) => {
            const w = new Worker(HERE, { workerData: { clock: true, graph } }), give = () => { if (next < plan.length) { const job = plan[next++]; w.postMessage({ j: job.j, a: { mv: job.mv, silence: job.silence, m: job.times / k }, seed: job.seed }); } else w.terminate().then(okp); };
            w.on("message", (x) => { if (!x.ready) { const job = plan[x.j]; job.trial = x.t; if (++done % 24 === 0) console.log(`${done} of ${plan.length} hours, ${Math.round((Date.now() - t0) / 1000)} s`); } give(); }); w.on("error", no); })));
        const done2 = (rows) => rows.map((d) => d.map((job) => ({ h: job.h, ...job.trial })));
        const wires = Object.fromEntries(names.slice(0, -1).map((a) => [a, Object.fromEntries(names.slice(0, -1).map((e) => [e, { direct: C.direct(net, g[a], g[e]), two: +C.twoStep(net, g[a], g[e], into).toFixed(4) }]))]));
        fs.writeFileSync(out, JSON.stringify({ section: C.CLOCK.section, graph: hash, circuit: sha(text), code: sha(read("brain/flyClock.mjs")), k, cells: file.counts, sizes: Object.fromEntries(names.map((x) => [x, g[x].length])),
            osc, wires, whole: done2(whole), cut: done2(cut), ladder: ladder.map((r) => ({ times: r.times, whole: done2(r.whole), cut: done2(r.cut) })) }).replace(/\{"h":/g, '\n{"h":') + "\n");
        console.log(`written: ${plan.length} hours, ${Math.round((Date.now() - t0) / 1000)} s`);
    } else if (process.argv.includes("--read")) {
        const run = JSON.parse(fs.readFileSync(out, "utf8")), s = C.score(run);
        for (const [key, r] of Object.entries(s.rows)) console.log(key.padEnd(10), r.held === null ? "NOT WEIGHED" : r.held ? "CAME  " : "MISSED", r.forecast.toFixed(2), r.said);
        console.log(`HIS CLOCK CELLS MAKE A DAY WITH A MIDDAY REST: ${s.claim} (forecast ${C.CLOCK.forecast.CLAIM}); Brier ${C.brierOf(s).toFixed(4)}`);
        console.log("\nZT                   " + Array.from({ length: 24 }, (_, h) => String(h).padStart(6)).join(""));
        console.log("mV, M                " + run.osc.day.M.map((x) => x.toFixed(2).padStart(6)).join(""));
        console.log("mV, E                " + run.osc.day.E.map((x) => x.toFixed(2).padStart(6)).join(""));
        console.log("mV, DN1P             " + run.osc.day.DN1P.map((x) => x.toFixed(2).padStart(6)).join(""));
        console.log("clock Hz a cell      " + s.byHour.map((x) => x.toFixed(1).padStart(6)).join(""));
        for (const gr of ["M", "E", "DN1P", "DN1A", "LLNV", "LPN"]) console.log(`${gr.padEnd(6)} Hz a cell      ` + Array.from({ length: 24 }, (_, h) => (run.whole.reduce((q, d) => q + C.hzOf(d, gr)[h], 0) / run.whole.length).toFixed(1).padStart(6)).join(""));
        console.log("\nday shapes (morning, middle, evening Hz a cell; middle over the lower peak; a peak hour in both windows)");
        s.shapes.whole.forEach((x, i) => console.log(` day ${i}  whole ${x.morning.toFixed(2)} ${x.middle.toFixed(2)} ${x.evening.toFixed(2)} ratio ${x.ratio === null ? "-" : x.ratio.toFixed(3)} ${x.peaks ? "two peaks" : "not two"}; cut ratio ${s.shapes.cut[i].ratio === null ? "-" : s.shapes.cut[i].ratio.toFixed(3)}`));
        console.log("\nthe oscillator:", JSON.stringify({ period: run.osc.period, peaks: run.osc.peaks, swing: run.osc.swing }), "\nvd:", JSON.stringify(run.osc.vd), "\nnudges kept:", run.osc.nudged.filter((x) => x.period !== null && x.period >= 20 && x.period <= 28).length, "of", run.osc.nudged.length);
        console.log("\nwiring, with signs (direct [synapses, edges], two-step):", JSON.stringify(run.wires));
    } else console.log("--run --graph <file>, or --read");
}
