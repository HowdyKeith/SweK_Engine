// WebGLEngine/tools/flyWindAntFetch.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyWindAnt-selfcheck.mjs (its pure parts, and a copy end to end on made-up tables).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 30 (committed at dcfc7fdcb, before this file existed).
//
//   node tools/flyWindAntFetch.mjs --tables <dir> [--python <python3>]
//
// THE FETCH OF STAGE 17a (30.2, 30.5): vendor/male-cns/wind-outputs.json out of 12a's three flat tables, already in <dir> (fetched by hand; their URLs and sha256 are vendor/male-cns/PROVENANCE.md's).
// As tools/flyGfJumpFetch.mjs did for stage 16, it
//   1. hashes the three tables and stops, writing nothing, unless all three are PROVENANCE.md's (brain/flyGfWind.WIND.tables, which are brain/flyEar.EAR.tables);
//   2. runs tools/maleCnsWindExtract.py TWICE (python -I, which needs pyarrow) with 30.2's keys (--wind JO-C,JO-E --hear JO-A,JO-B --target DNa02 --reported PFL3,hDeltaC,hDeltaK,WPN), into
//      <dir>/wind-outputs-1.json and <dir>/wind-outputs-2.json, and compares the two without
//      their fetchedAt (flyEar.canonicalCircuit, which drops only that key);
//   3. if they are the same, copies the first to vendor/male-cns/wind-outputs.json and writes the record, brain/flyDay-stage17.fetch.json (the tables' sizes and sha256, each extract's sha256 raw and
//      without fetchedAt, its time and its own printed line, the command, the python and pyarrow versions).
// It prints the extract's own line (its counts) and nothing else of the file. IT READS NO WEIGHT AND COMPUTES NO ROW: the reader does (tools/flyDayStage17Agg.mjs).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as Ear from "../brain/flyEar.mjs";
import * as Wind from "../brain/flyWindAnt.mjs";
import { fileSha, tablesHeld } from "./flyEarFetch.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** The command's arguments: { ok, tables, python } or { ok: false } (a flag without its value is not ok, as in tools/flyGfTwoStepFetch.mjs). */
export function argsOf(a) {
    const opt = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : undefined; }, tables = opt("--tables"), python = a.includes("--python") ? opt("--python") : "python3";
    const known = new Set(["--tables", "--python"]);
    if (!tables || tables.startsWith("--") || !python || python.startsWith("--") || a.some((x) => x.startsWith("--") && !known.has(x))) return { ok: false };
    return { ok: true, tables, python };
}

/** The extract's command line: [program, args] (run in the engine's directory). */
export function extractCommand(python, tables, out) {
    const T = Wind.WIND.tables;
    return [python, ["-I", "tools/maleCnsWindExtract.py", "--annotations", path.join(tables, T.annotations.file), "--weights", path.join(tables, T.weights.file),
        "--neurotransmitters", path.join(tables, T.neurotransmitters.file), "--wind", Wind.WIND.keys.WIND.join(","), "--hear", Wind.WIND.keys.HEAR.join(","), "--target", Wind.WIND.target,
        "--reported", Wind.WIND.reported.join(","), "--name", Wind.WIND.name, "--out", out]];
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const A = argsOf(process.argv.slice(2));
    if (!A.ok) { console.error("usage: node tools/flyWindAntFetch.mjs --tables <dir> [--python <python3>]"); process.exit(2); }
    const T = Wind.WIND.tables, F = Wind.WIND.files, tables = {};
    for (const k of Ear.TABLES) {
        const p = path.join(A.tables, T[k].file);
        if (!fs.existsSync(p)) { console.error(`[flyWindAntFetch] ${p} is not there: fetch it by hand from ${T.url}${T[k].file}`); process.exit(1); }
        tables[k] = { file: T[k].file, bytes: fs.statSync(p).size, sha256: fileSha(p) };
        console.log(`[flyWindAntFetch] ${T[k].file}: ${tables[k].bytes} bytes, sha256 ${tables[k].sha256} -- ${tables[k].sha256 === T[k].sha256 ? "PROVENANCE.md's" : "NOT PROVENANCE.md's"}`);
    }
    if (!tablesHeld(tables)) { console.error("[flyWindAntFetch] a table is not PROVENANCE.md's: nothing is written"); process.exit(1); }
    const v = (args) => { const r = spawnSync(A.python, args, { encoding: "utf8" }); return r.status === 0 ? r.stdout.trim() : null; };
    const extracts = [];
    for (const i of [1, 2]) {
        const out = path.join(A.tables, `wind-outputs-${i}.json`), [prog, args] = extractCommand(A.python, A.tables, out), t0 = Date.now();
        const r = spawnSync(prog, args, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 24 });
        if (r.status !== 0) { console.error(`[flyWindAntFetch] the extract (run ${i}) exited ${r.status}: ${((r.stdout || "") + (r.stderr || "")).slice(-600)}`); process.exit(1); }
        const text = fs.readFileSync(out, "utf8");
        extracts.push({ out, sha256: Ear.sha256(text), canonical: Ear.sha256(Ear.canonicalCircuit(text)), seconds: (Date.now() - t0) / 1000, printed: r.stdout.trim() });
        console.log(`[flyWindAntFetch] extract ${i} (${extracts[i - 1].seconds} s): ${r.stdout.trim()}`);
    }
    if (extracts[0].canonical !== extracts[1].canonical) { console.error("[flyWindAntFetch] the two extracts differ (beyond fetchedAt): nothing is written"); process.exit(1); }
    fs.copyFileSync(extracts[0].out, path.join(ENG, F.outputs));
    const record = { round: Wind.WIND.round, section: Wind.WIND.registration.section, what: "the fetch of vendor/male-cns/wind-outputs.json (30.2)", when: new Date().toISOString(), tables, url: T.url,
        extracts: extracts.map(({ sha256, canonical, seconds, printed }) => ({ sha256, canonical, seconds, printed })), outputs: { path: F.outputs, sha256: fileSha(path.join(ENG, F.outputs)) },
        command: ["python", ...extractCommand("python", "<tables>", "<out>")[1]].join(" "), python: v(["--version"]), pyarrow: v(["-I", "-c", "import pyarrow; print(pyarrow.__version__)"]) };
    fs.writeFileSync(path.join(ENG, F.fetch), JSON.stringify(record, null, 1) + "\n");
    console.log(`[flyWindAntFetch] the two extracts are the same but for fetchedAt (${extracts[0].canonical.slice(0, 16)}...); wrote ${F.outputs} and ${F.fetch}. No weight was read here.`);
}
