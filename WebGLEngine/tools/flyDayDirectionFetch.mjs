// WebGLEngine/tools/flyDayDirectionFetch.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayDirection-selfcheck.mjs (its pure parts). Registered first: brain/FLY_DAY_DEMO_WIP.md section 15.
//
//   node tools/flyDayDirectionFetch.mjs --tables <dir> [--python <python3>]
//
// THE FETCH OF STAGE 7 (15.2): vendor/male-cns/lc4-direction-circuit.json out of the release's two flat tables, which are fetched BY HAND into <dir> (a new, empty directory outside the repository; their
// URLs and sha256 go in vendor/male-cns/PROVENANCE.md, as for the earlier circuits). It
//   1. hashes both tables and stops, writing nothing, unless both are PROVENANCE.md's (brain/flyDayDirection.DIRECTION.tables);
//   2. runs tools/maleCnsFlatExtract.py TWICE (python -I, which needs pyarrow) with the types LC4, DNp01, DNp02, DNp04 and DNp11, into <dir>/extract-1.json and <dir>/extract-2.json, and compares the two
//      without their fetchedAt (the extract writes the time it ran; flyDayDirection.canonicalCircuit);
//   3. if they are the same, copies the first to vendor/male-cns/lc4-direction-circuit.json and writes the record, brain/flyDay-stage7.fetch.json (the tables' sizes and sha256, each extract's sha256 raw
//      and without fetchedAt, its time and its own printed line, the python and pyarrow versions).
// It prints the extract's own line (its neurons by type and its edge count) and the checks. IT READS NO WEIGHT AND COMPUTES NO GRADIENT OR READ-OUT: the reader does (tools/flyDayStage7Agg.mjs).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as Dir from "../brain/flyDayDirection.mjs";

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

/** The extract's command line: [program, args] (run in the engine's directory). */
export function extractCommand(python, tables, out) {
    const T = Dir.DIRECTION.tables;
    return [python, ["-I", "tools/maleCnsFlatExtract.py", "--annotations", path.join(tables, T.annotations.file), "--weights", path.join(tables, T.weights.file), "--types", Dir.DIRECTION.types.join(","), "--name", Dir.DIRECTION.name, "--out", out]];
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const A = argsOf(process.argv.slice(2));
    if (!A.ok) { console.error("usage: node tools/flyDayDirectionFetch.mjs --tables <dir> [--python <python3>]"); process.exit(2); }
    const T = Dir.DIRECTION.tables, F = Dir.DIRECTION.files, tables = {};
    for (const k of ["annotations", "weights"]) {
        const p = path.join(A.tables, T[k].file);
        if (!fs.existsSync(p)) { console.error(`[flyDayDirectionFetch] ${p} is not there: fetch it by hand from ${T.url}${T[k].file}`); process.exit(1); }
        tables[k] = { file: T[k].file, bytes: fs.statSync(p).size, sha256: fileSha(p) };
        console.log(`[flyDayDirectionFetch] ${T[k].file}: ${tables[k].bytes} bytes, sha256 ${tables[k].sha256} -- ${tables[k].sha256 === T[k].sha256 ? "PROVENANCE.md's" : "NOT PROVENANCE.md's"}`);
    }
    if (tables.annotations.sha256 !== T.annotations.sha256 || tables.weights.sha256 !== T.weights.sha256) { console.error("[flyDayDirectionFetch] a table is not PROVENANCE.md's: nothing is written"); process.exit(1); }
    const v = (args) => { const r = spawnSync(A.python, args, { encoding: "utf8" }); return r.status === 0 ? r.stdout.trim() : null; };
    const extracts = [];
    for (const i of [1, 2]) {
        const out = path.join(A.tables, `extract-${i}.json`), [prog, args] = extractCommand(A.python, A.tables, out), t0 = Date.now();
        const r = spawnSync(prog, args, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 24 });
        if (r.status !== 0) { console.error(`[flyDayDirectionFetch] the extract (run ${i}) exited ${r.status}: ${(r.stderr || "").slice(-600)}`); process.exit(1); }
        const text = fs.readFileSync(out, "utf8");
        extracts.push({ out, sha256: Dir.sha256(text), canonical: Dir.sha256(Dir.canonicalCircuit(text)), seconds: (Date.now() - t0) / 1000, printed: r.stdout.trim() });
        console.log(`[flyDayDirectionFetch] extract ${i} (${extracts[i - 1].seconds} s): ${r.stdout.trim()}`);
    }
    if (extracts[0].canonical !== extracts[1].canonical) { console.error("[flyDayDirectionFetch] the two extracts differ (beyond fetchedAt): nothing is written"); process.exit(1); }
    fs.copyFileSync(extracts[0].out, path.join(ENG, F.circuit));
    const record = { round: "fly-day-stage7", section: Dir.DIRECTION.registration.section, what: "the fetch of vendor/male-cns/lc4-direction-circuit.json (15.2)", when: new Date().toISOString(), tables,
        url: T.url, extracts: extracts.map(({ sha256, canonical, seconds, printed }) => ({ sha256, canonical, seconds, printed })), circuit: { path: F.circuit, sha256: fileSha(path.join(ENG, F.circuit)) },
        command: ["python", ...extractCommand("python", "<tables>", "<out>")[1]].join(" "), python: v(["--version"]), pyarrow: v(["-I", "-c", "import pyarrow; print(pyarrow.__version__)"]) };
    fs.writeFileSync(path.join(ENG, F.fetch), JSON.stringify(record, null, 1) + "\n");
    console.log(`[flyDayDirectionFetch] the two extracts are the same but for fetchedAt (${extracts[0].canonical.slice(0, 16)}...); wrote ${F.circuit} and ${F.fetch}. No weight was read here.`);
}
