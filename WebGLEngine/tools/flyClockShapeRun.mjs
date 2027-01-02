#!/usr/bin/env node
// WebGLEngine/tools/flyClockShapeRun.mjs -- STAGE 20b: THE DAY'S SHAPE. Registered first: brain/FLY_DAY_DEMO_WIP.md section 47 (before this file existed).
//   node tools/flyClockShapeRun.mjs --run --graph <his graph, as tools/flyTasteFetch.mjs left it> [--workers 3]   writes brain/flyDay-stage20b.run.json, once; prints no result
//   node tools/flyClockShapeRun.mjs --read                                                                       the one reader
// Gate: tools/ship/flyClockShape-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "../brain/flyTaste.mjs";
import * as C from "../brain/flyClock.mjs";
import * as S from "../brain/flyClockShape.mjs";

const HERE = fileURLToPath(import.meta.url), ENG = path.resolve(path.dirname(HERE), ".."), read = (f) => fs.readFileSync(path.join(ENG, f)), sha = (b) => createHash("sha256").update(b).digest("hex"), of = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
if (!isMainThread && workerData?.shape) {
    const net = T.graphOf(workerData.graph), groups = C.groupsOf(JSON.parse(read(C.CLOCK.file)), net.ids);
    parentPort.on("message", ({ j, a, seed }) => parentPort.postMessage({ j, t: S.shapeTrial(net, groups, a, seed) })); parentPort.postMessage({ ready: true });
} else if (isMainThread && process.argv[1] && path.resolve(process.argv[1]) === HERE) {
    const out = path.join(ENG, S.SHAPE.run);
    if (process.argv.includes("--run")) {
        if (fs.existsSync(out)) { console.error("the run is made once, and it is there"); process.exit(1); } if (!of("--graph")) { console.error("--graph"); process.exit(2); }
        const b = fs.readFileSync(of("--graph")), hash = sha(b); if (hash !== C.CLOCK.graph) { console.error("that is not the graph the fetch left"); process.exit(1); }
        const graph = new SharedArrayBuffer(b.length); new Uint8Array(graph).set(b); const text = read(C.CLOCK.file), file = JSON.parse(text), k = JSON.parse(read("vendor/male-cns/taste-circuit.json")).scale.k;
        const wave = C.waveOf(), plan = S.planOf(wave); plan.forEach((job, j) => { job.j = j; });
        const t0 = Date.now(); let next = 0, done = 0;
        await Promise.all(Array.from({ length: Math.min(3, Math.max(1, Number(of("--workers")) || 3)) }, () => new Promise((okp, no) => {
            const w = new Worker(HERE, { workerData: { shape: true, graph } }), give = () => { if (next < plan.length) { const job = plan[next++]; w.postMessage({ j: job.j, a: { mv: job.mv, silence: job.silence, m: 1 / k }, seed: job.seed }); } else w.terminate().then(okp); };
            w.on("message", (x) => { if (!x.ready) { plan[x.j].trial = x.t; if (++done % 24 === 0) console.log(`${done} of ${plan.length} hours, ${Math.round((Date.now() - t0) / 1000)} s`); } give(); }); w.on("error", no); })));
        const arms = Object.fromEntries(S.SHAPE.arms.map((arm) => [arm, Array.from({ length: S.SHAPE.days }, (_, s) => plan.filter((x) => x.arm === arm && x.day === s).sort((a, c) => a.h - c.h).map((x) => ({ h: x.h, ...x.trial })))]));
        const mv = Object.fromEntries(S.SHAPE.arms.map((arm) => [arm, Object.fromEntries(Object.keys(C.CLOCK.types).map((g) => [g, plan.filter((x) => x.arm === arm && x.day === 0).sort((a, c) => a.h - c.h).map((x) => x.mv[g])]))]));
        fs.writeFileSync(out, JSON.stringify({ section: S.SHAPE.section, graph: hash, circuit: sha(text), code: sha(read("brain/flyClockShape.mjs")), k, cells: file.counts,
            band: { lo: S.SHAPE.mv.lo, hi: S.SHAPE.mv.hi, mid: S.SHAPE.mid, jitter: S.SHAPE.jitter, salt: S.SHAPE.salt }, phases: { ...S.SHAPE.peak }, flat: [...S.SHAPE.flat],
            osc: { params: { ...C.OSC }, period: wave.period }, mv, arms }).replace(/\{"h":/g, '\n{"h":') + "\n");
        console.log(`written: ${plan.length} hours, ${Math.round((Date.now() - t0) / 1000)} s`);
    } else if (process.argv.includes("--read")) {
        const run = JSON.parse(fs.readFileSync(out, "utf8")), s = S.score(run);
        for (const [key, r] of Object.entries(s.rows)) console.log(key.padEnd(10), r.held === null ? "NOT WEIGHED" : r.held ? "CAME  " : "MISSED", r.forecast.toFixed(2), r.said);
        console.log(`THE MENDED DAY RESTS AT MIDDAY: ${s.claim} (forecast ${S.SHAPE.forecast.CLAIM}); Brier ${S.brierOf(s).toFixed(4)}`);
        const row = (name, l, f = (x) => x.toFixed(1)) => console.log(name.padEnd(20) + l.map((x) => f(x).padStart(6)).join(""));
        console.log(); row("ZT", Array.from({ length: 24 }, (_, h) => h), String);
        for (const g of ["M", "E", "DN1P", "LLNV"]) row(`mV, ${g}`, run.mv.WHOLE[g], (x) => x.toFixed(2));
        row("clock Hz a cell", s.byHour);
        for (const g of ["M", "E", "DN1P", "DN1A", "LLNV", "LPN"]) row(`${g} Hz a cell`, Array.from({ length: 24 }, (_, h) => s3(run.arms.WHOLE, g, h)));
        row("cut, clock Hz", Array.from({ length: 24 }, (_, h) => s3(run.arms.CUT, "CLOCK", h)));
        row("flat, clock Hz", Array.from({ length: 24 }, (_, h) => s3(run.arms.FLAT, "CLOCK", h)));
        console.log("\nday shapes (morning, middle, evening Hz a cell; middle over the lower peak; peaks in both windows)");
        s.shapes.WHOLE.forEach((x, i) => console.log(` day ${i}  whole ${x.morning.toFixed(2)} ${x.middle.toFixed(2)} ${x.evening.toFixed(2)} ratio ${x.ratio === null ? "-" : x.ratio.toFixed(3)} ${x.peaks ? "two peaks" : "not two"}; cut ratio ${s.shapes.CUT[i].ratio === null ? "-" : s.shapes.CUT[i].ratio.toFixed(3)}; flat ${s.shapes.FLAT[i].peaks ? "two peaks" : "not two"}; E lift ${s.lifts[i] === null ? "-" : s.lifts[i].toFixed(2)}`));
        console.log("\nspikes a day:", S.SHAPE.arms.map((a) => `${a} ${run.arms[a].map((d) => S.spikesOf(d)).join("/")}`).join("; "));
    } else console.log("--run --graph <file>, or --read");
}
function s3(days, g, h) { return days.reduce((q, d) => q + S.hzOf(d, g)[h], 0) / days.length; }
