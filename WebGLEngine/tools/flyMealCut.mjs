#!/usr/bin/env node
// WebGLEngine/tools/flyMealCut.mjs -- 2026-12-30 -- STAGE 19d: the cells of the male's brain that fire while sugar alone is tasted, and the synapses between them. brain/FLY_DAY_DEMO_WIP.md section 43.
//   node tools/flyMealCut.mjs --graph <his graph, as tools/flyTasteFetch.mjs left it> --fired <a folder of the trials' lists of cells, by place in his brain>      writes vendor/male-cns/sugar-circuit.json
// Gate: tools/ship/flyMeal-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as T from "../brain/flyTaste.mjs";
import { MEAL } from "../brain/flyMeal.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), of = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; }, graph = of("--graph"), from = of("--fired"); if (!graph || !from) { console.error("--graph and --fired are needed"); process.exit(2); }
const b = fs.readFileSync(graph), sha256 = createHash("sha256").update(b).digest("hex"), g = T.graphOf(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), net = T.subNet(g, g.brain), read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, f), "utf8")), file = read("vendor/male-cns/taste-circuit.json"), run = read("brain/flyDay-stage19.run.json"); if (sha256 !== file.graph.sha256) { console.error("that is not the graph the fetch left"); process.exit(1); }
const at = new Map(Array.from(net.ids, (x, i) => [x, i])), arm = T.ARMS.find((a) => a.animal === "his" && a.name === "sugar"), cells = T.cellsOf(arm, { file, index: at }), quiet = T.cellsOf({ ...arm, silence: true }, { file, index: at }).silence, keep = new Uint8Array(net.n), trials = [];
for (const n of fs.readdirSync(from).filter((x) => /^u-\d+-\d+\.json$/.test(x)).sort()) { const j = JSON.parse(fs.readFileSync(path.join(from, n), "utf8")); trials.push([j.hz, j.seed]); for (const [i] of j.fired) keep[i] = 1; } for (const i of [...cells.drive, ...cells.mn9, ...quiet]) keep[i] = 1;
const sub = T.subNet(net, keep), who = []; for (let i = 0; i < net.n; i++) if (keep[i]) who.push(i); const to = new Map(who.map((i, j) => [i, j])), my = (l) => l.map((i) => to.get(i));
const out = { what: "the cells of the male's brain that fire while sugar alone is tasted, and every synapse between them (fly day stage 19d, section 43)", dataset: file.dataset, license: file.license, citation: file.citation, graph: { sha256, of: "his brain" }, trials: { count: trials.length, "[Hz, seed]": trials }, m: T.weightOf(arm, run.k), drive: my(cells.drive), relay: my(quiet), mn9: my(cells.mn9), who, ids: Array.from(sub.ids), row: Array.from(sub.rowPtr), to: Array.from(sub.col), cnt: Array.from(sub.cnt) };
fs.writeFileSync(path.join(ENG, MEAL.file), JSON.stringify(out)); console.log(`${sub.n} cells, ${sub.E} pairs, ${sub.cnt.reduce((s, x) => s + Math.abs(x), 0)} synapses, ${trials.length} trials`);
