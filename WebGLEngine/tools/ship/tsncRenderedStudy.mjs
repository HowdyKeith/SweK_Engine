// WebGLEngine/tools/ship/tsncRenderedStudy.mjs -- UNNUMBERED. Export-free command (logic: tools/ship/tsncRendered.mjs, gate: tools/ship/tsncRendered-selfcheck.mjs). No GPU, no browser.
//   node tools/ship/tsncRenderedStudy.mjs [--cache <folder>] [--limit <n sets>] [--jobs 3] [--size 2048]        on the rig: the TSNC bundles, decoded by render/tsncDecode.js
//   node tools/ship/tsncRenderedStudy.mjs --decoded <folder> --sets <folder> --out <file>         anywhere: <folder>/<set>/<codec>/{diff,norm,arm}.png, already decoded
// Bundles: <preset>__<set>.tsnc in ~/.swek/peerjobs/cache/tsnc-own-sets-{low,high} (SWEK_TSNC_BUNDLES = one folder with them all); sources: <set>__{diff,norm,arm}.png in ~/.swek/tsnc/sets (SWEK_TSNC_SETS, --sets).
// Writes render/tsnc-rendered.json; exits 1 if a set gave no score. One worker thread per set.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as R from "./tsncRendered.mjs";
import { bundleFiles, SOURCES } from "./tsncWebgpuDecode.mjs";
import { decodePNG } from "./pngCoverage.mjs";
import { parseTsnc, decodeCpu } from "../../render/tsncDecode.js";
import { parseOrExit } from "./cliArgs.mjs";

const cli = isMainThread ? parseOrExit("tsncRenderedStudy", { values: { "--cache": "path", "--limit": "number", "--jobs": "number", "--size": "number", "--decoded": "path", "--sets": "path", "--out": "path" } }) : null, arg = (k, d) => cli.values[k] ?? d, N = isMainThread ? Number(arg("--size", R.N)) : workerData.N;      // --size is for the gate's small pictures; the report says it. --cache is taken because the study runner hands one to every study; nothing is kept in it here
const png = (f) => { const p = decodePNG(fs.readFileSync(f)); if (p.width !== N || p.height !== N) throw new Error(`${path.basename(f)} is ${p.width}x${p.height}, not ${N}`); return { data: p.data, ch: p.channels }; };
const maps = (pre) => Object.fromEntries(R.CHANNELS.map((c) => [c, png(`${pre}${c}.png`)]));
const bundle = (f) => { const b = parseTsnc(fs.readFileSync(f)); if (b.images !== 3) throw new Error(`${path.basename(f)} holds ${b.images} images, not 3`); const o = decodeCpu(b, N); return Object.fromEntries(R.CHANNELS.map((c, i) => [c, { data: o[i], ch: 4 }])); };
if (!isMainThread) {
    const { set, sets, codecs } = workerData, t0 = Date.now();
    try { parentPort.postMessage({ set, ...R.scoreSet(maps(path.join(sets, set + "__")), codecs.map(([n, kind, p]) => [n, () => (kind === "bundle" ? bundle(p) : maps(p + path.sep))]), { w: N, h: N }), seconds: Math.round((Date.now() - t0) / 1000) }); }
    catch (e) { parentPort.postMessage({ set, problem: String(e && e.message || e).slice(0, 300) }); }
} else {
    const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
    const root = path.join(os.homedir(), ".swek", "peerjobs", "cache"), sets = arg("--sets", process.env.SWEK_TSNC_SETS || path.join(os.homedir(), ".swek", "tsnc", "sets")), decoded = arg("--decoded", ""), out = path.resolve(ENG, arg("--out", "render/tsnc-rendered.json"));
    const jobs = Math.max(1, Math.min(Number(arg("--jobs", "3")), os.cpus().length)), limit = Number(arg("--limit", "0")) || 0, plan = {}, problems = [], t0 = Date.now(), dirs = (d) => (fs.existsSync(d) ? fs.readdirSync(d).filter((x) => fs.statSync(path.join(d, x)).isDirectory()).sort() : []);
    if (decoded) { for (const s of dirs(decoded)) plan[s] = dirs(path.join(decoded, s)).map((c) => [c, "png", path.join(decoded, s, c)]); if (!Object.keys(plan).length) problems.push(`no sets in ${decoded}`); }
    else for (const src of SOURCES) { const d = process.env.SWEK_TSNC_BUNDLES || path.join(root, src.study), fl = bundleFiles(fs.existsSync(d) ? fs.readdirSync(d) : [], src.preset, d); if (!fl.length) problems.push(`no ${src.preset} bundles in ${d}`); for (const b of fl) (plan[b.set] ||= []).push([src.preset, "bundle", b.file]); }
    const queue = Object.keys(plan).sort().slice(0, limit || undefined), rows = {}, want = queue.length;
    const one = (set) => new Promise((ok) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { set, sets, N, codecs: plan[set] } }); let r = null; w.on("message", (m) => { r = m; }); w.on("error", (e) => { r = { set, problem: String(e.message).slice(0, 300) }; }); w.on("exit", () => ok(r || { set, problem: "the worker ended without an answer" })); });
    await Promise.all(Array.from({ length: jobs }, async () => { for (let s; (s = queue.shift());) { console.log("  " + s + " ..."); const r = await one(s); if (r.problem) problems.push(`${s}: ${r.problem}`); else { const { set, ...row } = r; rows[set] = row; } console.log("  " + s + ": " + (r.problem || Object.entries(r.codecs).map(([c, v]) => `${c} ${v.flip}`).join(", ") + `  (${r.seconds} s)`)); } }));
    const report = { study: "tsnc-rendered", ok: want > 0 && !problems.length && Object.keys(rows).length === want, problems, size: N, lights: R.LIGHTS, sets: Object.fromEntries(Object.keys(rows).sort().map((k) => [k, rows[k]])), minutes: Math.round((Date.now() - t0) / 6000) / 10, host: os.hostname(), platform: process.platform, node: process.version, at: new Date().toISOString() };
    fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(report, null, 1) + "\n");
    console.log(`tsncRenderedStudy: ${report.ok ? "OK" : "FAILED"}; ${Object.keys(rows).length}/${want} sets in ${report.minutes} minutes`); for (const p of problems) console.log("  " + p);
    process.exit(report.ok ? 0 : 1);
}
