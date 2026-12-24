// WebGLEngine/tools/flyEarFetch.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyEar-selfcheck.mjs (its pure parts, and a copy end to end on made-up tables).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 21.
//
//   node tools/flyEarFetch.mjs --tables <dir> [--python <python3>]
//
// THE FETCH OF STAGE 12a (21.2, 21.5): vendor/male-cns/ear-circuit.json out of the release's three flat tables, which are fetched BY HAND into <dir> (a new, empty directory outside the repository; their
// URLs and sha256 are vendor/male-cns/PROVENANCE.md's, the ones stage 7 used). After tools/flyDayDirectionFetch.mjs. It
//   1. hashes the three tables and stops, writing nothing, unless all three are PROVENANCE.md's (brain/flyEar.EAR.tables);
//   2. runs tools/maleCnsEarExtract.py TWICE (python -I, which needs pyarrow) with 21.2's cells (EAR.prefixes and EAR.types), into <dir>/extract-1.json and <dir>/extract-2.json, and compares the two
//      without their fetchedAt (flyEar.canonicalCircuit);
//   3. if they are the same, copies the first to vendor/male-cns/ear-circuit.json and writes the record, brain/flyDay-stage12a.fetch.json (the tables' sizes and sha256, each extract's sha256 raw and
//      without fetchedAt, its time and its own printed line, the command, the python and pyarrow versions).
// It prints the extract's own line (its cells by selector, its edges and rows) and the checks. IT READS NO WEIGHT AND COMPUTES NO ROW: the reader does (tools/flyDayStage12aAgg.mjs).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as Ear from "../brain/flyEar.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** The command's arguments: { ok, tables, python } or { ok: false }. */
export function argsOf(a) {
    const opt = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : undefined; }, tables = opt("--tables"), python = opt("--python") ?? "python3", known = new Set(["--tables", "--python"]);
    if (!tables || tables.startsWith("--") || python.startsWith("--") || a.some((x) => x.startsWith("--") && !known.has(x))) return { ok: false };
    return { ok: true, tables, python };
}

/** A file's sha256, read a megabyte at a time. */
export function fileSha(p) {
    const h = createHash("sha256"), fd = fs.openSync(p, "r"), buf = Buffer.alloc(1 << 20);
    try { for (let n; (n = fs.readSync(fd, buf, 0, buf.length, null)) > 0;) h.update(buf.subarray(0, n)); } finally { fs.closeSync(fd); }
    return h.digest("hex");
}

/** Whether the three tables hashed are PROVENANCE.md's: tables { annotations, weights, neurotransmitters: { sha256 } }. */
export const tablesHeld = (tables) => Ear.TABLES.every((k) => tables && tables[k] && tables[k].sha256 === Ear.EAR.tables[k].sha256);

/** The extract's command line: [program, args] (run in the engine's directory). */
export function extractCommand(python, tables, out) {
    const T = Ear.EAR.tables;
    return [python, ["-I", "tools/maleCnsEarExtract.py", "--annotations", path.join(tables, T.annotations.file), "--weights", path.join(tables, T.weights.file),
        "--neurotransmitters", path.join(tables, T.neurotransmitters.file), "--prefixes", Ear.EAR.prefixes.join(","), "--types", Ear.EAR.types.join(","), "--name", Ear.EAR.name, "--out", out]];
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const A = argsOf(process.argv.slice(2));
    if (!A.ok) { console.error("usage: node tools/flyEarFetch.mjs --tables <dir> [--python <python3>]"); process.exit(2); }
    const T = Ear.EAR.tables, F = Ear.EAR.files, tables = {};
    for (const k of Ear.TABLES) {
        const p = path.join(A.tables, T[k].file);
        if (!fs.existsSync(p)) { console.error(`[flyEarFetch] ${p} is not there: fetch it by hand from ${T.url}${T[k].file}`); process.exit(1); }
        tables[k] = { file: T[k].file, bytes: fs.statSync(p).size, sha256: fileSha(p) };
        console.log(`[flyEarFetch] ${T[k].file}: ${tables[k].bytes} bytes, sha256 ${tables[k].sha256} -- ${tables[k].sha256 === T[k].sha256 ? "PROVENANCE.md's" : "NOT PROVENANCE.md's"}`);
    }
    if (!tablesHeld(tables)) { console.error("[flyEarFetch] a table is not PROVENANCE.md's: nothing is written"); process.exit(1); }
    const v = (args) => { const r = spawnSync(A.python, args, { encoding: "utf8" }); return r.status === 0 ? r.stdout.trim() : null; };
    const extracts = [];
    for (const i of [1, 2]) {
        const out = path.join(A.tables, `extract-${i}.json`), [prog, args] = extractCommand(A.python, A.tables, out), t0 = Date.now();
        const r = spawnSync(prog, args, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 24 });
        if (r.status !== 0) { console.error(`[flyEarFetch] the extract (run ${i}) exited ${r.status}: ${((r.stdout || "") + (r.stderr || "")).slice(-600)}`); process.exit(1); }
        const text = fs.readFileSync(out, "utf8");
        extracts.push({ out, sha256: Ear.sha256(text), canonical: Ear.sha256(Ear.canonicalCircuit(text)), seconds: (Date.now() - t0) / 1000, printed: r.stdout.trim() });
        console.log(`[flyEarFetch] extract ${i} (${extracts[i - 1].seconds} s): ${r.stdout.trim()}`);
    }
    if (extracts[0].canonical !== extracts[1].canonical) { console.error("[flyEarFetch] the two extracts differ (beyond fetchedAt): nothing is written"); process.exit(1); }
    fs.copyFileSync(extracts[0].out, path.join(ENG, F.circuit));
    const record = { round: "fly-day-stage12a", section: Ear.EAR.registration.section, what: "the fetch of vendor/male-cns/ear-circuit.json (21.2)", when: new Date().toISOString(), tables, url: T.url,
        extracts: extracts.map(({ sha256, canonical, seconds, printed }) => ({ sha256, canonical, seconds, printed })), circuit: { path: F.circuit, sha256: fileSha(path.join(ENG, F.circuit)) },
        command: ["python", ...extractCommand("python", "<tables>", "<out>")[1]].join(" "), python: v(["--version"]), pyarrow: v(["-I", "-c", "import pyarrow; print(pyarrow.__version__)"]) };
    fs.writeFileSync(path.join(ENG, F.fetch), JSON.stringify(record, null, 1) + "\n");
    console.log(`[flyEarFetch] the two extracts are the same but for fetchedAt (${extracts[0].canonical.slice(0, 16)}...); wrote ${F.circuit} and ${F.fetch}. No weight was read here.`);
}
