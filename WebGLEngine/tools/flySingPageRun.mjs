#!/usr/bin/env node
// WebGLEngine/tools/flySingPageRun.mjs -- STAGE 18b: HE SINGS TO HER BY HIS OWN WIRING. Registered first: brain/FLY_DAY_DEMO_WIP.md section 45 (c3eea2267e, before this file existed).
//   node tools/flySingPageRun.mjs --run --graph <his graph, as tools/flyTasteFetch.mjs left it>      CUT's and LONG's trials and the 80 courtships in node: writes brain/flyDay-stage18b.node.json, once; prints no result
//   node tools/ship/flyDay.mjs --stage 18b --out brain/flyDay-stage18b-page.json                      the page's 8 courtships
//   node tools/flySingPageRun.mjs --read                                                             the one reader
// Gate: tools/ship/flySingPage-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "../brain/flyTaste.mjs";
import * as S from "../brain/flySing.mjs";
import * as SP from "../brain/flySingPage.mjs";
import * as CP from "../brain/flyDayCourtPage.mjs";

const HERE = fileURLToPath(import.meta.url), ENG = path.resolve(path.dirname(HERE), ".."), P = SP.SING_PAGE, read = (f) => fs.readFileSync(path.join(ENG, f)), sha = (b) => createHash("sha256").update(b).digest("hex");
/** fetch, from the tree. */
const fromDisk = async (url) => ({ ok: true, arrayBuffer: async () => { const b = read(url); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); } });
if (!isMainThread && workerData?.sing18b) {
    const g = T.graphOf(workerData.graph), cells = S.groupsOf(JSON.parse(read(S.SING.file)), g.ids), kit = await CP.courtKitOf({ fetchFn: fromDisk, root: "" }), circuit = await SP.songKitOf({ fetchFn: fromDisk, root: "" });
    parentPort.on("message", async (j) => {
        if (j.kind === "act") { const [c] = await SP.singAct({ kit, circuit, way: j.way, courtships: [SP.courtshipOf(j.k)], yieldNow: () => null }); delete c.b.ms; delete c.b.drives; parentPort.postMessage({ j, out: c }); }
        else { const plan = j.kind === "long" ? SP.pieces(P.long.ms, P.long.off) : SP.pieces(1000); parentPort.postMessage({ j, out: { seed: j.seed, whole: SP.wholeTrial(g, cells.command, [...cells.sine, ...cells.pulse], circuit.m, j.seed, plan), cut: SP.cutTrial(circuit, j.seed, plan) } }); }
    }); parentPort.postMessage({});
} else if (isMainThread && process.argv[1] && path.resolve(process.argv[1]) === HERE) {
    const out = path.join(ENG, P.files.node);
    if (process.argv.includes("--run")) {
        if (fs.existsSync(out)) { console.error("the run is made once, and it is there"); process.exit(1); } const at = process.argv.indexOf("--graph"), b = at > 0 ? fs.readFileSync(process.argv[at + 1]) : null; if (!b || sha(b) !== S.SING.graph) { console.error("--graph <the graph the fetch left>"); process.exit(1); }
        const graph = new SharedArrayBuffer(b.length); new Uint8Array(graph).set(b); const jobs = [...P.long.seeds.map((seed) => ({ kind: "long", seed })), ...P.cutTrials.map((seed) => ({ kind: "cut", seed })), ...P.ways.flatMap((way) => P.courtships.map((k) => ({ kind: "act", way, k })))], got = new Map(), t0 = Date.now(); let n = 0;
        await Promise.all([0, 1, 2].map(() => new Promise((ok, no) => { const w = new Worker(HERE, { workerData: { sing18b: true, graph } }), give = () => (n < jobs.length ? w.postMessage(jobs[n++]) : w.terminate().then(ok)); w.on("message", (x) => { if (x.j) { got.set(JSON.stringify(x.j), x.out); if (got.size % 10 === 0) console.log(`${got.size} of ${jobs.length}, ${Math.round((Date.now() - t0) / 1000)} s`); } give(); }); w.on("error", no); })));
        const of = (f) => jobs.filter(f).map((j) => got.get(JSON.stringify(j))), modules = Object.fromEntries(SP.MODULES.map((m) => [m, sha(read(m))]));
        fs.writeFileSync(out, JSON.stringify({ section: P.section, registeredAt: P.registeredAt, graph: S.SING.graph, modules, cut: of((j) => j.kind === "cut"), long: of((j) => j.kind === "long"), own: of((j) => j.way === "own"), quiet: of((j) => j.way === "quiet") }) + "\n"); console.log(`written: ${jobs.length} jobs, ${Math.round((Date.now() - t0) / 1000)} s`);
    } else if (process.argv.includes("--read")) {
        const node = JSON.parse(fs.readFileSync(out)), page = JSON.parse(read(P.files.page)), s = await SP.readRows({ node, page, read }); for (const [k, r] of Object.entries(s.rows)) console.log(k.padEnd(8), r.held ? "CAME  " : "MISSED", r.forecast.toFixed(2), r.said);
        console.log(`HE SINGS TO HER BY HIS OWN WIRING, AND THE PAGE SHOWS IT: ${s.claim} (forecast ${P.forecast.CLAIM}); Brier ${SP.brierOf(s).toFixed(3)}`); for (const k of ["cut", "long"]) console.log(k, node[k].map((t) => `${t.seed}: ${t.whole.join("+")} | ${t.cut.join("+")}`).join("; "));
        const avg = (l) => l.reduce((a, x) => a + x, 0) / l.length; for (const w of P.ways) console.log(w, "in front", (100 * avg(node[w].map((c) => c.b.scores.share))).toFixed(1), "% ; H", avg(node[w].map((c) => c.b.her.H)).toFixed(3), "; hg1, ps1 Hz a cell", avg(node[w].map((c) => (c.b.song.cells[0] + c.b.song.cells[1]) / 120)).toFixed(1), avg(node[w].map((c) => (c.b.song.cells[2] + c.b.song.cells[3]) / 120)).toFixed(1), "; GF spikes", avg(node[w].map((c) => c.b.groups.gf.L + c.b.groups.gf.R)).toFixed(0));
    } else console.log("--run --graph <file>, or --read");
}
