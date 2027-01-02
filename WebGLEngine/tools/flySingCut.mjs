#!/usr/bin/env node
// WebGLEngine/tools/flySingCut.mjs -- STAGE 18b: the cells of the male's nervous system that fire while his song command alone is driven, and the synapses between them. Registered first: brain/FLY_DAY_DEMO_WIP.md
// section 45 (c3eea2267e, before this file existed). 45.3's 40 trials of a second: 30 with nothing silenced, 10 with dPR1 silenced; and section 44's named cells, whether they fired or not.
//   node tools/flySingCut.mjs --graph <his graph, as tools/flyTasteFetch.mjs left it>      writes vendor/male-cns/song-cut.json
// Gate: tools/ship/flySingPage-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "../brain/flyTaste.mjs";
import * as S from "../brain/flySing.mjs";
import * as L from "../brain/lifShiuWgsl.mjs";
import { SING_PAGE } from "../brain/flySingPage.mjs";

const HERE = fileURLToPath(import.meta.url), ENG = path.resolve(path.dirname(HERE), ".."), read = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), named = ["command", "pulser", "dpr1", "tn1a", "wing"];
if (!isMainThread && workerData?.cut) {
    const net = T.graphOf(workerData.graph), g = S.groupsOf(JSON.parse(read(S.SING.file)), net.ids), p = T.paramsOf(workerData.m);
    for (const [seed, quiet] of workerData.jobs) {
        const rate = new Float64Array(net.n), silenced = new Uint8Array(net.n); for (const i of g.command) rate[i] = S.SING.hz; if (quiet) for (const i of g.dpr1) silenced[i] = 1;
        const st = L.makeState(net.n, T.TASTE.model.slots, p); st.spikes = { push() {} }; L.stepCpuActive(net, L.inputsOf(net.n, { rate, silenced }, p), st, S.SING.steps, { seed, p }); const fired = []; for (let i = 0; i < net.n; i++) if (st.counts[i]) fired.push(i); parentPort.postMessage(fired);
    }
} else if (isMainThread && process.argv[1] && path.resolve(process.argv[1]) === HERE) {
    const at = process.argv.indexOf("--graph"), b = at > 0 ? fs.readFileSync(process.argv[at + 1]) : null; if (!b || createHash("sha256").update(b).digest("hex") !== S.SING.graph) { console.error("--graph <the graph the fetch left>"); process.exit(1); }
    const graph = new SharedArrayBuffer(b.length); new Uint8Array(graph).set(b); const net = T.graphOf(graph), g = S.groupsOf(JSON.parse(read(S.SING.file)), net.ids), taste = JSON.parse(read("vendor/male-cns/taste-circuit.json")), m = 1 / taste.scale.k, C = SING_PAGE.cutFrom;
    const jobs = [...C.whole.map((s) => [s, false]), ...C.quiet.map((s) => [s, true])], keep = new Uint8Array(net.n); let done = 0; for (const n of named) for (const i of g[n]) keep[i] = 1;
    await Promise.all([0, 1, 2].map((w) => new Promise((ok, no) => { const k = new Worker(HERE, { workerData: { cut: true, graph, m, jobs: jobs.filter((_, i) => i % 3 === w) } }); k.on("message", (l) => { done++; for (const i of l) keep[i] = 1; }); k.on("error", no); k.on("exit", ok); }))); if (done !== jobs.length) throw new Error("a trial is missing");
    const sub = T.subNet(net, keep), who = []; for (let i = 0; i < net.n; i++) if (keep[i]) who.push(i); const to = new Map(who.map((i, j) => [i, j])), my = (l) => l.map((i) => to.get(i));
    const out = { what: "the cells of the male's nervous system that fire while his song command alone is driven, with his named song cells and wing motor neurons, and every synapse between them (fly day stage 18b, section 45)", dataset: taste.dataset, license: taste.license, graph: S.SING.graph,
        trials: C, m, n: sub.n, command: my(g.command), dpr1: my(g.dpr1), four: my([...g.sine, ...g.pulse]), who, ids: Array.from(sub.ids), row: Array.from(sub.rowPtr), to: Array.from(sub.col), cnt: Array.from(sub.cnt) };
    fs.writeFileSync(path.join(ENG, SING_PAGE.cut.file), JSON.stringify(out) + "\n"); console.log(`${sub.n} cells, ${sub.E} pairs, ${jobs.length} trials`);
}
