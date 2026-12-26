// WebGLEngine/tools/ship/studyJobs.mjs -- UNNUMBERED (the version is chosen at ship time) (the command is tools/ship/studyRunner.mjs; the gate is tools/ship/studyJobs-selfcheck.mjs)
//
// THE STUDIES A PEER MAY RUN (Keith, 2026-11-26: "Any reports that we want to have the rig run, let's use the new SweK peer report runner"). The Brain Job Repo Report Runner (tools/ship/peerJobs*.mjs) ran only the
// head-to-head series: a `rounds` job always became tools/ship/rigRunner.mjs --rounds N. A `study` job names one entry of THIS closed registry, and tools/ship/studyRunner.mjs runs that entry's fixed command lines.
// *** A JOB STILL CARRIES NO COMMAND. *** The job file holds only a study NAME (checked against a pattern by the queue, and against this registry by the runner AT THE JOB'S COMMIT, so a peer whose own engine is older
// cannot be told to run something its reviewed code does not hold). Every command line is built here from the entry and the part number; nothing from the job reaches it but the worker count.
//
// Two kinds of entry:
//   "replay" -- fly a registered set AGAIN into a scratch folder and compare it, row for row, with the files committed for it. The question is "does this machine reproduce the record?", and the answer is
//               IDENTICAL or DIFFERS with the first differing row named. Timing fields (each entry's `ignore`) are taken out first, and each row is compared on the COMMITTED row's own fields (fields the code
//               learned to record later are listed, not compared). Nothing is read: the verdict of the round is not recomputed.
//   "fly"    -- fly a registered set for the first time into its committed folder, so the files come back to be committed unread and read once in the session that registered it. (None is registered yet:
//               a new round adds its entry in the same commit that registers it.) Round 93 is the first.
//               2026-12-05 (Keith: "Can we enable the Brain Job Repo Report Runner to handle these reports?"): a fly entry is ONE part, a harvest command of FLY_COMMANDS (the denoiser and
//               upscaler rounds' tools/denoiseStudy.mjs), given --cache <a folder the peer keeps between attempts, so a retried job resumes where it stopped>, and the files it PRODUCES
//               (render/*.json). The runner copies each produced file flat to rig-out/<id>--<name> with its sha-256 in the report; a file not produced makes the study INCOMPLETE.
//               A round with a training and a test harvest is two entries: the test job is submitted at the commit that holds the committed training file, so the test reads the
//               bytes that were committed unread, as the manual runs did.
// What comes back: everything the runner writes flat into rig-out/ (the runner's job collector skips sub-folders): <id>-part<k>.log, <id>--<file> for each produced file, and <id>-report.json.
// Pure: no I/O. The runner does the I/O.
"use strict";

export const STUDY = /^[a-z0-9][a-z0-9-]{2,62}$/;
const partsOf = (set, K) => Array.from({ length: K }, (_, i) => `${set}-${i + 1}of${K}.json`);

/** The commands a fly entry may run (relative to WebGLEngine/, under node). */
export const FLY_COMMANDS = Object.freeze(["tools/denoiseStudy.mjs", "tools/ship/tsncRigStudy.mjs", "tools/ship/tsncWebgpuStudy.mjs", "tools/ship/tsncWebgpuPsnrStudy.mjs", "tools/ship/tsncIntelCompareStudy.mjs", "tools/ship/tsncSphereStudy.mjs", "tools/ship/tsncPackedStudy.mjs", "tools/ship/tsncRenderedStudy.mjs"]);
/** The registry. Frozen; an entry is { id, what, mode, parts, argv(k, K, dir, cache), committedDir?, files?, ignore?, produces? }. argv is relative to WebGLEngine/ and runs under node. */
export const STUDIES = Object.freeze([
    Object.freeze({
        id: "rock-nav-a-dev-replay", mode: "replay", parts: 4,
        what: "Rock nav Round A's DEV (space seeds 3101-3130 x 4 kinds, arms D and N; brain/ROCK_NAV_WIP.md), flown again and compared row for row with brain/rig-results/rock-nav/dev-*of4.json",
        argv: (k, K, dir) => ["tools/ship/rockNavStudyCmd.mjs", "dev", "--part", `${k}/${K}`, "--dir", dir],
        committedDir: "brain/rig-results/rock-nav", files: partsOf("dev", 4), ignore: Object.freeze({ file: ["seconds"], row: [], probe: [] }),
    }),
    Object.freeze({
        id: "rock-nav-c-dev-replay", mode: "replay", parts: 4,
        what: "Rock nav Round C's DEV (space seeds 3501-3530 x 4 kinds, arms L and F: the field that follows the ship), flown again and compared row for row with brain/rig-results/rock-nav/devC-*of4.json",
        argv: (k, K, dir) => ["tools/ship/rockNavStudyCmd.mjs", "devC", "--part", `${k}/${K}`, "--dir", dir],
        committedDir: "brain/rig-results/rock-nav", files: partsOf("devC", 4), ignore: Object.freeze({ file: ["seconds"], row: [], probe: ["buildMs"] }),
    }),
    // 2026-12-05: the first fly entry -- round 93 (render/learned-denoiser-preregistration.md section 205), registered with the round
    Object.freeze({
        id: "denoise-r93-test", mode: "fly", parts: 1,
        what: "Round 93's test (section 205): Bt_L, a luminance-change rejection in Bt's history at tau 0.10 and 0.25, against Bt on 48 new scenes with their lights moving and their still twins -- one CPU harvest, ~7 hours",
        argv: (k, K, dir, cache) => ["tools/denoiseStudy.mjs", "--harvest-upscale-temporal-test", "--round", "93", "--cache", cache],
        produces: Object.freeze(["render/denoise-results-upscale-lumreject-r93.json"]),
    }),
    // 2026-12-09: round 94 (section 207) -- its training, then its test at the commit that holds the training's two nets
    Object.freeze({
        id: "denoise-r94-train", mode: "fly", parts: 1,
        what: "Round 94's training (section 207): U_TW (U_TH's shape 24 wide, 1,500 steps, with its shuffled C2) and U_TL (U_TH's shape, 3,000 steps), on round 72's 200 + 20 sequences rendered once -- one CPU harvest",
        argv: (k, K, dir, cache) => ["tools/denoiseStudy.mjs", "--harvest-upscale-temporal-train", "--round", "94", "--cache", cache],
        produces: Object.freeze(["render/upscale-net-r94w.json", "render/upscale-net-r94l.json"]),
    }),
    Object.freeze({
        id: "denoise-r94-test", mode: "fly", parts: 1,
        what: "Round 94's test (section 207): U_TW and U_TL against round 72's U_TH on 48 new scenes (R 105000-105023, C 106000-106023) -- one CPU harvest; submit it at the commit holding render/upscale-net-r94w.json and -r94l.json",
        argv: (k, K, dir, cache) => ["tools/denoiseStudy.mjs", "--harvest-upscale-temporal-test", "--round", "94", "--cache", cache],
        produces: Object.freeze(["render/denoise-results-upscale-wide-r94.json"]),
    }),
    // 2026-12-15: round 95 (section 211) -- its training, then its test at the commit that holds the training's two nets
    Object.freeze({
        id: "denoise-r95-train", mode: "fly", parts: 1,
        what: "Round 95's training (section 211): U_TB (U_TH's shape on a family-weighted loss, with its shuffled C2) and U_TN (on a crop-normalised loss), on round 72's 200 + 20 sequences rendered once -- one CPU harvest",
        argv: (k, K, dir, cache) => ["tools/denoiseStudy.mjs", "--harvest-upscale-temporal-train", "--round", "95", "--cache", cache],
        produces: Object.freeze(["render/upscale-net-r95b.json", "render/upscale-net-r95n.json"]),
    }),
    Object.freeze({
        id: "denoise-r95-test", mode: "fly", parts: 1,
        what: "Round 95's test (section 211): U_TB and U_TN against round 72's U_TH on 48 new scenes (R 107000-107023, C 108000-108023) -- one CPU harvest; submit it at the commit holding render/upscale-net-r95b.json and -r95n.json",
        argv: (k, K, dir, cache) => ["tools/denoiseStudy.mjs", "--harvest-upscale-temporal-test", "--round", "95", "--cache", cache],
        produces: Object.freeze(["render/denoise-results-upscale-balanced-r95.json"]),
    }),
    // 2026-12-15: round 96 (section 213) -- its training, then its test at the commit that holds the training's two nets
    Object.freeze({
        id: "denoise-r96-train", mode: "fly", parts: 1,
        what: "Round 96's training (section 213): D_10 (round 91's recipe again, on round 11's 192 + 8) and D_10X (the same on 384, with its shuffled C2), every count image rendered once -- one CPU harvest",
        argv: (k, K, dir, cache) => ["tools/denoiseStudy.mjs", "--harvest-count-train", "--round", "96", "--cache", cache],
        produces: Object.freeze(["render/denoise-net-count10-r96a.json", "render/denoise-net-count10-r96x.json"]),
    }),
    Object.freeze({
        id: "denoise-r96-test", mode: "fly", parts: 1,
        what: "Round 96's test (section 213): the shipped denoiser, D_10 and D_10X through the same chain on 48 new scenes (R 109000-109023, C 110000-110023) -- one CPU harvest; submit it at the commit holding render/denoise-net-count10-r96a.json and -r96x.json",
        argv: (k, K, dir, cache) => ["tools/denoiseStudy.mjs", "--harvest-count-test", "--round", "96", "--cache", cache],
        produces: Object.freeze(["render/denoise-results-count10x-r96.json"]),
    }),
    // 2026-12-18: round 98 (section 217) -- its training, then its test at the commit that holds the training's net
    Object.freeze({
        id: "denoise-r98-train", mode: "fly", parts: 1,
        what: "Round 98's training (section 217): U_TQN (round 87's U_TQ, quarter size, on round 95's crop-normalised loss, with its shuffled C2), on round 72's 200 + 20 sequences -- one CPU harvest",
        argv: (k, K, dir, cache) => ["tools/denoiseStudy.mjs", "--harvest-upscale-temporal-train", "--round", "98", "--cache", cache],
        produces: Object.freeze(["render/upscale-net-r98.json"]),
    }),
    Object.freeze({
        id: "denoise-r98-test", mode: "fly", parts: 1,
        what: "Round 98's test (section 217): U_TQN against round 87's U_TQ on 48 new scenes (R 113000-113023, C 114000-114023) -- one CPU harvest; submit it at the commit holding render/upscale-net-r98.json",
        argv: (k, K, dir, cache) => ["tools/denoiseStudy.mjs", "--harvest-upscale-temporal-test", "--round", "98", "--cache", cache],
        produces: Object.freeze(["render/denoise-results-upscale-quarter-r98.json"]),
    }),
    // 2026-12-23: round 101 (section 224) -- a test only, at its code commit
    Object.freeze({
        id: "denoise-r101-test", mode: "fly", parts: 1,
        what: "Round 101's test (section 224): U_TN against U_TH and U_TQN against U_TQ on 48 new scenes (R 115000-115023, C 116000-116023), each still, with its objects moving and with its lights moving -- one CPU harvest, nothing trained",
        argv: (k, K, dir, cache) => ["tools/denoiseStudy.mjs", "--harvest-upscale-temporal-test", "--round", "101", "--cache", cache],
        produces: Object.freeze(["render/denoise-results-upscale-motion-r101.json"]),
    }),
    // 2026-12-24: round 102 (section 226) -- a test only, at its code commit
    Object.freeze({
        id: "denoise-r102-test", mode: "fly", parts: 1,
        what: "Round 102's test (section 226): the history relit for the light's change against Bt, and U_TN and U_TQN on each, on 48 new scenes (R 117000-117023, C 118000-118023), each with its objects moving and with its lights moving -- one CPU harvest, nothing trained",
        argv: (k, K, dir, cache) => ["tools/denoiseStudy.mjs", "--harvest-upscale-temporal-test", "--round", "102", "--cache", cache],
        produces: Object.freeze(["render/denoise-results-upscale-relight-r102.json"]),
    }),
    // 2026-12-21 (Keith: "write the rig run sheet ... i would rather the peer rig-runner run reports"): Intel's TSNC encoder and decoder on the nine texture sets of brain/TSNC_VS_BCN.md part 5. The peer needs the built tools and the sets (brain/TSNC_RIG_RUNSHEET.md).
    Object.freeze({
        id: "tsnc-own-sets-smoke", mode: "fly", parts: 1,
        what: "TSNC encoder and decoder smoke test: one photo set (wood_planks_grey) at the encoder's preview preset (100 iterations), the GPU list, the CPU decode and three timed GPU decodes -- minutes, to find out whether the encoder runs on this box at all",
        argv: (k, K, dir, cache) => ["tools/ship/tsncRigStudy.mjs", "--preset", "smoke", "--cache", cache],
        produces: Object.freeze(["render/tsnc-own-sets-smoke.json"]),
    }),
    Object.freeze({
        id: "tsnc-own-sets-low", mode: "fly", parts: 1,
        what: "TSNC at the encoder's low preset (depth 16, 10,000 iterations) on the nine texture sets: size, the encoder's PSNR, our PSNR and SSIM, encode time, CPU and GPU decode time -- one run, hours",
        argv: (k, K, dir, cache) => ["tools/ship/tsncRigStudy.mjs", "--preset", "low", "--cache", cache],
        produces: Object.freeze(["render/tsnc-own-sets-low.json"]),
    }),
    Object.freeze({
        id: "tsnc-own-sets-high", mode: "fly", parts: 1,
        what: "TSNC at the encoder's high preset (depth 32, 10,000 iterations) on the nine texture sets: size, the encoder's PSNR, our PSNR and SSIM, encode time, CPU and GPU decode time -- one run, hours",
        argv: (k, K, dir, cache) => ["tools/ship/tsncRigStudy.mjs", "--preset", "high", "--cache", cache],
        produces: Object.freeze(["render/tsnc-own-sets-high.json"]),
    }),
    Object.freeze({
        id: "tsnc-own-sets-smoke-mips", mode: "fly", parts: 1,
        what: "TSNC with a mip chain (-GMC), one photo set at the preview preset: the bundle's size with mips, and each decoded mip level scored against the encoder's own generated level -- minutes",
        argv: (k, K, dir, cache) => ["tools/ship/tsncRigStudy.mjs", "--preset", "smoke-mips", "--cache", cache],
        produces: Object.freeze(["render/tsnc-own-sets-smoke-mips.json"]),
    }),
    Object.freeze({
        id: "tsnc-own-sets-low-mips", mode: "fly", parts: 1,
        what: "TSNC at the low preset with a mip chain (-GMC) on the nine texture sets: bundle size with mips, our PSNR per mip level against the encoder's generated levels, encode time, CPU and GPU decode time -- one run, about an hour or more",
        argv: (k, K, dir, cache) => ["tools/ship/tsncRigStudy.mjs", "--preset", "low-mips", "--cache", cache],
        produces: Object.freeze(["render/tsnc-own-sets-low-mips.json"]),
    }),
    Object.freeze({
        id: "tsnc-webgpu-decode", mode: "fly", parts: 1,
        what: "Our WGSL TSNC decoder on the rig's GPU, on the bundles the low and high studies left in the runner's cache: does it parse Intel's encoder's files, agree with the JavaScript decoder (largest 8-bit difference), and how long is one decode pass at 512, 1024 and 2048 -- minutes",
        argv: (k, K, dir, cache) => ["tools/ship/tsncWebgpuStudy.mjs", "--cache", cache],
        produces: Object.freeze(["render/tsnc-webgpu-decode.json"]),
    }),
    Object.freeze({
        id: "tsnc-webgpu-psnr", mode: "fly", parts: 1,
        what: "What the WGSL decode on the rig's GPU costs in dB against the source images (and against decodeCpu), at 2048, on the bundles of the low and high studies; Intel's own scores are the control -- about ten minutes",
        argv: (k, K, dir, cache) => ["tools/ship/tsncWebgpuPsnrStudy.mjs", "--cache", cache],
        produces: Object.freeze(["render/tsnc-webgpu-psnr.json"]),
    }),
    Object.freeze({
        id: "tsnc-intel-compare", mode: "fly", parts: 1,
        what: "Intel's own CPU and GPU decoders against our WGSL and our decodeCpu, all pairs, at 2048, on the bundles of the low and high studies: is our decode the same as Intel's, and do Intel's two backends differ from each other as ours do -- about fifteen minutes",
        argv: (k, K, dir, cache) => ["tools/ship/tsncIntelCompareStudy.mjs", "--cache", cache],
        produces: Object.freeze(["render/tsnc-intel-compare.json"]),
    }),
    Object.freeze({
        id: "tsnc-sphere", mode: "fly", parts: 1,
        what: "What decoding a TSNC bundle inside a lit material's shader costs a 1080p frame against ordinary textures (GPU timestamps), and whether tsnc-demo.html's live sphere keeps its device, on four bundles of the low and high studies -- about three minutes",
        argv: (k, K, dir, cache) => ["tools/ship/tsncSphereStudy.mjs", "--cache", cache],
        produces: Object.freeze(["render/tsnc-sphere.json"]),
    }),
    Object.freeze({
        id: "tsnc-packed-decode", mode: "fly", parts: 1,
        what: "The two forms of the network in render/tsncGpu.js (loops, and sizes written in with 4x4 matrices) decoding the 18 bundles of the low and high studies into textures: the images against each other, GPU pass time, wall time and cold compile time -- about five minutes",
        argv: (k, K, dir, cache) => ["tools/ship/tsncPackedStudy.mjs", "--cache", cache],
        produces: Object.freeze(["render/tsnc-packed-decode.json"]),
    }),
    Object.freeze({
        id: "tsnc-rendered", mode: "fly", parts: 1,
        what: "What TSNC low and high do to a lit picture of each of the nine texture sets, scored with the perceptual metric FLIP against the same picture from the source maps, on the bundles of the low and high studies; no GPU is used -- about ten minutes",
        argv: (k, K, dir, cache) => ["tools/ship/tsncRenderedStudy.mjs", "--cache", cache],
        produces: Object.freeze(["render/tsnc-rendered.json"]),
    }),
]);

/** The entry named `id`, or null. */
export const studyOf = (id) => (typeof id === "string" && STUDY.test(id) ? STUDIES.find((s) => s.id === id) || null : null);

/** The command lines of a study, one per part: [{ k, argv }]. Throws on an unknown study. `cache` is the folder a fly entry's harvest caches in. */
export function planOf(id, dir, cache = null) {
    const s = studyOf(id);
    if (!s) throw new Error(`studyJobs.planOf: no study ${JSON.stringify(id)} (known: ${STUDIES.map((x) => x.id).join(", ")})`);
    return planFor(s, dir, cache);
}
/** An entry's command lines, one per part: [{ k, argv }], each given the folder and (a fly's) the cache. Pure; planOf runs it on a registered entry. */
export const planFor = (s, dir, cache = null) => Array.from({ length: s.parts }, (_, i) => ({ k: i + 1, argv: s.argv(i + 1, s.parts, dir, cache) }));
/** What is wrong with a fly entry (an empty list: nothing). One part; its command one of FLY_COMMANDS and given --cache <the folder handed in>; 1 to 4 different render/*.json files produced. Pure. */
export function flyProblems(s) {
    const bad = [];
    if (!s || s.mode !== "fly") return ["not a fly entry"];
    if (s.parts !== 1) bad.push("a fly entry is one part");
    let a = null; try { a = s.argv(1, 1, "some/dir", "some/cache"); } catch (e) { bad.push("its argv threw"); }
    if (a) {
        if (!Array.isArray(a) || !a.every((x) => typeof x === "string")) bad.push("its argv is not a list of strings");
        else {
            if (!FLY_COMMANDS.includes(a[0])) bad.push(`its command ${JSON.stringify(a[0])} is not one of ${FLY_COMMANDS.join(", ")}`);
            const ci = a.indexOf("--cache");
            if (ci < 0 || a[ci + 1] !== "some/cache") bad.push("its command is not given --cache <the runner's folder>");
        }
    }
    const pr = s.produces;
    if (!Array.isArray(pr) || pr.length < 1 || pr.length > 4 || !pr.every((f) => typeof f === "string" && /^render\/[\w.-]+\.json$/.test(f)) || new Set(pr).size !== pr.length) bad.push("produces must be 1 to 4 different render/*.json files");
    return bad;
}
/** Where a fly entry's produced files go in rig-out/: [{ from, to }], `to` flat as <id>--<name>. Pure. */
export const flyCollect = (s) => (s.produces || []).map((f) => ({ from: f, to: `${s.id}--${f.split("/").pop()}` }));

const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
/** `v` cut down to the key tree of `shape` (objects recursively; arrays and values as they are), and the dotted paths `v` has that `shape` does not. */
export function projectOnto(v, shape, at = "", extra = []) {
    if (!isObj(v) || !isObj(shape)) return { value: v, extra };
    const out = {};
    for (const k of Object.keys(v)) { if (!(k in shape)) extra.push(at + k); }
    for (const k of Object.keys(shape)) if (k in v) out[k] = projectOnto(v[k], shape[k], at + k + ".", extra).value;
    return { value: out, extra };
}
/** A file's head and rows with the entry's timing fields taken out: { head, rows } (objects, not text). */
export function stripTiming(text, ignore) {
    const j = JSON.parse(text), { rows = [], ...head } = j;
    for (const k of ignore.file) delete head[k];
    return { head, rows: rows.map((r) => { const c = { ...r }; for (const k of ignore.row) delete c[k]; if (isObj(c.probe)) { c.probe = { ...c.probe }; for (const k of ignore.probe) delete c.probe[k]; } return c; }) };
}

/**
 * Compare one produced file with its committed copy, ON THE COMMITTED RECORD'S OWN FIELDS: each produced row is cut down to the key tree of the committed row before the two are compared, because the code may
 * have learned to record more since the record was flown (Round B and C added probe fields Round A's rows never had). The fields added since are listed (`added`), never compared and never a difference.
 * { file, rows, same, head, verdict: IDENTICAL | DIFFERS, firstDiff: { index, seed, kind, arm, keys } | null, added: [dotted paths] }.
 */
export function compareFile(name, producedText, committedText, ignore) {
    const a = stripTiming(committedText, ignore), b = stripTiming(producedText, ignore), added = new Set();
    let firstDiff = null, same = 0;
    const n = Math.max(a.rows.length, b.rows.length);
    for (let i = 0; i < n; i++) {
        const x = a.rows[i], y = b.rows[i];
        const proj = x && y ? projectOnto(y, x) : { value: y, extra: [] };
        for (const e of proj.extra) added.add(e);
        if (x && y && JSON.stringify(sorted(x)) === JSON.stringify(sorted(proj.value))) { same++; continue; }
        if (!firstDiff) {
            const X = x || {}, Y = proj.value || {};
            const keys = [...new Set([...Object.keys(X), ...Object.keys(Y)])].filter((k) => JSON.stringify(sorted(X[k])) !== JSON.stringify(sorted(Y[k]))).sort();
            firstDiff = { index: i, seed: X.seed ?? Y.seed ?? null, kind: X.kind ?? Y.kind ?? null, arm: X.arm ?? Y.arm ?? null, keys };
        }
    }
    const headProj = projectOnto(b.head, a.head);
    for (const e of headProj.extra) added.add("file." + e);
    const head = JSON.stringify(sorted(a.head)) === JSON.stringify(sorted(headProj.value));
    return { file: name, rows: n, same, head, verdict: head && same === n && a.rows.length === b.rows.length ? "IDENTICAL" : "DIFFERS", firstDiff, added: [...added].sort() };
}

/** The study's verdict from its per-file comparisons: IDENTICAL only when every file is; DIFFERS otherwise; INCOMPLETE when a file is missing (`null` in the list). */
export function verdictOf(results) {
    if (!results.length || results.some((r) => r === null)) return "INCOMPLETE";
    return results.every((r) => r.verdict === "IDENTICAL") ? "IDENTICAL" : "DIFFERS";
}

export function reportLines() {
    return ["[studyJobs] the studies a peer may run for the Brain Job Repo Report Runner (a `study` job names one; tools/ship/studyRunner.mjs runs it at the job's commit)",
        ...STUDIES.map((s) => `  ${s.id} (${s.mode}, ${s.parts} parts): ${s.what}`)];
}
