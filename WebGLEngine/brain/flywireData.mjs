// WebGLEngine/brain/flywireData.mjs -- reads the FlyWire v783 whole-brain graph, as Shiu et al. 2024 packaged it for their LIF model
// (Completeness_783.csv: one row per neuron, its FlyWire root id first; Connectivity_783.parquet: one row per connection, the
// columns Presynaptic_Index, Postsynaptic_Index and "Excitatory x Connectivity", the signed synapse count), into the network
// brain/lifShiuWgsl.mjs runs. Works in the browser and in Node: it takes the files' bytes, not paths. Downloading them, hash-pinned,
// is tools/ship/flywireFetch.mjs's job.
//
// THE DATA IS NEVER IN THIS TREE (brain/FLYSIM_REVIEW.md: the model repository states no data licence, and FlyWire's images are
// CC BY-NC 4.0). The user's machine fetches it. The pins below are flysim's (tools/fetch.py, MIT, Copyright (c) 2026 Patrick
// Keough) for github.com/philshiu/Drosophila_brain_model at commit 91bdd1e7. The neuron lists are flysim's (flysim/neurons.py):
// the right-side sugar GRNs of Shiu et al.'s example notebook (v630 ids, 20 of 21 present in v783) and MN9 left and right.
// Root ids are above 2^53, so they are kept as decimal strings.
"use strict";
import { parquetMetadata, parquetRead } from "../vendor/hyparquet/src/index.js";
import { buildNet } from "./lifShiuWgsl.mjs";

const SHIU = "https://github.com/philshiu/Drosophila_brain_model/raw/91bdd1e7dcf193f3e7ca5a8933497fcef63b7960";
export const PINS = Object.freeze({
    connectivity: Object.freeze({ file: "Connectivity_783.parquet", url: `${SHIU}/Connectivity_783.parquet`, bytes: 100804642, sha256: "efeb23fb99098e9c390f6869969b2a121a2ee92c833cfc45ecb2c1d8e1af0347" }),
    completeness: Object.freeze({ file: "Completeness_783.csv", url: `${SHIU}/Completeness_783.csv`, bytes: 3327347, sha256: "bbb847a4cc2caaa7a16349722d220c087317b946d148d4d592d94d250617a311" }),
});
export const V783_NEURONS = 138639;
export const COLUMNS = Object.freeze(["Presynaptic_Index", "Postsynaptic_Index", "Excitatory x Connectivity"]);

export const SUGAR_GRN_630 = Object.freeze(["720575940624963786", "720575940630233916", "720575940637568838", "720575940638202345",
    "720575940617000768", "720575940630797113", "720575940632889389", "720575940621754367", "720575940621502051", "720575940640649691",
    "720575940639332736", "720575940616885538", "720575940639198653", "720575940620900446", "720575940617937543", "720575940632425919",
    "720575940633143833", "720575940612670570", "720575940628853239", "720575940629176663", "720575940611875570"]);
/** Shiu et al. 2024's water and bitter GRN lists (v783 ids), as flysim ships them in data/shiu_named_sets.json (MIT, written from
 *  Shiu's files; cite Dorkenwald et al. 2024 and Schlegel et al. 2024 with FlyWire, and Shiu et al. 2024). Neuron ids, not connectome data. H146. */
export const WATER_GRN = Object.freeze([
    "720575940612950568", "720575940631898285", "720575940606002609", "720575940612579053",
    "720575940622902535", "720575940616177458", "720575940660292225", "720575940622486922",
    "720575940613786774", "720575940629852866", "720575940625861168", "720575940613996959",
    "720575940617857694", "720575940644965399", "720575940625203504", "720575940630553415",
    "720575940635172191", "720575940634796536"]);
export const BITTER_GRN = Object.freeze([
    "720575940621778381", "720575940602353632", "720575940617094208", "720575940619197093",
    "720575940626287336", "720575940627692048", "720575940630195909", "720575940646212996",
    "720575940610483162", "720575940645743412", "720575940627578156", "720575940622298631",
    "720575940621008895", "720575940629146711", "720575940610259370", "720575940610481370",
    "720575940619028208", "720575940614281266", "720575940613061118", "720575940604027168"]);
export const MN9 = Object.freeze({ left: "720575940618238523", right: "720575940660219265" });

/** The root ids of Completeness_*.csv, in file order (the model's neuron index), as decimal strings. */
export function idsFromCsv(text) {
    const lines = text.split(/\r?\n/), ids = [];
    for (let k = 1; k < lines.length; k++) {
        const line = lines[k]; if (!line) continue;
        const id = line.slice(0, line.indexOf(",") < 0 ? line.length : line.indexOf(","));
        if (!/^\d+$/.test(id)) throw new Error(`flywire: completeness row ${k} does not start with a root id: ${line.slice(0, 40)}`);
        ids.push(id);
    }
    return ids;
}

const asyncBuffer = (ab) => ({ byteLength: ab.byteLength, slice: (s, e) => ab.slice(s, e) });
const toArrayBuffer = (b) => (b instanceof ArrayBuffer ? b : b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));

/** The three columns of a Connectivity_*.parquet as Int32Arrays { pre, post, count, rows }. compressors: hyparquet's codec map
 *  (SNAPPY needs none). A weight that is not a whole number is refused. */
export async function connectionsFromParquet(bytes, { compressors } = {}) {
    const ab = toArrayBuffer(bytes), meta = parquetMetadata(ab), rows = Number(meta.num_rows);
    const have = new Set(meta.schema.slice(1).map((s) => s.name)), missing = COLUMNS.filter((c) => !have.has(c));
    if (missing.length) throw new Error("flywire: the parquet has no column " + missing.map((c) => JSON.stringify(c)).join(", "));
    const out = { pre: new Int32Array(rows), post: new Int32Array(rows), count: new Int32Array(rows) }, filled = { pre: 0, post: 0, count: 0 };
    const target = { Presynaptic_Index: "pre", Postsynaptic_Index: "post", "Excitatory x Connectivity": "count" };
    let bad = null;
    // one row group at a time, so a browser tab holds one group's decoded pages, not the file's (Shiu's 15 groups: 2.7 GB at once)
    let groupStart = 0;
    for (const rg of meta.row_groups) {
    const groupEnd = groupStart + Number(rg.num_rows);
    await parquetRead({ file: asyncBuffer(ab), metadata: meta, columns: [...COLUMNS], compressors, rowStart: groupStart, rowEnd: groupEnd, onChunk({ columnName, columnData, rowStart }) {
        const k = target[columnName], dst = out[k];
        for (let j = 0; j < columnData.length; j++) {
            const x = Number(columnData[j]);
            if (!Number.isInteger(x) || x < -2147483648 || x > 2147483647) { if (!bad) bad = { column: columnName, row: rowStart + j, value: String(columnData[j]) }; continue; }
            dst[rowStart + j] = x;
        }
        filled[k] += columnData.length;
    } });
    groupStart = groupEnd;
    }
    if (bad) throw new Error(`flywire: ${JSON.stringify(bad.column)} row ${bad.row} is ${bad.value}, not a whole number`);
    if (filled.pre !== rows || filled.post !== rows || filled.count !== rows) throw new Error(`flywire: read ${JSON.stringify(filled)} of ${rows} rows`);
    return { ...out, rows };
}

/** The whole graph: { ids, index (Map id -> neuron), net (buildNet's CSR), rows }. */
export async function connectomeFrom({ csvText, parquetBytes, compressors } = {}) {
    const ids = idsFromCsv(csvText), c = await connectionsFromParquet(parquetBytes, { compressors });
    const net = buildNet(ids.length, c.pre, c.post, c.count);
    return { ids, index: new Map(ids.map((id, i) => [id, i])), net, rows: c.rows };
}

/** The neurons of `idList` present in the graph, in list order: { found: [indices], missing: [ids] }. */
export function lookup(index, idList) {
    const found = [], missing = [];
    for (const id of idList) { const i = index.get(String(id)); if (i === undefined) missing.push(String(id)); else found.push(i); }
    return { found, missing };
}

/** A browser's decoders: Shiu's parquet is Brotli, which hyparquet does not decode itself and a browser cannot decode synchronously;
 *  pass vendor/hyparquet-compressors/src/brotli.js's decompressBrotli. */
export const browserCompressors = (decompressBrotli) => ({ BROTLI: (input, length) => decompressBrotli(input, length) });

/** Node's decoders for the codecs hyparquet does not decode itself (Node only; pass the zlib module in). */
export function nodeCompressors(zlib) {
    const c = { GZIP: (input) => new Uint8Array(zlib.gunzipSync(input)) };
    if (typeof zlib.zstdDecompressSync === "function") c.ZSTD = (input) => new Uint8Array(zlib.zstdDecompressSync(input));
    if (typeof zlib.brotliDecompressSync === "function") c.BROTLI = (input) => new Uint8Array(zlib.brotliDecompressSync(input));
    return c;
}
