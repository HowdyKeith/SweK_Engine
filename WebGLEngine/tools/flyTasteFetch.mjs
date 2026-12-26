// WebGLEngine/tools/flyTasteFetch.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyTaste-selfcheck.mjs (its pure parts, and end to end on made-up tables).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 31 (committed at 364441271, before this file existed).
//
//   node tools/flyTasteFetch.mjs --tables <dir> --shiu <dir> --her-annotations <file> --graph <file outside the repo> [--python <python3>]
//
// THE FETCH OF STAGE 19a (31.2, 31.5): vendor/male-cns/taste-circuit.json out of the male's three flat tables (<tables>, vendor/male-cns/PROVENANCE.md) and the female's three files (Shiu's two in <shiu>, FlyWire's
// annotations). All six are on the machine already; it downloads nothing. It
//   1. stops, writing nothing, if a file it would write is there already, if --graph is inside the repo, or unless each of the six has the pinned sha256 (brain/flyTaste.SOURCES);
//   2. runs tools/maleCnsTasteExtract.py twice, both at once (python -I, which needs numpy and pyarrow), each into a new folder beside --graph, and compares the two files without their fetchedAt and the two graphs;
//   3. if they are the same, keeps the first: the file in vendor/male-cns, the graph at --graph (it is too big for the repo), and the record, brain/flyDay-stage19.fetch.json.
// It prints the size of the tables and the hashes. NOTHING IT PRINTS IS ABOUT TASTE: no cell, no scale, no sum. The one reader is tools/flyDayStage19aAgg.mjs, after the file and its record are committed.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as Ear from "../brain/flyEar.mjs";
import * as T from "../brain/flyTaste.mjs";
import { fileSha } from "./flyEarFetch.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), REPO = path.resolve(ENG, "..");
const FLAGS = Object.freeze({ "--tables": "tables", "--shiu": "shiu", "--her-annotations": "herAnnotations", "--graph": "graph", "--python": "python" });

/** The command's arguments: { ok, tables, shiu, herAnnotations, graph, python }, or { ok: false }. Each flag takes one value, once; all but --python are needed. */
export function argsOf(argv) {
    const got = {};
    for (let i = 0; i < argv.length; i += 2) {
        const k = FLAGS[argv[i]], v = argv[i + 1];
        if (!k || k in got || !v || v.startsWith("--")) return { ok: false };
        got[k] = v;
    }
    return ["tables", "shiu", "herAnnotations", "graph"].every((k) => got[k]) ? { ok: true, python: "python3", ...got } : { ok: false };
}
/** Where the six files are, by SOURCES' names. */
export const filesOf = (A) => ({ ...Object.fromEntries(Ear.TABLES.map((k) => [k, path.join(A.tables, T.SOURCES[k].file)])),
    herConnectivity: path.join(A.shiu, T.SOURCES.herConnectivity.file), herCompleteness: path.join(A.shiu, T.SOURCES.herCompleteness.file), herAnnotations: A.herAnnotations });
/** Whether `file` is `dir` or in it. */
export function within(dir, file) { const rel = path.relative(path.resolve(dir), path.resolve(file)); return rel !== ".." && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel); }   // win32-ok: only a leading ".." + path.sep is read, so the backslashes are the right ones
/** The extract's command line: [program, args] (run in the engine's folder). The rules go with it: the extract has none of its own. */
export function extractCommand(python, files, out, graph) {
    return [python, ["-I", "tools/maleCnsTasteExtract.py", "--annotations", files.annotations, "--weights", files.weights, "--neurotransmitters", files.neurotransmitters, "--her-connectivity", files.herConnectivity,
        "--her-completeness", files.herCompleteness, "--her-annotations", files.herAnnotations, "--rules", JSON.stringify(T.TASTE.rules), "--name", T.TASTE.name, "--out", out, "--graph", graph]];
}
const spawned = ([program, args]) => new Promise((done) => { let said = ""; const p = spawn(program, args, { cwd: ENG });
    p.stdout.on("data", (d) => { said += d; }); p.stderr.on("data", (d) => { said += d; }); p.on("error", (e) => done({ status: 1, said: String(e) })); p.on("close", (status) => done({ status, said })); });

/** The fetch. The gate hands it another root and made-up files' pins. Returns the record; throws with nothing written if anything is not as it must be. */
export async function main(argv, { root = ENG, repo = REPO, pins = T.SOURCES, run = spawned, log = (l) => console.log(l) } = {}) {
    const A = argsOf(argv);
    if (!A.ok) throw new Error("usage: node tools/flyTasteFetch.mjs --tables <dir> --shiu <dir> --her-annotations <file> --graph <file outside the repo> [--python <python3>]");
    const F = T.TASTE.files, at = { circuit: path.join(root, F.circuit), fetch: path.join(root, F.fetch), graph: path.resolve(A.graph) }, files = filesOf(A), tables = {};
    if (within(repo, at.graph)) throw new Error("flyTasteFetch: --graph is inside the repo; his brain's graph is kept outside it (31.5)");
    for (const f of Object.values(at)) if (fs.existsSync(f)) throw new Error(`flyTasteFetch: ${f} is there already (a fetch is never written over)`);
    for (const [k, p] of Object.entries(files)) {
        if (!fs.existsSync(p)) throw new Error(`flyTasteFetch: ${p} is not there`);
        tables[k] = { file: pins[k].file, bytes: fs.statSync(p).size, sha256: fileSha(p) };
        log(`[flyTasteFetch] ${tables[k].file}: ${tables[k].bytes} bytes, sha256 ${tables[k].sha256.slice(0, 16)}... ${tables[k].sha256 === pins[k].sha256 ? "is the pinned one" : "IS NOT THE PINNED ONE"}`);
    }
    if (Object.keys(pins).some((k) => (tables[k] || {}).sha256 !== pins[k].sha256)) throw new Error("flyTasteFetch: a file is not the pinned one: nothing is written");
    const tmp = fs.mkdtempSync(path.join(path.dirname(at.graph), "taste-fetch-"));
    try {
        const extracts = await Promise.all([1, 2].map(async (i) => {
            const out = path.join(tmp, `circuit-${i}.json`), graph = path.join(tmp, `graph-${i}.bin`), t0 = Date.now(), r = await run(extractCommand(A.python, files, out, graph));
            if (r.status !== 0) throw new Error(`flyTasteFetch: the extract (run ${i}) exited ${r.status}: ${r.said.slice(-600)}`);
            const text = fs.readFileSync(out, "utf8");
            return { out, file: graph, sha256: Ear.sha256(text), canonical: Ear.sha256(Ear.canonicalCircuit(text)), graph: fileSha(graph), seconds: (Date.now() - t0) / 1000, printed: r.said.trim().replaceAll(tmp + path.sep, "") };
        }));
        for (const e of extracts) log(`[flyTasteFetch] (${e.seconds.toFixed(1)} s) ${e.printed}`);
        if (extracts[0].canonical !== extracts[1].canonical || extracts[0].graph !== extracts[1].graph) throw new Error("flyTasteFetch: the two extracts differ (beyond fetchedAt): nothing is written");
        const version = (args) => { const r = spawnSync(A.python, args, { encoding: "utf8" }); return r.status === 0 ? r.stdout.trim() : null; }, bytes = (p) => fs.statSync(p).size;
        const record = { round: T.TASTE.round, section: T.TASTE.registration.section, registeredAt: T.TASTE.registration.registeredAt, what: `the fetch of ${F.circuit} (31.2)`, when: new Date().toISOString(), tables, url: T.TASTE.tables.url,
            extracts: extracts.map(({ sha256, canonical, graph, seconds, printed }) => ({ sha256, canonical, graph, seconds, printed })), circuit: { path: F.circuit, bytes: bytes(extracts[0].out), sha256: extracts[0].sha256 },
            graph: { file: F.graph, bytes: bytes(extracts[0].file), sha256: extracts[0].graph, where: "outside the repo" }, command: "node tools/flyTasteFetch.mjs --tables <dir> --shiu <dir> --her-annotations <file> --graph <file>",
            node: process.version, python: version(["--version"]), numpy: version(["-I", "-c", "import numpy; print(numpy.__version__)"]), pyarrow: version(["-I", "-c", "import pyarrow; print(pyarrow.__version__)"]) };
        fs.writeFileSync(at.circuit, fs.readFileSync(extracts[0].out), { flag: "wx" });
        fs.renameSync(extracts[0].file, at.graph);
        fs.writeFileSync(at.fetch, `${JSON.stringify(record, null, 1)}\n`, { flag: "wx" });
        log(`[flyTasteFetch] the two extracts are the same but for fetchedAt; wrote ${F.circuit} (${record.circuit.bytes} bytes), ${F.fetch}, and the graph outside the repo (${record.graph.bytes} bytes).`);
        log("[flyTasteFetch] NOT READ: tools/flyDayStage19aAgg.mjs is the one reader, after both files are committed.");
        return record;
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { try { await main(process.argv.slice(2)); } catch (e) { console.error(String((e && e.message) || e)); process.exit(2); } }
