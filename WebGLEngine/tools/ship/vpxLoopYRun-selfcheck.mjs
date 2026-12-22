#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopYRun-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The RUN gate of round Y (brain/VPX_LOOP_Y_WIP.md, registered at f707fa4e2 and amended at cf06d2c01,
// both before any code). Run: node tools/ship/vpxLoopYRun-selfcheck.mjs   (about half a minute; on the rig as long again as its own logs take to read)
// Its pure gate is tools/ship/vpxLoopY-selfcheck.mjs.
//
// TWO SECTIONS:
//   A. THE READER ON FOLDERS THIS GATE MAKES, in a temp folder of its own: two modelled flights in Round W's shape (one whose link loses the left datagram of every pair, one that loses nothing), a log of
//      another round, and what must be left alone. It finds the right log, reads only that name in only such folders, changes nothing there, prints no path, and hands back the extract.
//   B. THE READER ON THE RIG'S OWN TEMP FOLDER, only on Windows. The rows Y0 to YP are READ and PRINTED, NOT ASSERTED, with one line `VPXLOOPY_JSON {...}`; the extract goes to rig-out and,
//      since the peer brings only a gate's log back, into the log as lines of text. VPX is not started. Elsewhere B is not run and says so.
//
// SABOTAGES (21, each one edit to tools/ship/vpxLoopY.mjs in its own worktree, the gate run whole; red counts in brackets; logged AFTER they were run; the run with no edit was green):
//   G01 a link or a file taken for a folder (1), G02 the name anywhere in the folder's (1), G03 a folder of the log's name (1), G04 the first log is Round W's (7), G05 the piece at a chunk's end lost (3), G06 the
//   last line lost (1), G07 a second log of Round W's not said (1), G08 Node's own message printed (2), G09 the file's path in the record (2), G10 an extract with no log (crash), G11 the extract beside the log
//   (4), G12 the log not read into the rows (3), G13 the log opened for writing (1), G14 its times touched (2), G15 the extract never written (2), G16 no forecast said (1), G17 the extract cut short (1), G18 a path in
//   a note (2), G19 the folders in another order (2), G20 --temp ignored (1), G21 the last piece not read (6).
//   Added 2026-12-22 with the extract as lines of a log: G22 the order not checked (1), G23 the count not checked (1), G24 a character lost a line (1). G25 (no \r allowed at a line's end) is 0 red and
//   EQUIVALENT: in a multiline pattern $ stands before a \r too.
//   Section B is NOT swept. It was run once on the rig (section 6 of the register); its printing of the extract has not been run yet.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { spawnSync } from "node:child_process";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import * as C from "./vpxLoopY.mjs";
import * as Y from "../../brain/vpxLoopY.mjs";
import { loadX } from "./vpxLoopV.mjs";
import { gateReport } from "./gateReport.mjs";

const T0 = performance.now(), REPORT = gateReport("tools/ship/vpxLoopYRun-selfcheck.mjs"), J = JSON.stringify;
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let n = 0, fails = 0, finished = false;
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (typeof cond === "function") { try { cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const sha = (b) => createHash("sha256").update(b).digest("hex");
const st = (rec) => rec.reading.rows.map((r) => r.status);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vpxloopy-run-"));
try {
    console.log("\nA. THE READER ON FOLDERS THIS GATE MAKES (modelled logs; nothing here is about VPX)");
    const act = loadX().act, eol = "\r\n", flight = (lost) => Buffer.from([...Y.modelLog({ lost, brainAct: act })].join(eol) + eol), lossy = flight(true), clean = flight(false);
    const put = (root, dir, name, data) => { fs.mkdirSync(path.join(root, dir), { recursive: true }); fs.writeFileSync(path.join(root, dir, name), data); };
    const small = (up) => Array.from({ length: 500 }, (_, i) => `SWEKPROBE rec t=${(100 + i / 100).toFixed(2)} la=${i < up ? 70 : 120.5} ra=${i < 200 ? -70 : -120.5} n=0`).join(eol);
    const a = path.join(tmp, "a");
    put(a, "swek-vpx-loop-bb", C.LOG_NAME, lossy); put(a, "swek-vpx-loop-bb", "loop.ini", "ours"); put(a, "swek-vpx-loop-aa", C.LOG_NAME, small(300)); put(a, "swek-vpx-loop-cc", "other.log", lossy.subarray(0, 1000));
    put(a, "somebody-else", C.LOG_NAME, small(10)); put(a, "x-swek-vpx-loop-zz", C.LOG_NAME, small(10)); put(a, "swek-vpx-loop-dd/deeper", C.LOG_NAME, small(10)); fs.writeFileSync(path.join(a, "swek-vpx-loop-file"), "a file, not a folder"); fs.mkdirSync(path.join(a, "swek-vpx-loop-ee", C.LOG_NAME), { recursive: true });
    let linked = false; try { fs.symlinkSync(path.join(a, "somebody-else"), path.join(a, "swek-vpx-loop-link"), "dir"); linked = true; } catch (e) { /* Windows without the right to make one */ }
    const look = (root) => J(fs.readdirSync(root, { recursive: true }).map(String).sort().map((f) => { const s = fs.lstatSync(path.join(root, f)); return [f, s.size, s.mtimeMs, s.isFile() ? sha(fs.readFileSync(path.join(root, f))) : ""]; }));
    const before = look(a), out = path.join(tmp, "out"), rec = C.runY({ temp: a, out }), after = look(a);
    ok("!! it opens swek-loop.log in the folders of our flights and nothing else: two found (not another name, another folder, a deeper one, a file, a folder of that name, a link)", rec.found === 2 && rec.logs.length === 2 && C.findLogs(a).every((f) => /swek-vpx-loop-(aa|bb)[\\/]swek-loop\.log$/.test(f.file)), `found ${rec.found}; a link was ${linked ? "" : "not "}made`);
    ok("!! Round W's log is the one with its content, not the first by name", rec.w === 2 && rec.logs[1].isW === true && rec.logs[0].isW === false && rec.logs[1].bytes === lossy.length);
    ok("!! from the file it reads what the pure reading reads from the same text: seven rows, HELD, and the words", J(rec.reading) === J(Y.readingY(Y.columnsOf(lossy.toString("utf8")))) && st(rec).every((s) => s === "HELD") && rec.reading.words === Y.WORDS_Y.link);
    ok("a log of another round is counted by side and not worked out", J(rec.logs[0]) === J({ i: 1, bytes: Buffer.byteLength(small(300)), isW: false, recs: 500, tooLong: [1, 1] }), J(rec.logs[0]));
    ok("!! nothing in those folders was written, moved, touched or deleted (names, sizes, times and bytes as before)", before === after && before.length > 500);
    ok("!! the extract: one gzip file with a line a record, the log's own numbers, and no word of where it came from", () => {
        const files = fs.readdirSync(out), z = fs.readFileSync(path.join(out, C.EXTRACT)), lines = gunzipSync(z).toString("utf8").trimEnd().split("\n"), c = Y.columnsOf(lossy.toString("utf8"));
        const at = (i) => { const v = lines[i + 1].split(",").map(Number); return Math.abs(v[0] - c.t[i]) < 1e-4 && Math.abs(v[1] - c.la[i]) <= 0.0051 && Math.abs(v[2] - c.ra[i]) <= 0.0051 && Math.abs(v[3] - c.x[i]) <= 0.051 && Math.abs(v[4] - c.y[i]) <= 0.051; };
        return J(files) === J([C.EXTRACT]) && lines[0] === "t,left,right,x,y" && lines.length === c.recs + 1 && [0, 1, 77777, 200000, c.recs - 1].every(at) && rec.extract.bytes === z.length && rec.extract.records === c.recs && rec.extract.written && z.length < C.EXTRACT_MAX_BYTES && !lines.some((l) => /[a-z\\/]/i.test(l) && l !== lines[0]);
    });
    ok("!! the extract as lines of a log comes back byte for byte from among other lines; with a line missing, twice there or out of order it does not", () => {
        const z = fs.readFileSync(path.join(out, C.EXTRACT)), l = C.extractText(z), log2 = (x) => ["  ----  before", ...x, "after"].join("\r\n"), back = C.extractFrom(log2(l));
        return l.length > 3 && l.every((x) => x.length <= C.LINE_CHARS + 40) && back !== null && Buffer.compare(back, z) === 0 && C.extractFrom(log2(l.slice(1))) === null && C.extractFrom(log2(l.slice(0, -1))) === null && C.extractFrom(log2([l[0], ...l])) === null && C.extractFrom(log2([l[1], l[0], ...l.slice(2)])) === null && C.extractFrom("") === null;
    });
    const b = path.join(tmp, "b"); put(b, "swek-vpx-loop-q1", C.LOG_NAME, clean); put(b, "swek-vpx-loop-q2", C.LOG_NAME, clean);
    const cli = spawnSync(process.execPath, [path.join(HERE, "vpxLoopY.mjs"), "--temp", b, "--out", path.join(tmp, "out2"), "--json"], { encoding: "utf8", maxBuffer: 64e6 }), two = JSON.parse(cli.stdout || "{}");
    ok("!! the command on a flight that lost nothing: Y0 HELD, YL MISSED, YR NOT READ, and the words say no; of two such logs the first is read and the other is said", cli.status === 0 && J(st(two)) === J(["HELD", "MISSED", "NOT READ", "HELD", "MISSED", "MISSED", "MISSED"]) && two.reading.words === Y.WORDS_Y.no && two.w === 1 && two.notes.length === 1 && /log 2 is Round W's too/.test(two.notes[0]) && fs.existsSync(path.join(tmp, "out2", C.EXTRACT)));
    const c0 = path.join(tmp, "c"); put(c0, "swek-vpx-loop-q1", C.LOG_NAME, small(0)); const none = C.runY({ temp: c0, out: path.join(tmp, "out3") }), gone = C.runY({ temp: path.join(tmp, "not-there"), out: path.join(tmp, "out3") });
    ok("!! no log of Round W's, or no such folder: Y0 MISSED, the rest NOT READ, the words say it is gone, no extract", [none, gone].every((r) => J(st(r)) === J(["MISSED", ...Array(6).fill("NOT READ")]) && r.reading.words === Y.WORDS_Y.gone && r.extract === null && r.w === null) && none.found === 1 && gone.found === 0 && J(gone.notes) === J(["the temp folder could not be listed (ENOENT)"]) && !fs.existsSync(path.join(tmp, "out3")));
    const said = [rec, two, none, gone].flatMap((r) => [...C.formatReportY(r), J(r)]).join("\n");
    ok("!! nothing it says holds a path or a folder's name", !/swek-vpx-loop-|vpxloopy-run|[A-Za-z]:\\|\/tmp|\\\\/.test(said) && !said.includes(os.tmpdir()) && !said.includes(os.homedir()));
    ok("the report says the rows with their forecasts, the words and what is described", () => { const l = C.formatReportY(rec); return Y.ROW_IDS_Y.every((id) => l.some((x) => x.startsWith(`  ${id} HELD`) && x.endsWith(`(forecast ${Y.FORECAST_Y[id]})`))) && l.some((x) => x.endsWith(Y.WORDS_Y.link)) && l.filter((x) => x.includes("described:")).length === 4 && l.some((x) => /<- Round W's$/.test(x)); });
    const src = fs.readFileSync(path.join(HERE, "vpxLoopY.mjs"), "utf8"), calls = [...new Set([...src.matchAll(/\bfs\.(\w+)/g)].map((m) => m[1]))].sort();
    ok("!! the reader's own text: it lists, looks and reads; it writes in one place, the caller's folder; it starts nothing", J(calls) === J(["closeSync", "lstatSync", "mkdirSync", "openSync", "readSync", "readdirSync", "writeFileSync"]) && /fs\.openSync\(file, "r"\)/.test(src) && (src.match(/openSync\(/g) || []).length === 1 && (src.match(/writeFileSync\(/g) || []).length === 1 && /fs\.mkdirSync\(out, .*fs\.writeFileSync\(path\.join\(out, EXTRACT\)/.test(src) && !/child_process|node:net|node:dgram|node:http/.test(src), calls.join(" "));
    REPORT.table("A: the reader on two modelled flights in Round W's shape (NOT VPX)", ["row", "the left of every pair lost", "nothing lost"], Y.ROW_IDS_Y.map((id, i) => [id, st(rec)[i], st(two)[i]]));

    if (process.platform !== "win32") console.log("\nB. THE READER ON THE RIG'S OWN TEMP FOLDER -- NOT RUN: this is not the rig (Windows). Nothing about VPX was read here.");
    else {
        console.log("\nB. THE READER ON THE RIG'S OWN TEMP FOLDER -- rows READ, NOT ASSERTED; VPX is not started");
        const t = performance.now(), real = C.runY({ out: path.join(ENG, "rig-out") });
        for (const l of C.formatReportY(real)) console.log(`  ----  ${l}`);
        ok("B: the record is whole: seven rows Y0 to YP and the words", J(real.reading.rows.map((r) => r.id)) === J(Y.ROW_IDS_Y) && typeof real.reading.words === "string");
        console.log("VPXLOOPY_JSON " + J(real));
        const zf = path.join(ENG, "rig-out", C.EXTRACT);   // 2026-12-22: the peer brings a gate job's log back and not its rig-out (section 6), so the extract goes into the log
        if (real.extract && real.extract.written) for (const l of C.extractText(fs.readFileSync(zf))) console.log(l);
        REPORT.table("B: the registered rows Y0..YP, READ ONCE from Round W's log (readings, not assertions)", ["row", "forecast", "status", "read"], real.reading.rows.map((r) => [r.id, r.forecast, r.status, r.read]), real.reading.words);
        console.log(`  ----  the read took ${((performance.now() - t) / 1000).toFixed(1)} s`);
    }
} finally { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* a scratch folder */ } }
REPORT.write();
console.log(fails ? `\n${fails} FAILED of ${n}` : `\n${n}/${n} checks pass   (${((performance.now() - T0) / 1000).toFixed(1)} s)`);
finished = true; process.exitCode = fails ? 1 : 0;
