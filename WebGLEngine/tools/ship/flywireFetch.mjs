// WebGLEngine/tools/ship/flywireFetch.mjs -- puts Shiu et al. 2024's FlyWire v783 files on THIS machine, outside the tree
// ($SWEK_FLYWIRE_DIR, else ~/.swek/flywire), and loads them. Each file is kept only if its SHA-256 equals the pin in
// brain/flywireData.mjs (flysim's pins); a download lands in <file>.part and is renamed only after its hash matches.
// Never writes inside the repository: the data has no licence that would let it ship (brain/FLYSIM_REVIEW.md).
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import zlib from "node:zlib";
import { PINS, connectomeFrom, nodeCompressors } from "../../brain/flywireData.mjs";

export const dataDir = (env = process.env) => (env.SWEK_FLYWIRE_DIR ? path.resolve(env.SWEK_FLYWIRE_DIR) : path.join(os.homedir(), ".swek", "flywire"));
export const sha256File = (file) => new Promise((ok, bad) => { const h = crypto.createHash("sha256"); fs.createReadStream(file).on("data", (d) => h.update(d)).on("error", bad).on("end", () => ok(h.digest("hex"))); });

/** Refuses a data folder inside `repoRoot` (the files must never be committable). */
export function assertOutside(dir, repoRoot) {
    const rel = path.relative(path.resolve(repoRoot), path.resolve(dir)).replace(/\\/g, "/");
    if (rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel))) throw new Error(`flywire: ${dir} is inside the repository; set SWEK_FLYWIRE_DIR to a folder outside it`);
}

/** Makes sure both files are in `dir` with their pinned hashes, downloading what is missing or wrong (once each).
 *  fetchImpl: a fetch (globalThis.fetch by default). Returns { dir, files: { name: { path, sha256, downloaded } } }. */
export async function ensureData({ dir = dataDir(), repoRoot = null, fetchImpl = globalThis.fetch, pins = PINS, log = () => {} } = {}) {
    if (repoRoot) assertOutside(dir, repoRoot);
    fs.mkdirSync(dir, { recursive: true });
    const files = {};
    for (const [name, pin] of Object.entries(pins)) {
        const dest = path.join(dir, pin.file);
        if (fs.existsSync(dest) && (await sha256File(dest)) === pin.sha256) { files[name] = { path: dest, sha256: pin.sha256, downloaded: false }; continue; }
        log(`[flywire] downloading ${pin.file} (${(pin.bytes / 1e6).toFixed(1)} MB) from ${pin.url}`);
        const res = await fetchImpl(pin.url);
        if (!res.ok) throw new Error(`flywire: ${pin.url} answered HTTP ${res.status}`);
        const part = dest + ".part", buf = Buffer.from(await res.arrayBuffer());
        fs.writeFileSync(part, buf);
        const got = crypto.createHash("sha256").update(buf).digest("hex");
        if (got !== pin.sha256) { fs.rmSync(part, { force: true }); throw new Error(`flywire: ${pin.file} has sha256 ${got}, not the pinned ${pin.sha256} (${buf.length} bytes, pinned ${pin.bytes})`); }
        fs.renameSync(part, dest);
        files[name] = { path: dest, sha256: got, downloaded: true };
    }
    return { dir, files };
}

/** The connectome from the files ensureData put in place: brain/flywireData.connectomeFrom on their bytes. */
export async function loadLocal(got) {
    return connectomeFrom({ csvText: fs.readFileSync(got.files.completeness.path, "utf8"), parquetBytes: fs.readFileSync(got.files.connectivity.path), compressors: nodeCompressors(zlib) });
}
