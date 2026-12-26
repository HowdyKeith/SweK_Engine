// WebGLEngine/tools/ship/tsncRig-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// Run: node tools/ship/tsncRig-selfcheck.mjs      (well under a second; no GPU and no Intel binaries -- a fake process runner and fake files)
// SABOTAGE LOG (29 mutants, each run red BY NAME then restored): no -QM (1 red); channel order diff/arm/norm (1); decoder backend fixed to cpu (3); parseQm without negatives (1); smoke quality 'low' (1); resume off (1);
// failed sets written as done (1); a GPU list of none accepted (1); a missing bundle accepted (1); no early return on problems (1); GPU exit code hidden (1); a failed GPU decode keeps timing (1); timeout unnamed (1); report.ok always true (2);
// one GPU decode instead of three (1); registry: smoke/low preset swapped (1). A FINDING: 'median = first run' went 0 red because the fake's three GPU decodes all took the same time; the fake now takes 0.3, 0.1, 0.2 s and
// both 'median = first' and 'median = fastest' go red (1 each). MIP PRESETS (added 2026-12-22, 10 more mutants, each run red then restored): no -GMC (2 red); no -DM (2); mips never switched on (1); the scorer not given the generated folder (1); no cleanup of the decoded and generated folders (1); the GPU decode folder kept (1);
// low-mips at quality high (1); smoke-mips on the wrong set (2); registry smoke-mips naming the wrong preset (1); registry low-mips producing the low file (1). The scorer's own mip code (tools/ship/tsncSets/score_tsnc.py) is NOT held by this gate: it was run once on synthetic images here (three mip levels scored, a missing generated level named in the row) and has not met a real bundle. TAIL_LINES 24 (1). Also changed on reading this gate's own text: a failed set used to be written as done and so would have been skipped by a retry; it now leaves no done file.
//
// Holds tools/ship/tsncRig.mjs (the argument builders, the readers of the encoder's text, the presets, and `runStudy`) and the three registry entries of tools/ship/studyJobs.mjs that hand it to the peer runner.
"use strict";
// v4951 (the ship's rig verify) -- the fake box now holds native paths (see allFiles). SABOTAGES of tools/ship/tsncRig.mjs, each run on linux and under a win32 path
// emulation (path.join etc. swapped for path.win32, process.platform win32), each restored md5-identical: TR1 exeName never adds .exe -> 1 RED on linux and 1 under the
// emulation (row 1); TR2 encoderArgs builds its paths by '/' concatenation -> 0 RED ON LINUX, said plainly: on POSIX the two spellings are the same string, so only a
// Windows box can see this class -- 1 RED under the emulation (row 1); TR3 the source-image check by '/' concatenation -> 0 red on linux, 6 RED under the emulation
// (rows 4 to 9). Row 11 reads a real file and cannot run under the emulation at all; that red is the emulation's, and the rig did not report it.
import * as R from "./tsncRig.mjs";
import * as SJ from "./studyJobs.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify, rows = [];
const row = (name, f) => { let r; try { r = f(); } catch (e) { r = { ok: false, detail: "threw " + e.message }; } rows.push({ name, ok: typeof r === "object" ? !!r.ok : !!r, detail: typeof r === "object" ? r.detail : "" }); };

// a fake box: files by path, a scripted process runner that logs every call
function box({ files = [], encode = { code: 0, stdout: "PSNR 41.5 dB\nPSNR 38.2 dB\n", ms: 5000 }, gpuList = { code: 0, stdout: "gpu-0\n  Description: Fake GPU\n" }, gpuDecode = { code: 0, ms: 200 }, makeBundle = true } = {}) {
    const fsx = new Map(files.map((f) => [f, "x"])), calls = [], removed = []; let gi = 0; const gms = [300, 100, 200]; // the three GPU decodes take 0.3, 0.1, 0.2 s: the median is the third, not the first or the fastest
    const io = {
        rmdir: (p) => { removed.push(p); }, exists: (p) => fsx.has(p), read: (p) => (p.endsWith(".json") ? fsx.get(p) : Buffer.from("tsnc".repeat(1000))), write: (p, d) => { fsx.set(p, d); }, size: () => 4000, mkdir: () => {},
        run: (cmd, args, o) => {
            calls.push({ cmd, args });
            if (args[0] === "--gpu-list") return { stderr: "", ms: 10, ...gpuList };
            if (args.includes("-Q")) { const out = args[args.indexOf("-O") + 1]; if (makeBundle && encode.code === 0) fsx.set(out, "b"); return { stderr: "", ...encode }; }
            if (args.includes("-BE")) return { stdout: "", stderr: "", ms: args[args.indexOf("-BE") + 1] === "gpu" ? (gpuDecode.code === 0 ? gms[gi++ % 3] : gpuDecode.ms) : 900, code: args[args.indexOf("-BE") + 1] === "gpu" ? gpuDecode.code : 0 };
            return { code: 0, stdout: '{"psnr":{"diff":40.1}}\n', stderr: "", ms: 3000 };
        },
    };
    return { io, calls, fsx, removed };
}
const ENV = { bin: "/b", sets: "/s", cache: "/c", python: { cmd: "python3", args: [] }, scoreScript: "/score.py" };
// v4951 (the ship's rig verify) -- the fake box holds NATIVE paths, built the way tsncRig.mjs builds them (path.join, exeName for this platform). They were spelt
// posix ("/b/tsnc-encoder", "/s/x.png"), so on the win32 rig the module looked for \b\tsnc-encoder.exe, found nothing, and seven rows went red there.
const P = (...a) => path.join(...a), DONE = P("/c", "smoke__photo__wood_planks_grey") + ".done.json";
const allFiles = (preset) => [P("/b", R.exeName("tsnc-encoder")), P("/b", R.exeName("tsnc-decoder")), ...R.PRESETS[preset].sets.flatMap((s) => R.CHANNELS.map((c) => P("/s", `${s}__${c}.png`)))];

row("1 THE ARGUMENTS: the encoder gets the three maps in the order diffuse, normal, ARM, then -O, -Q <preset>, -QM and -f; the decoder gets the bundle, -O, -F png, -BE <backend> and -f; a Windows binary ends in .exe", () => {
    const e = R.encoderArgs("/s", "proc__wood", "high", "/o.tsnc"), d = R.decoderArgs("/o.tsnc", "/d", "gpu");
    return J(e) === J(["-I", P("/s", "proc__wood__diff.png"), "-I", P("/s", "proc__wood__norm.png"), "-I", P("/s", "proc__wood__arm.png"), "-O", "/o.tsnc", "-Q", "high", "-QM", "-f"]) &&
        J(d) === J(["/o.tsnc", "-O", "/d", "-F", "png", "-BE", "gpu", "-f"]) && R.exeName("tsnc-encoder", "win32") === "tsnc-encoder.exe" && R.exeName("tsnc-encoder", "linux") === "tsnc-encoder";
});
row("1b THE MIP ARGUMENTS: with a folder for the generated levels the encoder is also given -GMC, -DM <folder> and -FM png, after the usual arguments and not otherwise; the usual arguments are unchanged", () => {
    const plain = R.encoderArgs("/s", "proc__wood", "low", "/o.tsnc"), m = R.encoderArgs("/s", "proc__wood", "low", "/o.tsnc", "/gen");
    return !plain.includes("-GMC") && !plain.includes("-DM") && J(m.slice(0, plain.length)) === J(plain) && J(m.slice(plain.length)) === J(["-GMC", "-DM", "/gen", "-FM", "png"]);
});
row("2 THE READERS: parseQm takes every '<n> dB' in order; parseGpuList pairs each gpu-N line with the Description under it and ignores other text; tail keeps the last non-blank lines; median of an even and an odd list", () => {
    return J(R.parseQm("a 41.5 dB\nb -3 dB\nnothing\n38.25dB")) === J([41.5, -3, 38.25]) && J(R.parseQm("no numbers")) === J([]) &&
        J(R.parseGpuList("hello\ngpu-0\n  Description: NVIDIA X\ngpu-1\n  Description: AMD Y\n")) === J([{ name: "gpu-0", description: "NVIDIA X" }, { name: "gpu-1", description: "AMD Y" }]) && J(R.parseGpuList("no compatible")) === J([]) &&
        J(R.tail("a\n\nb\nc\n", 2)) === J(["b", "c"]) && R.median([3, 1, 2]) === 2 && R.median([4, 1, 2, 3]) === 2.5 && Number.isNaN(R.median([]));
});
row("3 THE PRESETS: smoke is one set at 'preview'; low and high are all nine sets at 'low' and 'high' with longer caps; every set name is unique; the tables are frozen", () => {
    const P = R.PRESETS;
    return P.smoke.quality === "preview" && P.smoke.sets.length === 1 && P.low.quality === "low" && P.high.quality === "high" && P.low.sets.length === 9 && P.high.sets.length === 9 && new Set(R.SET_NAMES).size === 9 &&
        P.smoke.timeoutS < P.low.timeoutS && P.low.timeoutS < P.high.timeoutS && Object.isFrozen(P) && Object.isFrozen(P.smoke) && Object.isFrozen(R.SET_NAMES) && Object.isFrozen(R.CHANNELS) && R.CHANNELS.length === 3;
});
row("3b THE SMALL PIECES: squeeze gives gzip 9 bytes (smaller than a repetitive input) and zstd 19 bytes or null; TAIL_LINES is 25 and is tail's default; MIB is 2^20", () => {
    const sq = R.squeeze(Buffer.from("tsnc".repeat(5000))), many = Array.from({ length: 40 }, (_, i) => "l" + i).join("\n");
    return sq.gzip9 > 0 && sq.gzip9 < 20000 && (sq.zstd19 === null || (sq.zstd19 > 0 && sq.zstd19 < 20000)) && R.TAIL_LINES === 25 && R.tail(many).length === R.TAIL_LINES && R.tail(many)[24] === "l39" && R.MIB === 1048576;
});
row("3c THE MIP PRESETS: smoke-mips is one set at 'preview' and low-mips is all nine at 'low', both with mips on; smoke, low and high have none; a mip preset is no more than the preset it is named for", () => {
    const P = R.PRESETS;
    return P["smoke-mips"].mips === true && P["low-mips"].mips === true && P["smoke-mips"].quality === P.smoke.quality && J(P["smoke-mips"].sets) === J(P.smoke.sets) && P["low-mips"].quality === P.low.quality && J(P["low-mips"].sets) === J(P.low.sets) &&
        !P.smoke.mips && !P.low.mips && !P.high.mips && Object.isFrozen(P["low-mips"]) && P["smoke-mips"].timeoutS >= P.smoke.timeoutS && P["low-mips"].timeoutS >= P.low.timeoutS;
});
row("3d A MIP RUN: the encoder is given the generated-levels folder, the scorer is given the same folder as its fourth argument, and the decoded and generated folders are removed after scoring; a run without mips passes the scorer three arguments and still removes its decoded folders", () => {
    const b = box({ files: allFiles("smoke") }), r = R.runStudy("smoke-mips", ENV, b.io), enc = b.calls.find((x) => x.args.includes("-Q")), sc = b.calls.find((x) => x.cmd === "python3");
    const gen = enc.args[enc.args.indexOf("-DM") + 1];
    const n = box({ files: allFiles("smoke") }), rn = R.runStudy("smoke", ENV, n.io), scn = n.calls.find((x) => x.cmd === "python3");
    return r.ok && enc.args.includes("-GMC") && enc.args.includes("-FM") && gen.endsWith("__gen") && sc.args.length === 5 && sc.args[4] === gen && b.removed.includes(gen) && b.removed.length === 3 &&
        rn.ok && !n.calls.some((x) => x.args.includes("-GMC")) && scn.args.length === 4 && n.removed.length === 2;
});
row("4 A GOOD RUN: smoke asks --gpu-list first, then encodes, decodes on the CPU, decodes on the GPU three times and scores; the row carries the encoder's PSNRs, the bundle bytes, both squeezes, the median GPU time and the score; the report is ok", () => {
    const b = box({ files: allFiles("smoke") }), r = R.runStudy("smoke", ENV, b.io), s = r.sets[0], c = b.calls;
    return r.ok && r.problems.length === 0 && r.gpuList.length === 1 && r.gpuList[0].description === "Fake GPU" && c[0].args[0] === "--gpu-list" && c[1].args.includes("-Q") && c.filter((x) => x.args.includes("-BE")).length === 4 &&
        s.ok && J(s.encode.psnrDb) === J([41.5, 38.2]) && s.encode.seconds === 5 && s.bundleBytes === 4000 && s.gzip9 > 0 && J(s.decodeGpu.seconds) === J([0.3, 0.1, 0.2]) && s.decodeGpu.medianSeconds === 0.2 && s.decodeCpu.seconds === 0.9 &&
        s.score && s.score.psnr.diff === 40.1 && b.fsx.has(DONE);
});
row("5 NOTHING TO RUN: a missing binary or a missing source image is a problem named with what to set or run, and nothing is executed", () => {
    const noBin = box({ files: allFiles("smoke").slice(2) }), r1 = R.runStudy("smoke", ENV, noBin.io);
    const noSrc = box({ files: allFiles("smoke").slice(0, -1) }), r2 = R.runStudy("smoke", ENV, noSrc.io);
    return !r1.ok && r1.problems.length === 2 && /SWEK_TSNC_BIN/.test(r1.problems[0]) && noBin.calls.length === 0 && !r2.ok && r2.problems.length === 1 && /prep\.py/.test(r2.problems[0]) && noSrc.calls.length === 0;
});
row("6 NO COMPATIBLE GPU: --gpu-list that fails, or lists none, ends the run with a named problem before any encode", () => {
    const a = box({ files: allFiles("smoke"), gpuList: { code: 1, stdout: "" } }), b = box({ files: allFiles("smoke"), gpuList: { code: 0, stdout: "no devices\n" } });
    const ra = R.runStudy("smoke", ENV, a.io), rb = R.runStudy("smoke", ENV, b.io);
    return !ra.ok && !rb.ok && /cannot run on this box/.test(ra.problems[0]) && /cannot run on this box/.test(rb.problems[0]) && a.calls.length === 1 && b.calls.length === 1 && ra.sets.length === 0;
});
row("7 AN ENCODER FAILURE: a non-zero exit, or a zero exit with no bundle, is a failed set with its reason, the report is not ok, no decode is attempted, and no done file is left (a retry tries it again); a timeout is named as one", () => {
    const a = box({ files: allFiles("smoke"), encode: { code: 3, stdout: "boom\n", ms: 100 } }), ra = R.runStudy("smoke", ENV, a.io);
    const b = box({ files: allFiles("smoke"), makeBundle: false }), rb = R.runStudy("smoke", ENV, b.io);
    const c = box({ files: allFiles("smoke"), encode: { code: 1, stdout: "", ms: 100, timedOut: true } }), rc = R.runStudy("smoke", ENV, c.io);
    return !ra.ok && ra.sets[0].ok === false && /encoder exit 3/.test(ra.problems[0]) && a.calls.filter((x) => x.args.includes("-BE")).length === 0 && !a.fsx.has(DONE) && !rb.ok && /encoder exit 0/.test(rb.problems[0]) && !rc.ok && /timed out after 1800 s/.test(rc.problems[0]);
});
row("8 RESUME: a set that left its done file is read back (marked resumed) and not encoded again; a failed one stays a problem", () => {
    const done = JSON.stringify({ set: "photo__wood_planks_grey", ok: true, bundleBytes: 7 }), a = box({ files: [...allFiles("smoke"), DONE] }); a.fsx.set(DONE, done);
    const ra = R.runStudy("smoke", ENV, a.io);
    const bad = JSON.stringify({ set: "photo__wood_planks_grey", ok: false, why: "encoder exit 3" }), b = box({ files: [...allFiles("smoke"), DONE] }); b.fsx.set(DONE, bad);
    const rb = R.runStudy("smoke", ENV, b.io);
    return ra.ok && ra.sets[0].resumed === true && ra.sets[0].bundleBytes === 7 && a.calls.length === 1 && !rb.ok && /encoder exit 3/.test(rb.problems[0]);
});
row("9 A GPU DECODE THAT FAILS stops the timing at that run and keeps its text and exit code; no python means the bundle is timed and not scored; an unknown preset throws", () => {
    const a = box({ files: allFiles("smoke"), gpuDecode: { code: 5, ms: 50 } }), ra = R.runStudy("smoke", ENV, a.io);
    const b = box({ files: allFiles("smoke") }), rb = R.runStudy("smoke", { ...ENV, python: null }, b.io);
    let threw = false; try { R.runStudy("nope", ENV, a.io); } catch { threw = true; }
    return ra.sets[0].decodeGpu.code === 5 && ra.sets[0].decodeGpu.seconds.length === 1 && Array.isArray(ra.sets[0].decodeGpuTail) && rb.sets[0].score === null && rb.ok && threw;
});
row("10 THE REGISTRY: the five entries tsnc-own-sets-smoke, -low, -high, -smoke-mips and -low-mips are fly entries that pass flyProblems, run tsncRigStudy.mjs with their own preset and the runner's cache, and produce exactly render/tsnc-own-sets-<preset>.json; the command is in FLY_COMMANDS", () => {
    return ["smoke", "low", "high", "smoke-mips", "low-mips"].every((p) => {
        const s = SJ.studyOf("tsnc-own-sets-" + p); if (!s) return false;
        return s.mode === "fly" && SJ.flyProblems(s).length === 0 && J(SJ.planFor(s, "d", "/c")[0].argv) === J(["tools/ship/tsncRigStudy.mjs", "--preset", p, "--cache", "/c"]) && J(s.produces) === J([`render/tsnc-own-sets-${p}.json`]) && R.PRESETS[p] !== undefined;
    }) && SJ.FLY_COMMANDS.includes("tools/ship/tsncRigStudy.mjs");
});
row("11 THE COMMAND: tsncRigStudy.mjs has no exports, refuses a preset it does not know (exit 2), and never names rig-data or rig-data-dec", () => {
    const src = fs.readFileSync(path.join(HERE, "tsncRigStudy.mjs"), "utf8");
    return !/^export /m.test(src) && /process\.exit\(2\)/.test(src) && /!R\.PRESETS\[preset\]/.test(src) && !/rig-data/.test(src);
});

for (const r of rows) console.log(`  ${r.ok ? "PASS" : "FAIL"} ${r.name}${r.detail ? " -- " + r.detail : ""}`);
const red = rows.filter((r) => !r.ok).length;
console.log(`[tsncRig-selfcheck] ${red ? red + " of " + rows.length + " checks FAIL" : "all " + rows.length + " checks pass"}`);
process.exit(red ? 1 : 0);
