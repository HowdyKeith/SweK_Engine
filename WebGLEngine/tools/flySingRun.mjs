#!/usr/bin/env node
// WebGLEngine/tools/flySingRun.mjs -- STAGE 18: THE MALE SINGS BACK. Registered first: brain/FLY_DAY_DEMO_WIP.md section 44 (79a8a7a76f, before this file existed).
//   node tools/flySingRun.mjs --run --graph <his graph, as tools/flyTasteFetch.mjs left it> [--workers 3]      writes brain/flyDay-stage18.run.json, once; prints no result
//   node tools/flySingRun.mjs --read                                                                         the one reader
// Gate: tools/ship/flySing-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "../brain/flyTaste.mjs";
import * as S from "../brain/flySing.mjs";
import * as D from "../brain/flyDaySong.mjs";

const HERE = fileURLToPath(import.meta.url), ENG = path.resolve(path.dirname(HERE), ".."), read = (f) => fs.readFileSync(path.join(ENG, f)), sha = (b) => createHash("sha256").update(b).digest("hex"), of = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
if (!isMainThread && workerData?.sing) {
    const net = T.graphOf(workerData.graph), groups = S.groupsOf(JSON.parse(read(S.SING.file)), net.ids), ear = D.modelOf(JSON.parse(read(D.SONG.circuit.file)));
    parentPort.on("message", ({ j, a, seed }) => { const t = S.singTrial(net, groups, a, seed); t.heard = S.listen(ear, S.loudnessOf(t.song), S.earSeedOf(j)); parentPort.postMessage({ j, t }); }); parentPort.postMessage({ ready: true });
} else if (isMainThread && process.argv[1] && path.resolve(process.argv[1]) === HERE) {
    const out = path.join(ENG, S.SING.run);
    if (process.argv.includes("--run")) {
        if (fs.existsSync(out)) { console.error("the run is made once, and it is there"); process.exit(1); } if (!of("--graph")) { console.error("--graph"); process.exit(2); }
        const b = fs.readFileSync(of("--graph")), hash = sha(b); if (hash !== S.SING.graph) { console.error("that is not the graph the fetch left"); process.exit(1); } if (sha(read(D.SONG.circuit.file)) !== D.SONG.circuit.sha256) { console.error("that is not the ear 12b ran on"); process.exit(1); }
        const graph = new SharedArrayBuffer(b.length); new Uint8Array(graph).set(b); const net = T.graphOf(graph), text = read(S.SING.file), file = JSON.parse(text), g = S.groupsOf(file, net.ids), into = S.inputsTo(net), mouth = [...g.sine, ...g.pulse], k = JSON.parse(read("vendor/male-cns/taste-circuit.json")).scale.k;
        const picked = S.controlsOf(file, net, g), two = (l) => S.twoStep(net, l, mouth, into), controls = picked.map(([type, size]) => ({ type, size, two: two(g[`type ${type}`]) })), six = ["command", "pulser", "dpr1", "tn1a", "sine", "pulse", "wing"];
        const arms = S.armsOf(picked.map((c) => c[0])).map((a) => ({ ...a, m: a.times === null ? 1 : a.times / k, trials: [] })), jobs = arms.flatMap((a) => a.seeds.map((seed) => ({ a, seed }))).map((x, j) => ({ ...x, j })), t0 = Date.now(); let next = 0, done = 0;
        await Promise.all(Array.from({ length: Math.min(3, Math.max(1, Number(of("--workers")) || 3)) }, () => new Promise((ok, no) => {
            const w = new Worker(HERE, { workerData: { sing: true, graph } }), give = () => { if (next < jobs.length) { const { j, a: { drive, silence, hz, m }, seed } = jobs[next++]; w.postMessage({ j, a: { drive, silence, hz, m }, seed }); } else w.terminate().then(ok); };
            w.on("message", (x) => { if (!x.ready) { const { a, seed } = jobs[x.j]; a.trials[a.seeds.indexOf(seed)] = x.t; if (++done % 10 === 0) console.log(`${done} of ${jobs.length} trials, ${Math.round((Date.now() - t0) / 1000)} s`); } give(); }); w.on("error", no); })));
        const counts = Object.fromEntries(six.map((n) => [n, g[n].length])), wires = Object.fromEntries(six.slice(0, 4).map((a) => [a, Object.fromEntries(six.map((e) => [e, S.direct(net, g[a], g[e])]))]));
        fs.writeFileSync(out, JSON.stringify({ section: S.SING.section, registeredAt: S.SING.registeredAt, graph: hash, song: sha(text), code: sha(read("brain/flySing.mjs")), k, cells: counts, two: Object.fromEntries(six.slice(0, 4).map((n) => [n, two(g[n])])), size: { command: g.command.map((i) => S.outOf(net, i)) }, wires, controls, arms }).replace(/\{"seed"/g, '\n{"seed"') + "\n");
        console.log(`written: ${jobs.length} trials, ${Math.round((Date.now() - t0) / 1000)} s`);
    } else if (process.argv.includes("--read")) {
        const run = JSON.parse(fs.readFileSync(out, "utf8")), s = S.score(run); for (const [k, r] of Object.entries(s.rows)) console.log(k.padEnd(9), r.held === null ? "NOT WEIGHED" : r.held ? "CAME  " : "MISSED", r.forecast.toFixed(2), r.said);
        console.log(`HIS SONG COMMAND SINGS BY HIS OWN WIRING: ${s.claim} (forecast ${S.SING.forecast.CLAIM}); Brier ${S.brierOf(s).toFixed(3)}`); const f = (x) => x.toFixed(1).padStart(6);
        console.log("\narm                          spikes    dPR1  TN1A   hg1   ps1  wing  relay  heard  beat"); for (const [n, x] of Object.entries(s.stats)) console.log(n.padEnd(26), String(Math.round(x.spikes)).padStart(8), f(x.rate.dpr1), f(x.rate.tn1a), f(x.rate.sine), f(x.rate.pulse), f(x.rate.wing), f(x.relay), ` ${x.heard}/${x.n}  ${x.beat}/${x.n}`);
        console.log("\nsynapses, with signs:", JSON.stringify(run.wires), "\ntwo steps onto the four:", JSON.stringify(run.two), JSON.stringify(run.controls));
    } else console.log("--run --graph <file>, or --read");
}
