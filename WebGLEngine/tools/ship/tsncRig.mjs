// WebGLEngine/tools/ship/tsncRig.mjs -- UNNUMBERED (the version is chosen at ship time) (the command is tools/ship/tsncRigStudy.mjs; the gate is tools/ship/tsncRig-selfcheck.mjs)
//
// THE RIG RUN OF INTEL'S TSNC ON NINE TEXTURE SETS (backlog `tsnc-encoder-on-the-rig` and the rest of `tsnc-own-texture-sets`, Keith 2026-12-21: "write the rig run sheet ... i would rather the peer rig-runner run reports").
// Pure and injectable: what the encoder and decoder are asked, how their text is read, and one orchestration (`runStudy`) that takes the process runner and the file operations as arguments, so the gate can run it
// with neither a GPU nor Intel's binaries. A job still carries no command: the registry entry (tools/ship/studyJobs.mjs) names a PRESET, and this file builds every command line from it.
// What is NOT known and is therefore recorded rather than assumed: the encoder's exact stdout for --quality-metrics (the doc says it prints a PSNR per input texture; `parseQm` takes every "<n> dB" it finds and the
// report keeps the last lines of the raw text), whether it runs at all on a GTX 1080 (no SM 6.10; the doc's own requirement), and which decoded image is which (taken to be tsnc_output_<k>_mip_0.png in input order).
"use strict";
import path from "node:path";
import zlib from "node:zlib";

export const SET_NAMES = Object.freeze(["photo__wood_planks_grey", "photo__brick_wall_005", "photo__rusty_metal_02", "photo__fabric_pattern_07", "proc__wood", "proc__brick", "proc__rock", "proc__metal", "proc__cloth"]);
export const CHANNELS = Object.freeze(["diff", "norm", "arm"]);
/** The presets a job may name. `quality` is the encoder's preset; `gpuDecodes` is how many timed GPU decodes follow the encode; `timeoutS` caps ONE encode. */
export const PRESETS = Object.freeze({
    smoke: Object.freeze({ quality: "preview", sets: Object.freeze([SET_NAMES[0]]), gpuDecodes: 3, timeoutS: 1800 }),
    low: Object.freeze({ quality: "low", sets: SET_NAMES, gpuDecodes: 3, timeoutS: 7200 }),
    high: Object.freeze({ quality: "high", sets: SET_NAMES, gpuDecodes: 3, timeoutS: 14400 }),
    // the same encoder with a mip chain (-GMC): the encoder's own generated levels are dumped (-DM) and the decoded levels are scored against them. Added 2026-12-22 (Keith: "add the -GMC mip preset to the rig study").
    "smoke-mips": Object.freeze({ quality: "preview", sets: Object.freeze([SET_NAMES[0]]), gpuDecodes: 3, timeoutS: 3600, mips: true }),
    "low-mips": Object.freeze({ quality: "low", sets: SET_NAMES, gpuDecodes: 3, timeoutS: 14400, mips: true }),
});
export const TAIL_LINES = 25, MIB = 1048576;

/** The encoder's arguments for one set: the three maps in the order diffuse, normal, ARM, the preset, PSNR metrics, overwrite. No mip chain (the BCn measures of part 5 are mip 0). */
export const encoderArgs = (dir, set, quality, out, mipsDir) => [...CHANNELS.flatMap((c) => ["-I", path.join(dir, `${set}__${c}.png`)]), "-O", out, "-Q", quality, "-QM", "-f", ...(mipsDir ? ["-GMC", "-DM", mipsDir, "-FM", "png"] : [])];
/** The decoder's arguments: the bundle, the output folder, PNG output, a backend (cpu or gpu), overwrite. */
export const decoderArgs = (tsnc, outDir, backend) => [tsnc, "-O", outDir, "-F", "png", "-BE", backend, "-f"];
export const exeName = (name, platform = process.platform) => (platform === "win32" ? `${name}.exe` : name);

/** Every "<number> dB" in the text, in order, as numbers. */
export const parseQm = (text) => [...String(text).matchAll(/(-?\d+(?:\.\d+)?)\s*dB/gi)].map((m) => Number(m[1]));
/** The names the encoder's --gpu-list reports: [{ name, description }]. */
export function parseGpuList(text) {
    const out = [], lines = String(text).split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) { const m = /^(gpu-\d+)\s*$/.exec(lines[i].trim()); if (m) { const d = /Description:\s*(.*)/.exec(lines[i + 1] || ""); out.push({ name: m[1], description: d ? d[1].trim() : "" }); } }
    return out;
}
export const tail = (text, n = TAIL_LINES) => String(text).split(/\r?\n/).filter((l) => l.trim()).slice(-n);
export const median = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n === 0 ? NaN : n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
/** Bytes after zstd level 19 where this node has it, else null; and gzip 9. */
export function squeeze(buf) {
    let zstd = null; if (typeof zlib.zstdCompressSync === "function") { try { zstd = zlib.zstdCompressSync(buf, { params: { [zlib.constants.ZSTD_c_compressionLevel]: 19 } }).length; } catch { zstd = null; } }
    return { zstd19: zstd, gzip9: zlib.gzipSync(buf, { level: 9 }).length };
}

/**
 * The whole run for one preset. `env` = { bin, sets, cache, python, scoreScript }; `io` = { run(cmd, args, { timeoutS }) -> { code, stdout, stderr, ms, timedOut }, exists(p), read(p), write(p, data), size(p), mkdir(p), now() }.
 * An encode that already left <cache>/<set>.done.json is not run again (a retried job resumes); a FAILED set leaves none, so a retry tries it again. Returns the report; `report.ok` is false when anything failed, and the caller exits 1 then.
 */
export function runStudy(preset, env, io) {
    const P = PRESETS[preset];
    if (!P) throw new Error(`tsncRig.runStudy: no preset ${JSON.stringify(preset)} (${Object.keys(PRESETS).join(", ")})`);
    const enc = path.join(env.bin, exeName("tsnc-encoder")), dec = path.join(env.bin, exeName("tsnc-decoder"));
    const report = { preset, quality: P.quality, ok: false, problems: [], gpuList: [], sets: [], notes: [] };
    for (const [what, p] of [["encoder", enc], ["decoder", dec]]) if (!io.exists(p)) report.problems.push(`no ${what} at ${p} (set SWEK_TSNC_BIN to the folder holding tsnc-encoder and tsnc-decoder)`);
    for (const set of P.sets) for (const c of CHANNELS) { const f = path.join(env.sets, `${set}__${c}.png`); if (!io.exists(f)) report.problems.push(`no source image ${f} (run tools/ship/tsncSets/prep.py)`); }
    if (report.problems.length) return report;
    const gl = io.run(enc, ["--gpu-list"], { timeoutS: 120 }); report.gpuList = parseGpuList(gl.stdout + "\n" + gl.stderr); report.gpuListTail = tail(gl.stdout + "\n" + gl.stderr, 12);
    if (gl.code !== 0 || report.gpuList.length === 0) { report.problems.push(`tsnc-encoder --gpu-list exit ${gl.code}, ${report.gpuList.length} compatible GPUs: the encoder cannot run on this box`); return report; }
    io.mkdir(env.cache);
    for (const set of P.sets) {
        const base = path.join(env.cache, `${preset}__${set}`), donePath = base + ".done.json", row = { set };
        if (io.exists(donePath)) { Object.assign(row, JSON.parse(io.read(donePath)), { resumed: true }); report.sets.push(row); if (!row.ok) report.problems.push(`${set}: ${row.why}`); continue; }
        const out = base + ".tsnc", gen = P.mips ? base + "__gen" : null, e = io.run(enc, encoderArgs(env.sets, set, P.quality, out, gen), { timeoutS: P.timeoutS });
        row.encode = { code: e.code, seconds: +(e.ms / 1000).toFixed(1), timedOut: !!e.timedOut, psnrDb: parseQm(e.stdout + "\n" + e.stderr), tail: tail(e.stdout + "\n" + e.stderr) };
        if (e.code !== 0 || !io.exists(out)) { row.ok = false; row.why = e.timedOut ? `encode timed out after ${P.timeoutS} s` : `encoder exit ${e.code}`; }
        else {
            row.ok = true; row.bundleBytes = io.size(out); Object.assign(row, squeeze(io.read(out)));
            const dcpu = base + "__cpu", cpu = io.run(dec, decoderArgs(out, dcpu, "cpu"), { timeoutS: 3600 });
            row.decodeCpu = { code: cpu.code, seconds: +(cpu.ms / 1000).toFixed(2) };
            const gms = []; let gcode = 0;
            for (let i = 0; i < P.gpuDecodes; i++) { const g = io.run(dec, decoderArgs(out, base + "__gpu", "gpu"), { timeoutS: 3600 }); gms.push(g.ms / 1000); if (g.code !== 0) { gcode = g.code; row.decodeGpuTail = tail(g.stdout + "\n" + g.stderr, 8); break; } }
            row.decodeGpu = { code: gcode, seconds: gms.map((x) => +x.toFixed(2)), medianSeconds: gms.length ? +median(gms).toFixed(2) : null };
            if (env.python && env.scoreScript && cpu.code === 0) {
                const sc = io.run(env.python.cmd, [...env.python.args, env.scoreScript, env.sets, dcpu, set, ...(gen ? [gen] : [])], { timeoutS: 3600 }); row.scoreExit = sc.code;
                try { row.score = JSON.parse(sc.stdout.trim().split(/\r?\n/).pop()); } catch { row.score = null; row.scoreTail = tail(sc.stdout + "\n" + sc.stderr, 8); }
            } else row.score = null;
            if (io.rmdir) for (const d of [dcpu, base + "__gpu", gen]) if (d) io.rmdir(d); // the decoded and generated levels run to hundreds of MB per set; the scores are what is kept
        }
        if (!row.ok) report.problems.push(`${set}: ${row.why}`);
        if (row.ok) io.write(donePath, JSON.stringify(row)); report.sets.push(row);
    }
    report.ok = report.problems.length === 0;
    return report;
}
