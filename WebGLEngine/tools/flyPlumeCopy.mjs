#!/usr/bin/env node
// WebGLEngine/tools/flyPlumeCopy.mjs -- stage 11b's small copy of the measured plume (brain/FLY_DAY_DEMO_WIP.md 20.2 and 20.5).
//   node tools/flyPlumeCopy.mjs --plume <dir> --out <file>
// --plume <dir>: tools/plumeToRaw.py's directory of the deposit's file, and of no other (19.8: its size and sha256, its layout, and the raw file's sha256 are checked). The copy is made twice, from the raw
// values each time, and refused unless the two are the same bytes. It prints the two sizes and sha256s, and whether they are the committed copy's (brain/flyPlumeCopy.mjs). It overwrites nothing.
// Exports, for the runner and the gates: packedOf (a plume's copy, as bytes), unpackCopy (a copy's bytes, checked and read back) and loadCopy (from a file).
"use strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync, gzipSync } from "node:zlib";
import * as C from "../brain/flyPlumeCopy.mjs";
import { loadPlume } from "./flyPlumeRun.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const shaOf = (b) => createHash("sha256").update(b).digest("hex");

/** A plume's copy: { file (the gzipped bytes), gzip: { bytes, sha256 }, unpacked: { bytes, sha256 } }. */
export function packedOf(plume, { block = C.COPY.block } = {}) {
    const q = C.cellsOf(plume, { block }), unpacked = { bytes: q.length, sha256: shaOf(q) };
    const file = gzipSync(C.differences(q, q.length / plume.frames), { level: 9, memLevel: 9 });
    return { file, gzip: { bytes: file.length, sha256: shaOf(file) }, unpacked };
}
/** A copy's bytes, checked against `copy`'s two sizes and sha256s and read back: { plume, gzip, unpacked }. */
export function unpackCopy(file, copy = C.COPY) {
    const gzip = { bytes: file.length, sha256: shaOf(file) };
    if (gzip.bytes !== copy.gzip.bytes || gzip.sha256 !== copy.gzip.sha256) throw new Error(`flyPlumeCopy: the copy's file is not the committed one (${gzip.bytes} bytes, sha256 ${gzip.sha256})`);
    const d = gunzipSync(file), q = C.undoDifferences(new Uint8Array(d.buffer, d.byteOffset, d.byteLength), copy.rows * copy.cols), unpacked = { bytes: q.length, sha256: shaOf(q) };
    if (unpacked.bytes !== copy.unpacked.bytes || unpacked.sha256 !== copy.unpacked.sha256) throw new Error(`flyPlumeCopy: the copy's cells are not the committed ones (${unpacked.bytes} bytes, sha256 ${unpacked.sha256})`);
    return { plume: C.copyPlume(q, { ...copy.raw, block: copy.block }), gzip, unpacked };
}
/** The committed copy, from its file. */
export const loadCopy = (file = resolve(ROOT, C.COPY.file), copy = C.COPY) => unpackCopy(readFileSync(file), copy);

/** The command line, checked (it makes nothing): { dir, out }. */
export function argsOf(argv) {
    const got = {};
    for (let i = 0; i < argv.length; i += 2) {
        if (argv[i] !== "--plume" && argv[i] !== "--out") throw new Error(`flyPlumeCopy: unknown argument ${argv[i]}`);
        if (argv[i] in got || i + 1 >= argv.length || argv[i + 1].startsWith("--")) throw new Error(`flyPlumeCopy: ${argv[i]} takes one value, once`);
        got[argv[i]] = argv[i + 1];
    }
    if (!got["--plume"] || !got["--out"]) throw new Error("flyPlumeCopy: --plume <dir> --out <file>");
    return { dir: got["--plume"], out: got["--out"] };
}

function main() {
    const { dir, out } = argsOf(process.argv.slice(2)), t0 = Date.now(), log = (m) => process.stderr.write(`${m}\n`);
    if (existsSync(resolve(out))) throw new Error(`flyPlumeCopy: ${out} exists; it is not overwritten`);
    const { header, plume } = loadPlume(resolve(dir), { registered: true });
    log(`${header.source}: loaded and checked in ${Date.now() - t0} ms`);
    const a = packedOf(plume), b = packedOf(plume);
    if (!a.file.equals(b.file) || a.unpacked.sha256 !== b.unpacked.sha256) throw new Error("flyPlumeCopy: the copy made twice is not the same bytes");
    writeFileSync(resolve(out), a.file, { flag: "wx" });
    const same = a.gzip.sha256 === C.COPY.gzip.sha256 && a.unpacked.sha256 === C.COPY.unpacked.sha256;
    log(`made twice, the same bytes, in ${Date.now() - t0} ms (node ${process.version}, zlib ${process.versions.zlib}); ${same ? "the committed copy" : "NOT the committed copy"}`);
    console.log(JSON.stringify({ file: out, gzip: a.gzip, unpacked: a.unpacked }, null, 1));
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
