#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopY.mjs -- UNNUMBERED (the version is chosen at ship time). Round Y's reader (brain/VPX_LOOP_Y_WIP.md, registered at f707fa4e2, amended at cf06d2c01, before any code).
// Run: node tools/ship/vpxLoopY.mjs [--temp <folder>] [--out <folder>] [--json]
//
// IT READS AND NOTHING ELSE. In the temp folder it looks at the folders whose name begins with `swek-vpx-loop-` (the work folders our own flights made), and in each it opens one file, `swek-loop.log`, for
// reading. It writes, moves and deletes nothing there; it starts no program. The extract goes to --out, a folder of the caller's. NO PATH AND NO FOLDER NAME IS PRINTED: folders are numbered, and an error
// is given by its code alone (Node's own message carries the path).
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { StringDecoder } from "node:string_decoder";
import { pathToFileURL } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import * as Y from "../../brain/vpxLoopY.mjs";

export const LOOP_Y_SPEC = Object.freeze({ values: { "--temp": "path", "--out": "path" }, flags: ["--json"] });
export const PREFIX = "swek-vpx-loop-", LOG_NAME = "swek-loop.log", EXTRACT = "round-w-extract.csv.gz", EXTRACT_MAX_BYTES = 20e6;
const TAG = "[vpxLoopY]", CHUNK = 4 << 20;

/** The work folders of our flights that hold a log: [{ file, bytes }], in the order of their names. A link is not followed. */
export function findLogs(temp) {
    const out = [];
    for (const d of fs.readdirSync(temp, { withFileTypes: true }).filter((e) => e.isDirectory() && e.name.startsWith(PREFIX)).sort((a, b) => (a.name < b.name ? -1 : 1))) {
        const file = path.join(temp, d.name, LOG_NAME);
        try { const s = fs.lstatSync(file); if (s.isFile()) out.push({ file, bytes: s.size }); } catch (e) { /* a folder with no log */ }
    }
    return out;
}
/** One log -> its columns, read a piece at a time. */
export function readColumns(file) {
    const c = new Y.LogColumns(), fd = fs.openSync(file, "r"), buf = Buffer.alloc(CHUNK), dec = new StringDecoder("utf8");
    try {
        let rest = "";
        for (let n; (n = fs.readSync(fd, buf, 0, CHUNK, null)) > 0;) { const lines = (rest + dec.write(buf.subarray(0, n))).split("\n"); rest = lines.pop(); for (const l of lines) c.push(l.trimEnd()); }
        c.push((rest + dec.end()).trimEnd());
    } finally { fs.closeSync(fd); }
    return c;
}
/** The whole read. { found, logs, reading, extract } -- reading is Y.readingY's; extract says what was written to `out` (null: nothing). */
export function runY({ temp = os.tmpdir(), out = null } = {}) {
    const rec = { registration: Y.REGISTRATION_Y, platform: process.platform, found: 0, notes: [], logs: [], w: null, reading: null, extract: null };
    let files = [];
    try { files = findLogs(temp); } catch (e) { rec.notes.push(`the temp folder could not be listed (${e.code || "error"})`); }
    rec.found = files.length;
    let w = null;
    files.forEach((f, i) => {
        let c;
        try { c = readColumns(f.file); } catch (e) { rec.notes.push(`log ${i + 1} could not be read (${e.code || "error"})`); return; }
        const isW = Y.isRoundW(c);
        rec.logs.push({ i: i + 1, bytes: f.bytes, isW, ...Y.otherLog(c) });
        if (!isW) return;
        if (w) { rec.notes.push(`log ${i + 1} is Round W's too; the first one is read`); return; }
        w = c; rec.w = i + 1;
    });
    rec.reading = Y.readingY(w);
    if (w && out) {
        const z = gzipSync(Buffer.from([...Y.extractLines(w)].join("\n") + "\n"));
        rec.extract = { bytes: z.length, records: w.recs, written: z.length <= EXTRACT_MAX_BYTES };
        if (rec.extract.written) { fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, EXTRACT), z); } else rec.notes.push(`the extract is above ${EXTRACT_MAX_BYTES / 1e6} MB and was not written`);
    }
    return rec;
}
/** The extract as lines of text, for a job whose log comes back and whose files do not (section 6 of the register): `VPXLOOPY_EXTRACT <i>/<n> <base64>`. */
export const EXTRACT_MARK = "VPXLOOPY_EXTRACT", LINE_CHARS = 100000;
export function extractText(z, chars = LINE_CHARS) {
    const b = Buffer.from(z).toString("base64"), n = Math.max(1, Math.ceil(b.length / chars));
    return Array.from({ length: n }, (_, i) => `${EXTRACT_MARK} ${i + 1}/${n} ${b.slice(i * chars, (i + 1) * chars)}`);
}
/** ...and back: the gzip file's bytes, or null when a line is missing, twice there or out of order. */
export function extractFrom(text) {
    const m = [...String(text).matchAll(/^VPXLOOPY_EXTRACT (\d+)\/(\d+) ([A-Za-z0-9+/=]*)\r?$/gm)];
    return m.length && m.every((x, i) => Number(x[1]) === i + 1 && Number(x[2]) === m.length) ? Buffer.from(m.map((x) => x[3]).join(""), "base64") : null;
}
export function formatReportY(rec) {
    const out = [`${TAG} logs of ours found: ${rec.found}; Round W's: ${rec.w === null ? "none" : `log ${rec.w}`}`], d = rec.reading.described;
    for (const l of rec.logs) out.push(`${TAG} log ${l.i}: ${l.recs} records, ${(l.bytes / 1e6).toFixed(1)} MB; flipper up over ${Y.RULES_Y.tooLongS} s: left ${l.tooLong[0]}, right ${l.tooLong[1]}${l.isW ? "   <- Round W's" : ""}`);
    for (const r of rec.reading.rows) out.push(`  ${r.id} ${r.status.padEnd(8)} ${r.read}   (forecast ${r.forecast})`);
    out.push(`${TAG} ${rec.reading.words}`);
    if (d) {
        const three = (o, f) => Object.keys(o).map((p) => `${p} ${f(o[p])}`).join("; ");
        out.push(`${TAG} described: share of a player's time with a flipper up too long, left/right: ${three(d.tooLongShare, (v) => v.join("/"))}; how many: ${three(d.tooLong, (v) => v.join("/"))}`);
        out.push(`${TAG} described: the longest hold, left ${d.longestS[0]} s, right ${d.longestS[1]} s; of X's ${d.xTooLong} too long left holds ${d.xEndWithBall} end with the ball`);
        out.push(`${TAG} described: the left's angle at the rests: ${d.rests.map((r) => `${r.player[0]}${r.angle === null ? "?" : Math.round(r.angle * 10) / 10}${r.heldForS === null ? "" : ` for ${r.heldForS.toFixed(1)} s`}`).join(", ")}`);
        out.push(`${TAG} described: the pulses: ${d.pulses.map((p) => (p.judged ? `right ${p.right ? "came up" : p.rightBefore ? "was up before" : "did not come up"}, left moved ${p.leftMoved}` : `not judged (${p.why})`)).join("; ")}`);
    }
    if (rec.extract) out.push(`${TAG} the extract: ${rec.extract.records} records, ${(rec.extract.bytes / 1e6).toFixed(1)} MB${rec.extract.written ? "" : ", not written"}`);
    for (const n of rec.notes) out.push(`${TAG} note: ${n}`);
    return out;
}
export function main(argv) {
    const cli = parseOrExit("vpxLoopY", LOOP_Y_SPEC, argv);
    const rec = runY({ temp: cli.values["--temp"] || os.tmpdir(), out: cli.values["--out"] || null });
    if (cli.flags.has("--json")) console.log(JSON.stringify(rec)); else for (const l of formatReportY(rec)) console.log(l);
    return rec;
}
const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) main(process.argv.slice(2));
