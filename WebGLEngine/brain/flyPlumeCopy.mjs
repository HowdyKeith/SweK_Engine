// WebGLEngine/brain/flyPlumeCopy.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayPlume-selfcheck.mjs (pure).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 20 (committed at 2a9b226e3, before this file existed).
//
// A DAY IN THE LIFE, STAGE 11b: THE SMALL COPY OF THE MEASURED PLUME (20.2), small enough to commit and to load on a page. The raw file is 2.5 GB (section 19).
//   * THE CELLS (cellsOf): the means of 6 x 6 pixels (4.44 mm), of the raw values as they are (9.6% are a little below 0), in every one of the 3600 frames: 36 columns by 68 rows. 406 rows are 67 whole
//     cells and 4 rows more, so the last row of cells averages the 4 it has.
//   * THE VALUES (levelOf, VALUES): 8 bits on a square-root scale: q = round(255 sqrt(v)), v held to 0 .. 1; read back as (q/255)^2.
//   * THE BYTES (differences, undoDifferences): each frame's change from the frame before, mod 256 (the first frame as it is), then gzipped by the maker, tools/flyPlumeCopy.mjs.
//   * THE PLUME (copyPlume): what the walker reads, at a pixel: the value of the cell that holds it. Nothing is interpolated.
// Its order is the raw file's, [t][x][y] with y fastest. Pure: no node import, no DOM. Math.sqrt and one multiplication are all the arithmetic, and every engine rounds both alike (19.2), so a page reads
// the plume that node reads.
"use strict";
import { roundM } from "./flyPlume.mjs";

const RAW = Object.freeze({ rows: 406, cols: 216, frames: 3600 }), BLOCK = 6, ROWS = Math.ceil(RAW.rows / BLOCK), COLS = Math.ceil(RAW.cols / BLOCK);
/** 20.2's copy: its format, its file and its two sha256s (of the file, and of its cells: every frame's own q, the differences undone). */
export const COPY = Object.freeze({
    note: "brain/FLY_DAY_DEMO_WIP.md", section: 20, registeredAt: "2a9b226e3",
    file: "vendor/plume/plume-10cms-6x6.bin", raw: RAW, block: BLOCK, pxMm: 0.74, cellMm: 4.44, hz: 15,
    rows: ROWS, cols: COLS, frames: RAW.frames, cells: ROWS * COLS * RAW.frames,
    gzip: Object.freeze({ bytes: 3526098, sha256: "77e97987b956960dfe4001a14e42f726630440a57ad5d30bac0f1baff4a21812" }),
    unpacked: Object.freeze({ bytes: 8812800, sha256: "3e590f234f3350bb4816b7148ab1c3056671df75cc9251d156d5b645cc5bc026" }),
    data: "CC0 (Dryad, doi:10.5061/dryad.g27mq71)",
});

/** A mean's level: round(255 sqrt(v)), v held to 0 .. 1 (halves up). A mean that is not a number is refused: the format has no level for a missing value, and the deposit's file has none (19.10). */
export function levelOf(v) {
    if (!Number.isFinite(v)) throw new Error(`flyPlumeCopy.levelOf: a cell's mean is ${v}`);
    return roundM(255 * Math.sqrt(v > 0 ? (v < 1 ? v : 1) : 0));
}
/** A level's value, (q/255)^2, for q = 0 .. 255. */
export const VALUES = Float64Array.from({ length: 256 }, (_, q) => (q / 255) * (q / 255));

/** A plume's cells (any plume with rows, cols, frames and at(y, x, t), from 1: arrayPlume's): one level a cell, [t][x][y], y fastest. */
export function cellsOf(plume, { block = BLOCK } = {}) {
    if (!plume || typeof plume.at !== "function") throw new Error("flyPlumeCopy.cellsOf: a plume -- arrayPlume's");
    const nx = Math.ceil(plume.cols / block), ny = Math.ceil(plume.rows / block), q = new Uint8Array(nx * ny * plume.frames);
    let i = 0;
    for (let t = 1; t <= plume.frames; t++) for (let cx = 0; cx < nx; cx++) {
        const x0 = cx * block + 1, x1 = Math.min(plume.cols, x0 + block - 1);
        for (let cy = 0; cy < ny; cy++) {
            const y0 = cy * block + 1, y1 = Math.min(plume.rows, y0 + block - 1);
            let s = 0;
            for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) s += plume.at(y, x, t);
            q[i++] = levelOf(s / ((x1 - x0 + 1) * (y1 - y0 + 1)));
        }
    }
    return q;
}
/** The copy's bytes: every frame's levels less the frame before's, mod 256 (`per` levels a frame; the first frame as it is). */
export function differences(q, per = ROWS * COLS) {
    const d = new Uint8Array(q.length);
    for (let i = 0; i < q.length; i++) d[i] = i < per ? q[i] : q[i] - q[i - per];   // a Uint8Array keeps a number mod 256
    return d;
}
/** The levels from the copy's bytes, in place. */
export function undoDifferences(d, per = ROWS * COLS) {
    for (let i = per; i < d.length; i++) d[i] += d[i - per];
    return d;
}

/** The copy as the walker's plume (flyPlume.runTrial's `plume`): the raw file's rows, columns and frames, and at(y, x, t), the value of the cell that holds pixel (y, x) in frame t, all from 1. */
export function copyPlume(q, { rows = RAW.rows, cols = RAW.cols, frames = RAW.frames, block = BLOCK } = {}) {
    const nx = Math.ceil(cols / block), ny = Math.ceil(rows / block);
    if (!(q instanceof Uint8Array) || q.length !== nx * ny * frames) throw new Error(`flyPlumeCopy.copyPlume: ${q && q.length} levels for ${frames} frames of ${nx} x ${ny} cells`);
    return Object.freeze({ kind: "copy", rows, cols, frames, block, nx, ny, q, at: (y, x, t) => VALUES[q[((t - 1) * nx + Math.floor((x - 1) / block)) * ny + Math.floor((y - 1) / block)]] });
}
