#!/usr/bin/env node
// WebGLEngine/tools/flyTasteLoop.mjs -- 2026-12-29 -- STAGE 19c: IS THE BITTER RUNAWAY ONE SMALL LOOP OF CELLS? Registered first: brain/FLY_DAY_DEMO_WIP.md section 41 (committed at 348ed483ba, before this file existed).
//   node tools/flyTasteLoop.mjs --run --graph <his graph, as the fetch left it> --cells <[[body, type, superclass, side, transmitter, taste name], ...] of its bodies> [--workers 2]    writes brain/flyDay-stage19c.run.json, once; prints no result
//   node tools/flyTasteLoop.mjs --read                                                                                                              the one reader
// Gate: tools/ship/flyTasteLoop-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "../brain/flyTaste.mjs";
import * as L from "../brain/lifShiuWgsl.mjs";

const HERE = fileURLToPath(import.meta.url), ENG = path.resolve(path.dirname(HERE), ".."), sha = (b) => createHash("sha256").update(b).digest("hex");
/** Section 41.3. `his` and `sham`: the synapses those cells of his make on each other; `hers`: hers. */
export const LOOP = Object.freeze({ file: "brain/flyDay-stage19c.run.json", circuit: "vendor/male-cns/taste-circuit.json", graph: "c3429a41188fc932", bar: 77453, steps: 10000, seeds: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19], loop: "lLN1_bc", sham: "KCg-m", his: 86864, shamHis: 414893, hers: 40546,
    bars: Object.freeze({ many: 5, few: 1, hz: 20, holds: 0.8 }), forecast: Object.freeze({ AGAIN: 0.92, LOOP: 0.88, SHAM: 0.85, SUGAR: 0.80, BOTH: 0.75, HOLDS: 0.88 }) });
export const ARMS = Object.freeze([["bitter", 1, null], ["bitter, LOOP", 1, "lLN1_bc"], ["bitter, SHAM", 1, "KCg-m"], ["sugar", 0, null], ["sugar, LOOP", 0, "lLN1_bc"], ["both, LOOP", 2, "lLN1_bc"]].map(([name, drive, cut]) => Object.freeze({ name, drive, cut })));
export const factorOf = (k) => (LOOP.hers * k) / LOOP.his;
/** The net's counts with the synapses of the cells of `type` on each other times `f`: { cnt, synapses }. */
export function cutLoop(net, types, type, f) { const cnt = Float32Array.from(net.cnt); let synapses = 0; if (type) for (let i = 0; i < net.n; i++) if (types[i] === type) for (let e = net.rowPtr[i]; e < net.rowPtr[i + 1]; e++) if (types[net.col[e]] === type) { synapses += Math.abs(net.cnt[e]); cnt[e] *= f; } return { cnt, synapses }; }
/** One second from rest, stopped once it has passed the bar: { arm, seed, spikes, steps, ran, mn9: [left, right] }. */
export function trial(net, cells, { arm, seed, hz, p, bar = LOOP.bar, steps = LOOP.steps }) {
    const rate = new Float64Array(net.n), quiet = new Uint8Array(net.n), st = L.makeState(net.n, 36, p), mn9 = cells.mn9.map(() => 0); let spikes = 0, s = 0; for (const i of cells.drive) rate[i] = hz; st.ring = Float32Array.from(st.ring); st.spikes = { push(x) { spikes++; const i = cells.mn9.indexOf(Array.isArray(x) ? x[1] : x?.i ?? x); if (i >= 0) mn9[i]++; } };
    const input = L.inputsOf(net.n, { rate, silenced: quiet }, p); for (; s < steps && spikes <= bar; s += 100) L.stepCpuActive(net, input, st, 100, { seed, p }); return { arm, seed, spikes, steps: s, ran: spikes > bar, mn9 };
}
export function score(trials) {
    const of = (name) => trials.filter((t) => ARMS[t.arm].name === name), whole = ARMS.every((a) => of(a.name).length === LOOP.seeds.length && LOOP.seeds.every((s) => of(a.name).some((t) => t.seed === s))), ran = (n) => of(n).filter((t) => t.ran).length, hz = (n) => of(n).reduce((s, t) => s + (t.mn9[0] + t.mn9[1]) / 2, 0) / of(n).length, b = LOOP.bars, rows = {};
    if (!whole) return { whole, rows, claim: "NOT READ" }; const put = (id, held, said) => { rows[id] = { held, said, forecast: LOOP.forecast[id] }; };
    put("AGAIN", ran("bitter") >= b.many, `${ran("bitter")} of 10 ran away`); put("LOOP", ran("bitter, LOOP") <= b.few, `${ran("bitter, LOOP")} of 10 ran away`); put("SHAM", ran("bitter, SHAM") >= b.many, `${ran("bitter, SHAM")} of 10 ran away`);
    put("SUGAR", hz("sugar, LOOP") >= b.hz && ran("sugar, LOOP") <= b.few, `MN9 at ${hz("sugar, LOOP").toFixed(2)} Hz, ${ran("sugar, LOOP")} of 10 ran away (nothing cut: ${hz("sugar").toFixed(2)} Hz, ${ran("sugar")})`); put("BOTH", ran("both, LOOP") <= b.few, `${ran("both, LOOP")} of 10 ran away`);
    const ok = rows.SUGAR.held && rows.BOTH.held; put("HOLDS", ok ? hz("both, LOOP") <= b.holds * hz("sugar, LOOP") : null, `MN9 at ${hz("both, LOOP").toFixed(2)} Hz with both, ${hz("sugar, LOOP").toFixed(2)} with sugar`);
    return { whole, rows, claim: !rows.AGAIN.held ? "UNDECIDED" : !rows.LOOP.held ? "REFUTED" : rows.SHAM.held ? "SUPPORTED" : "UNDECIDED" };
}
function setUp({ graph, cells, k }) {
    const b = fs.readFileSync(graph), g = T.graphOf(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), net = T.subNet(g, g.brain), info = new Map(JSON.parse(fs.readFileSync(cells)).map((c) => [c[0], c[5] || c[1] || ""])), at = new Map(), file = JSON.parse(fs.readFileSync(path.join(ENG, LOOP.circuit))), types = Array.from(net.ids, (x, i) => { at.set(x, i); return info.get(x) ?? ""; });
    return { net, types, plans: ARMS.map((a) => { const arm = T.ARMS[a.drive]; return { ...T.cellsOf(arm, { file, index: at }), hz: arm.hz, p: T.paramsOf(T.weightOf(arm, k)) }; }) };
}
if (!isMainThread && workerData?.tasteLoop) {
    const { net, types, plans } = setUp(workerData), f = factorOf(workerData.k), cut = new Map();
    parentPort.on("message", (j) => { if (!j) process.exit(0); const a = ARMS[j.arm]; if (!cut.has(a.cut)) { const c = cutLoop(net, types, a.cut, f); if ((a.cut === LOOP.loop && c.synapses !== LOOP.his) || (a.cut === LOOP.sham && c.synapses !== LOOP.shamHis)) throw new Error(`flyTasteLoop: ${c.synapses} synapses in the loop of ${a.cut}`); cut.set(a.cut, { ...net, cnt: c.cnt }); } const q = plans[j.arm]; parentPort.postMessage(trial(cut.get(a.cut), q, { ...j, hz: q.hz, p: q.p })); }); parentPort.postMessage(null);
} else if (process.argv[1] && path.resolve(process.argv[1]) === HERE) {
    const arg = (n) => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; }, to = path.join(ENG, LOOP.file);
    if (process.argv.includes("--read")) { const r = score(JSON.parse(fs.readFileSync(to)).trials); let sum = 0, n = 0; for (const [id, x] of Object.entries(r.rows)) { if (x.held !== null) { sum += (x.forecast - (x.held ? 1 : 0)) ** 2; n++; } console.log(id.padEnd(6), x.held === null ? "NOT WEIGHED" : x.held ? "CAME  " : "MISSED", x.said, "| forecast", x.forecast); } console.log(`Brier ${(sum / n).toFixed(4)} over ${n}\nTHE RUNAWAY IS HIS lLN1_bc LOOP: ${r.claim}`); }
    else if (process.argv.includes("--run") && arg("--graph") && arg("--cells")) {
        if (fs.existsSync(to)) throw new Error(`flyTasteLoop: ${LOOP.file} is there already; the registered run is made once`); const g = sha(fs.readFileSync(arg("--graph"))); if (!g.startsWith(LOOP.graph)) throw new Error("flyTasteLoop: that is not his graph"); const k = JSON.parse(fs.readFileSync(path.join(ENG, LOOP.circuit))).scale.k;
        const jobs = LOOP.seeds.flatMap((seed) => ARMS.map((_, arm) => ({ arm, seed }))), all = jobs.length, trials = [], t0 = Date.now(), n = Math.max(1, Math.min(4, +arg("--workers") || 2));
        await Promise.all(Array.from({ length: n }, () => new Promise((ok, no) => { const w = new Worker(HERE, { workerData: { tasteLoop: true, graph: arg("--graph"), cells: arg("--cells"), k } }); w.on("error", no); w.on("exit", ok); w.on("message", (r) => { if (r) { trials.push(r); console.log(`${trials.length} of ${all} trials, ${Math.round((Date.now() - t0) / 1000)} s`); } w.postMessage(jobs.shift() || null); }); })));
        trials.sort((a, b) => a.arm - b.arm || a.seed - b.seed); fs.writeFileSync(to, JSON.stringify({ section: 41, registeredAt: "348ed483ba", graph: g, cells: sha(fs.readFileSync(arg("--cells"))), k, factor: factorOf(k), code: sha(fs.readFileSync(HERE)), arms: ARMS.map((a) => a.name), trials }) + "\n"); console.log("written:", LOOP.file);
    } else { console.log("node tools/flyTasteLoop.mjs --run --graph <file> --cells <file> [--workers 2] | --read"); process.exitCode = 1; }
}
