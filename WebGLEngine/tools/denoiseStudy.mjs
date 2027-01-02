// WebGLEngine/tools/denoiseStudy.mjs -- the denoiser arc's study, from the command line
//
// Run:  node tools/denoiseStudy.mjs --harvest-fsr1  the shipped network at HALF resolution, upscaled by FSR1, against the frames it could be
//                                                  instead (section 81) -> render/denoise-results-fsr1.json
// Run:  node tools/denoiseStudy.mjs --harvest-halfres  round 29 (section 89): the same question at 256 x 256, traced at 128,
//                                                     EASU the candidate -> render/denoise-results-halfres.json
// Run:  node tools/denoiseStudy.mjs --harvest-temporalup  round 32 (section 95): round 30's chain over eight jittered frames,
//       accumulated at full size, against the same chain on the measured frame alone and full size at 1 sample a frame.
// Run:  node tools/denoiseStudy.mjs --harvest-emitter  round 30 (section 91): round 29's chain with the emitters taken out of the
//                                                     upscale and composited at full size -> render/denoise-results-emitter.json
//       node tools/denoiseStudy.mjs --harvest-mesh  the SHIPPED network and filter on the engine's own geometry, nothing trained (section 79)
//                                                  -> render/denoise-results-mesh.json
//       node tools/denoiseStudy.mjs --harvest-mesh-c  the same, the shapes in family C's materials and light (section 127)
//                                                  -> render/denoise-results-mesh-c.json
//       node tools/denoiseStudy.mjs --harvest-page  the same on path-tracer.html's own six scenes (section 131)
//                                                  -> render/denoise-results-page.json
//       node tools/denoiseStudy.mjs --harvest-framegen  FSR3's generator between two of round 32's chain frames (section 133)
//                                                  -> render/denoise-results-framegen.json
//       node tools/denoiseStudy.mjs --harvest-framegen-lf  the same between light-free frames, lit at the midpoint (section 136)
//                                                  -> render/denoise-results-framegen-lf.json
//       node tools/denoiseStudy.mjs --harvest-framegen-display  round 60's arms graded in display space, C1 of the candidate (section 139)
//                                                  -> render/denoise-results-framegen-display.json
//       node tools/denoiseStudy.mjs --harvest-framegen-large    round 61's arrangement on 24 new scenes, C1 at 22 (section 142)
//                                                  -> render/denoise-results-framegen-large.json
//       node tools/denoiseStudy.mjs --harvest-framegen-holes    what a hole should show, the scaled fill (section 151)
//                                                  -> render/denoise-results-framegen-holes.json
//       node tools/denoiseStudy.mjs --harvest-upscale-train     FSR4 round 65: U trained, the candidate chosen (section 148)
//                                                  -> render/upscale-net-r65.json
//       node tools/denoiseStudy.mjs --harvest-upscale-test      FSR4 round 65: the 24 test scenes -> render/denoise-results-upscale-learned.json
//                                                  (either with --round 67, 68 or 69 for sections 155, 157 and 159, and --cache <dir> to resume)
//       node tools/denoiseStudy.mjs --harvest-count-train --round 86   D_S, the denoiser told each pixel's sample count (section 192) -> render/denoise-net-count-r86.json
//       node tools/denoiseStudy.mjs --harvest-count-test --round 86    round 82's test in four arms with D_S (section 192) -> render/denoise-results-count-r86.json
//       node tools/denoiseStudy.mjs --harvest-upscale-temporal-train   FSR4 round 70: U_T on sequences (section 161) -> render/upscale-net-r70.json
//       node tools/denoiseStudy.mjs --harvest-upscale-temporal-test    FSR4 round 70: the 24 test sequences -> render/denoise-results-upscale-temporal-r70.json
//                                       ... --round 77                 FSR4 round 77 (section 176): round 72's U_TH on 24 moving scenes -> render/denoise-results-upscale-moving-r77.json
//                                                  (either with --round 72 for section 167's U_TH, half size and 16 wide)
//                                       ... --round 101                round 101 (section 224): U_TN and U_TQN, each against the net it replaced, on 48 scenes still, objects moving and lights moving
//                                                                      -> render/denoise-results-upscale-motion-r101.json
//                                       ... --round 102                round 102 (section 226): the history relit for the light's change, and U_TN and U_TQN on it, on 48 scenes, objects moving and lights moving
//                                                                      -> render/denoise-results-upscale-relight-r102.json
//                                       ... --round 104 --cache <dir> [--part i/n]   round 104 (section 231): metal movers with and without their vectors, on 48 scenes with metal in view.
//                                                                      With --part every n-th scene is graded into the cache and nothing is written; without it -> render/denoise-results-upscale-metal-r104.json
//       node tools/denoiseStudy.mjs --harvest-r47  round 11 with the network 16 channels wide, the 32-channel one beside it (section 116) -> render/denoise-results-r47.json
//       node tools/denoiseStudy.mjs --harvest-r11  one large network trained on families R and C together (section 32) -> render/denoise-results-r11.json
//       node tools/denoiseStudy.mjs --secondary-r11  round 11 again, for section 32's secondary the first run skipped (section 33)
//                                                    -> render/denoise-results-r11-secondary.json
//       node tools/denoiseStudy.mjs --harvest-r10  the large network trained on family C (section 30) -> render/denoise-results-r10.json
//       node tools/denoiseStudy.mjs --harvest-r9   the large network, trained longer, the sign-flip test (section 28) -> render/denoise-results-r9.json
//       node tools/denoiseStudy.mjs --harvest-r8   round 7 with C1 on the training images (section 26) -> render/denoise-results-r8.json
//       node tools/denoiseStudy.mjs --harvest-r7   the randomized round (section 23) -> render/denoise-results-r7.json
//       node tools/denoiseStudy.mjs --harvest-r6   the emitter-mask round (section 21) -> render/denoise-results-r6.json
//       node tools/denoiseStudy.mjs --harvest-r5   the third-family round (section 19) -> render/denoise-results-r5.json
//       node tools/denoiseStudy.mjs --harvest-r4   the temporal round (section 17) -> render/denoise-results-r4.json
//       node tools/denoiseStudy.mjs --harvest-r3   the kernel-predicting round (section 15) -> render/denoise-results-r3.json
//       node tools/denoiseStudy.mjs --harvest-r2   the re-run (pre-registration section 13) -> render/denoise-results-r2.json
//       node tools/denoiseStudy.mjs --harvest-r1   round 1 exactly as harvested at b023baa4 (section 12) -> render/denoise-results.json
//       node tools/denoiseStudy.mjs --mini         the same pipeline on a miniature of NON-dataset scenes
//
//       ... --harvest-rN --cache <dir>   keep every rendered scene, tuned filter and trained network in <dir>; the same
//                                        command again resumes where the last stopped (section 24). The directory is
//                                        stamped with the round, the commit and the working tree's diff of the code, and
//                                        refused by any other.
//       ... --harvest-rN --workers <n>   train up to n networks at once in worker threads -- bit for bit the same
//                                        networks (render/denoisePool.mjs); the count is recorded beside the results.
//
// The pipeline is render/denoiseStudy.mjs (gated by render/denoiseStudy-selfcheck.mjs); this file only runs it and
// writes the results. *** A HARVEST NEVER OVERWRITES ONE. *** Each results file is its run's own output, committed
// unedited; this refuses to start when the file it would write already exists.
//
// *** EVERY OPTION A ROUND NAMES REACHES THE STUDY. *** Until section 33 this file passed each option by name, and
// round 11's harvest ran without its secondary because compareTrainSplits was not among them. Now a round's options
// are passed whole, less the file it writes -- render/denoiseStudy.mjs's studyOptions, each command's round from its
// HARVESTS -- and render/denoiseStudy-selfcheck.mjs holds that for every round. This file exports nothing.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { openCache, hashArrays } from "../render/denoiseCache.mjs";
import { runStudy, MINI, HARVESTS, studyOptions, runShippedStudy, ROUND_MESH, ROUND_MESH_C, ROUND_PAGE, SHIPPED_NET, runUpscaleStudy, ROUND_FSR1, ROUND_HALFRES, runEmitterAwareStudy, ROUND_EMITTER, runTemporalUpscaleStudy, ROUND_TEMPORALUP, runFrameGenStudy, ROUND_FRAMEGEN, ROUND_FRAMEGEN_LF, ROUND_FRAMEGEN_DISPLAY, ROUND_FRAMEGEN_LARGE, ROUND_FRAMEGEN_HOLES } from "../render/denoiseStudy.mjs";
import { decodeNet } from "../render/denoiseDevice.mjs";
import crypto from "node:crypto";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** FSR4's harvests (section 157): --cache <dir>, stamped by the results file, the commit and the uncommitted diff, so an interrupted run resumes. */
/** The --round a command names, as a number; null without one. */
const roundArg = (args) => { const i = args.indexOf("--round"); return i >= 0 ? +args[i + 1] : null; };

function upscaleCache(args, git, results) {
    const at = args.indexOf("--cache"), dir = at >= 0 ? args[at + 1] : null;
    if (at >= 0 && !dir) { console.log("[denoiseStudy] --cache needs a directory"); process.exit(2); }
    return dir ? openCache(path.resolve(dir), { results, commit: git("rev-parse", "HEAD").trim(), diff: hashArrays([git("diff", "HEAD", "--", "render", "brain", "physics", "tools/denoiseStudy.mjs")]) }) : null;
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    const args = process.argv.slice(2);
    const flag = Object.keys(HARVESTS).find((f) => args.includes(f)), round = flag ? HARVESTS[flag] : null;
    if (args.includes("--mini")) {
        const out = runStudy({ ...MINI, c0: false, log: (m) => console.log("[denoiseStudy --mini] " + m) });
        console.log(JSON.stringify({ run: out.verdict.run, reasons: out.verdict.reasons, determinism: out.determinism }, null, 1));
    } else if (args.includes("--harvest-temporalup")) {
        // section 95, round 32: round 30's chain over eight jittered frames, accumulated at full size -- nothing trained, the
        // shipped network decoded as denoise.html decodes it, its sha-256 beside the results
        const file = path.join(ENG, ROUND_TEMPORALUP.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${ROUND_TEMPORALUP.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const at = args.indexOf("--cache"), dir = at >= 0 ? args[at + 1] : null;
        if (at >= 0 && !dir) { console.log("[denoiseStudy] --cache needs a directory"); process.exit(2); }
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const cache = dir ? openCache(path.resolve(dir), { results: ROUND_TEMPORALUP.results, commit: git("rev-parse", "HEAD").trim(),
                                                         diff: hashArrays([git("diff", "HEAD", "--", "render", "brain", "physics", "mesh", "fx/fsr", "tools/denoiseStudy.mjs")]) }) : null;
        if (cache) console.log(`[denoiseStudy] cache ${cache.dir}`);
        const out = runTemporalUpscaleStudy({ splits: ROUND_TEMPORALUP.splits, image: ROUND_TEMPORALUP.image, test: ROUND_TEMPORALUP.test, c2Prior: ROUND_TEMPORALUP.c2Prior,
                                              net: decodeNet(shipped.net), harvest: true, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex"), source: shipped.source };
        out.commit = git("rev-parse", "--short=8", "HEAD").trim();
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${ROUND_TEMPORALUP.results}`);
    } else if (args.includes("--harvest-emitter")) {
        // section 91, round 30: round 29's chain with the emitters filled out of the half-size frame and composited at full size
        // from the geometry -- nothing trained, the shipped network decoded as denoise.html decodes it, its sha-256 beside the results
        const file = path.join(ENG, ROUND_EMITTER.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${ROUND_EMITTER.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const at = args.indexOf("--cache"), dir = at >= 0 ? args[at + 1] : null;
        if (at >= 0 && !dir) { console.log("[denoiseStudy] --cache needs a directory"); process.exit(2); }
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const cache = dir ? openCache(path.resolve(dir), { results: ROUND_EMITTER.results, commit: git("rev-parse", "HEAD").trim(),
                                                         diff: hashArrays([git("diff", "HEAD", "--", "render", "brain", "physics", "mesh", "fx/fsr", "tools/denoiseStudy.mjs")]) }) : null;
        if (cache) console.log(`[denoiseStudy] cache ${cache.dir}`);
        const out = runEmitterAwareStudy({ splits: ROUND_EMITTER.splits, image: ROUND_EMITTER.image, test: ROUND_EMITTER.test, c2Prior: ROUND_EMITTER.c2Prior,
                                           net: decodeNet(shipped.net), harvest: true, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex"), source: shipped.source };
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${ROUND_EMITTER.results}`);
    } else if (args.includes("--harvest-halfres")) {
        // section 89, round 29: round 26's chain at 256 x 256 with EASU the candidate -- nothing trained, the shipped network decoded
        // as denoise.html decodes it, its sha-256 beside the results
        const file = path.join(ENG, ROUND_HALFRES.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${ROUND_HALFRES.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const at = args.indexOf("--cache"), dir = at >= 0 ? args[at + 1] : null;
        if (at >= 0 && !dir) { console.log("[denoiseStudy] --cache needs a directory"); process.exit(2); }
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const cache = dir ? openCache(path.resolve(dir), { results: ROUND_HALFRES.results, commit: git("rev-parse", "HEAD").trim(),
                                                         diff: hashArrays([git("diff", "HEAD", "--", "render", "brain", "physics", "mesh", "fx/fsr", "tools/denoiseStudy.mjs")]) }) : null;
        if (cache) console.log(`[denoiseStudy] cache ${cache.dir}`);
        const out = runUpscaleStudy({ splits: ROUND_HALFRES.splits, image: ROUND_HALFRES.image, candidate: ROUND_HALFRES.candidate, test: ROUND_HALFRES.test,
                                      c2Prior: ROUND_HALFRES.c2Prior, net: decodeNet(shipped.net), harvest: true, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex"), source: shipped.source };
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${ROUND_HALFRES.results}`);
    } else if (args.includes("--harvest-fsr1")) {
        // section 81: nothing trained -- the shipped network decoded as denoise.html decodes it, its sha-256 beside the results
        const file = path.join(ENG, ROUND_FSR1.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${ROUND_FSR1.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const at = args.indexOf("--cache"), dir = at >= 0 ? args[at + 1] : null;
        if (at >= 0 && !dir) { console.log("[denoiseStudy] --cache needs a directory"); process.exit(2); }
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const cache = dir ? openCache(path.resolve(dir), { results: ROUND_FSR1.results, commit: git("rev-parse", "HEAD").trim(),
                                                         diff: hashArrays([git("diff", "HEAD", "--", "render", "brain", "physics", "mesh", "fx/fsr", "tools/denoiseStudy.mjs")]) }) : null;
        if (cache) console.log(`[denoiseStudy] cache ${cache.dir}`);
        const out = runUpscaleStudy({ net: decodeNet(shipped.net), harvest: true, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex"), source: shipped.source };
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${ROUND_FSR1.results}`);
    } else if (args.includes("--harvest-mesh")) {
        // section 79: nothing trained -- the shipped pair, decoded here exactly as denoise.html decodes it (decodeNet over
        // the file's `net`, the filter the file names), and the file's own sha-256 written beside the results
        const file = path.join(ENG, ROUND_MESH.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${ROUND_MESH.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const at = args.indexOf("--cache"), dir = at >= 0 ? args[at + 1] : null;
        if (at >= 0 && !dir) { console.log("[denoiseStudy] --cache needs a directory"); process.exit(2); }
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const cache = dir ? openCache(path.resolve(dir), { results: ROUND_MESH.results, commit: git("rev-parse", "HEAD").trim(),
                                                         diff: hashArrays([git("diff", "HEAD", "--", "render", "brain", "physics", "mesh", "tools/denoiseStudy.mjs")]) }) : null;
        if (cache) console.log(`[denoiseStudy] cache ${cache.dir}`);
        const out = runShippedStudy({ net: decodeNet(shipped.net), filter: shipped.filter, harvest: true, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex"), source: shipped.source };
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${ROUND_MESH.results}`);
    } else if (args.includes("--harvest-mesh-c")) {
        // section 127: section 79's round in family C's materials and light, nothing trained -- the shipped pair, decoded here exactly as denoise.html decodes it (decodeNet over
        // the file's `net`, the filter the file names), and the file's own sha-256 written beside the results
        const file = path.join(ENG, ROUND_MESH_C.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${ROUND_MESH_C.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const at = args.indexOf("--cache"), dir = at >= 0 ? args[at + 1] : null;
        if (at >= 0 && !dir) { console.log("[denoiseStudy] --cache needs a directory"); process.exit(2); }
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const cache = dir ? openCache(path.resolve(dir), { results: ROUND_MESH_C.results, commit: git("rev-parse", "HEAD").trim(),
                                                         diff: hashArrays([git("diff", "HEAD", "--", "render", "brain", "physics", "mesh", "tools/denoiseStudy.mjs")]) }) : null;
        if (cache) console.log(`[denoiseStudy] cache ${cache.dir}`);
        const out = runShippedStudy({ splits: ROUND_MESH_C.splits, net: decodeNet(shipped.net), filter: shipped.filter, harvest: true, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex"), source: shipped.source };
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${ROUND_MESH_C.results}`);
    } else if (args.includes("--harvest-page")) {
        // section 131: section 79's round on path-tracer.html's own six scenes, nothing trained -- the shipped pair, decoded here exactly as denoise.html decodes it (decodeNet over
        // the file's `net`, the filter the file names), and the file's own sha-256 written beside the results
        const file = path.join(ENG, ROUND_PAGE.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${ROUND_PAGE.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const at = args.indexOf("--cache"), dir = at >= 0 ? args[at + 1] : null;
        if (at >= 0 && !dir) { console.log("[denoiseStudy] --cache needs a directory"); process.exit(2); }
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const cache = dir ? openCache(path.resolve(dir), { results: ROUND_PAGE.results, commit: git("rev-parse", "HEAD").trim(),
                                                         diff: hashArrays([git("diff", "HEAD", "--", "render", "brain", "physics", "mesh", "tools/denoiseStudy.mjs")]) }) : null;
        if (cache) console.log(`[denoiseStudy] cache ${cache.dir}`);
        const out = runShippedStudy({ splits: ROUND_PAGE.splits, c1Min: ROUND_PAGE.c1Min, net: decodeNet(shipped.net), filter: shipped.filter, harvest: true, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex"), source: shipped.source };
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${ROUND_PAGE.results}`);
    } else if (args.includes("--harvest-framegen")) {
        // section 133, round 59: FSR3's generator between two of round 32's chain frames -- nothing trained, the shipped
        // network decoded as denoise.html decodes it, its sha-256 beside the results
        const file = path.join(ENG, ROUND_FRAMEGEN.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${ROUND_FRAMEGEN.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const at = args.indexOf("--cache"), dir = at >= 0 ? args[at + 1] : null;
        if (at >= 0 && !dir) { console.log("[denoiseStudy] --cache needs a directory"); process.exit(2); }
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const cache = dir ? openCache(path.resolve(dir), { results: ROUND_FRAMEGEN.results, commit: git("rev-parse", "HEAD").trim(),
                                                         diff: hashArrays([git("diff", "HEAD", "--", "render", "brain", "physics", "mesh", "fx/fsr", "tools/denoiseStudy.mjs")]) }) : null;
        if (cache) console.log(`[denoiseStudy] cache ${cache.dir}`);
        const out = runFrameGenStudy({ splits: ROUND_FRAMEGEN.splits, image: ROUND_FRAMEGEN.image, test: ROUND_FRAMEGEN.test, c2Prior: ROUND_FRAMEGEN.c2Prior,
                                              net: decodeNet(shipped.net), harvest: true, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex"), source: shipped.source };
        out.commit = git("rev-parse", "--short=8", "HEAD").trim();
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${ROUND_FRAMEGEN.results}`);
    } else if (args.includes("--harvest-framegen-lf")) {
        // section 136, round 60: the same generator between LIGHT-FREE frames, the lights put back at the midpoint -- nothing trained, the shipped
        // network decoded as denoise.html decodes it, its sha-256 beside the results
        const file = path.join(ENG, ROUND_FRAMEGEN_LF.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${ROUND_FRAMEGEN_LF.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const at = args.indexOf("--cache"), dir = at >= 0 ? args[at + 1] : null;
        if (at >= 0 && !dir) { console.log("[denoiseStudy] --cache needs a directory"); process.exit(2); }
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const cache = dir ? openCache(path.resolve(dir), { results: ROUND_FRAMEGEN_LF.results, commit: git("rev-parse", "HEAD").trim(),
                                                         diff: hashArrays([git("diff", "HEAD", "--", "render", "brain", "physics", "mesh", "fx/fsr", "tools/denoiseStudy.mjs")]) }) : null;
        if (cache) console.log(`[denoiseStudy] cache ${cache.dir}`);
        const out = runFrameGenStudy({ splits: ROUND_FRAMEGEN_LF.splits, image: ROUND_FRAMEGEN_LF.image, arrangement: ROUND_FRAMEGEN_LF.arrangement, test: ROUND_FRAMEGEN_LF.test, c2Prior: ROUND_FRAMEGEN_LF.c2Prior,
                                              net: decodeNet(shipped.net), harvest: true, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex"), source: shipped.source };
        out.commit = git("rev-parse", "--short=8", "HEAD").trim();
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${ROUND_FRAMEGEN_LF.results}`);
    } else if (args.includes("--harvest-framegen-display")) {
        // section 139, round 61: round 60's arrangement graded in display space, C1 of the candidate alone -- nothing trained, the shipped
        // network decoded as denoise.html decodes it, its sha-256 beside the results
        const file = path.join(ENG, ROUND_FRAMEGEN_DISPLAY.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${ROUND_FRAMEGEN_DISPLAY.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const at = args.indexOf("--cache"), dir = at >= 0 ? args[at + 1] : null;
        if (at >= 0 && !dir) { console.log("[denoiseStudy] --cache needs a directory"); process.exit(2); }
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const cache = dir ? openCache(path.resolve(dir), { results: ROUND_FRAMEGEN_DISPLAY.results, commit: git("rev-parse", "HEAD").trim(),
                                                         diff: hashArrays([git("diff", "HEAD", "--", "render", "brain", "physics", "mesh", "fx/fsr", "tools/denoiseStudy.mjs")]) }) : null;
        if (cache) console.log(`[denoiseStudy] cache ${cache.dir}`);
        const out = runFrameGenStudy({ splits: ROUND_FRAMEGEN_DISPLAY.splits, image: ROUND_FRAMEGEN_DISPLAY.image, arrangement: ROUND_FRAMEGEN_DISPLAY.arrangement, test: ROUND_FRAMEGEN_DISPLAY.test, c2Prior: ROUND_FRAMEGEN_DISPLAY.c2Prior,
                                              net: decodeNet(shipped.net), harvest: true, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex"), source: shipped.source };
        out.commit = git("rev-parse", "--short=8", "HEAD").trim();
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${ROUND_FRAMEGEN_DISPLAY.results}`);
    } else if (args.includes("--harvest-framegen-large")) {
        // section 142, round 62: round 61's arrangement on 24 new scenes, C1 at 22 of the candidate alone -- nothing trained, the shipped
        // network decoded as denoise.html decodes it, its sha-256 beside the results
        const file = path.join(ENG, ROUND_FRAMEGEN_LARGE.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${ROUND_FRAMEGEN_LARGE.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const at = args.indexOf("--cache"), dir = at >= 0 ? args[at + 1] : null;
        if (at >= 0 && !dir) { console.log("[denoiseStudy] --cache needs a directory"); process.exit(2); }
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const cache = dir ? openCache(path.resolve(dir), { results: ROUND_FRAMEGEN_LARGE.results, commit: git("rev-parse", "HEAD").trim(),
                                                         diff: hashArrays([git("diff", "HEAD", "--", "render", "brain", "physics", "mesh", "fx/fsr", "tools/denoiseStudy.mjs")]) }) : null;
        if (cache) console.log(`[denoiseStudy] cache ${cache.dir}`);
        const out = runFrameGenStudy({ splits: ROUND_FRAMEGEN_LARGE.splits, image: ROUND_FRAMEGEN_LARGE.image, arrangement: ROUND_FRAMEGEN_LARGE.arrangement, test: ROUND_FRAMEGEN_LARGE.test, c2Prior: ROUND_FRAMEGEN_LARGE.c2Prior, c1Min: ROUND_FRAMEGEN_LARGE.c1Min,
                                              net: decodeNet(shipped.net), harvest: true, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex"), source: shipped.source };
        out.commit = git("rev-parse", "--short=8", "HEAD").trim();
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${ROUND_FRAMEGEN_LARGE.results}`);
    } else if (args.includes("--harvest-framegen-holes")) {
        // section 151, round 66: what a hole should show -- the scaled fill's holes black, cross-faded, from L7; C1 at 22 of each candidate -- nothing trained, the shipped
        // network decoded as denoise.html decodes it, its sha-256 beside the results
        const file = path.join(ENG, ROUND_FRAMEGEN_HOLES.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${ROUND_FRAMEGEN_HOLES.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const at = args.indexOf("--cache"), dir = at >= 0 ? args[at + 1] : null;
        if (at >= 0 && !dir) { console.log("[denoiseStudy] --cache needs a directory"); process.exit(2); }
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const cache = dir ? openCache(path.resolve(dir), { results: ROUND_FRAMEGEN_HOLES.results, commit: git("rev-parse", "HEAD").trim(),
                                                         diff: hashArrays([git("diff", "HEAD", "--", "render", "brain", "physics", "mesh", "fx/fsr", "tools/denoiseStudy.mjs")]) }) : null;
        if (cache) console.log(`[denoiseStudy] cache ${cache.dir}`);
        const out = runFrameGenStudy({ splits: ROUND_FRAMEGEN_HOLES.splits, image: ROUND_FRAMEGEN_HOLES.image, arrangement: ROUND_FRAMEGEN_HOLES.arrangement, test: ROUND_FRAMEGEN_HOLES.test, c2Prior: ROUND_FRAMEGEN_HOLES.c2Prior, c1Min: ROUND_FRAMEGEN_HOLES.c1Min,
                                              net: decodeNet(shipped.net), harvest: true, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex"), source: shipped.source };
        out.commit = git("rev-parse", "--short=8", "HEAD").trim();
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${ROUND_FRAMEGEN_HOLES.results}`);
    } else if (args.includes("--harvest-upscale-temporal-train") && [94, 95, 98].includes(roundArg(args))) {
        // round 94 (section 207): U_TW and U_TL trained on the same sequences, rendered once; each arm's file as a temporal training file (U_TL's c2 null)
        // round 95 (section 211): the same for U_TB and U_TN (U_TN's c2 null), each arm's loss and U_TB's family weights in its config
        // round 98 (section 217): one arm, U_TQN (quarter, crop loss, with its C2)
        const LT = await import("../render/learnedUpscaleTemporalStudy.mjs"), { encodeNet: enc } = await import("../render/denoiseDevice.mjs"), RD = LT.temporalRound(roundArg(args));
        const there = RD.arms.filter((a) => fs.existsSync(path.join(ENG, a.net)));
        if (there.length) { console.log(`[denoiseStudy] ${there.map((a) => a.net).join(", ")} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const startCommit = git("rev-parse", "--short=8", "HEAD").trim(), cache = upscaleCache(args, git, RD.arms[0].net);
        const rs = LT.runWideTraining({ splits: RD.splits, arms: RD.arms, W: RD.image, sppIn: RD.sppIn, sppRef: RD.sppRef, seeds: RD.seeds, net: decodeNet(shipped.net), harvest: true, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        rs.forEach((r, i) => { const a = RD.arms[i];
            const out = { arm: r.name, candidate: r.candidate, runs: r.runs.map((x) => ({ seed: x.seed, valMean: x.valMean, val: x.val, losses: x.losses, net: enc(x.net) })),
                          c2: r.c2 ? { seed: r.c2.seed, shuffle: r.c2.shuffle, losses: r.c2.losses, net: enc(r.c2.net) } : null, config: r.config, ms: r.ms,
                          shipped: { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex") }, commit: startCommit,
                          round: RD.round, ...(cache ? { cache: { hits: cache.hits, misses: cache.misses } } : {}) };
            fs.writeFileSync(path.join(ENG, a.net), JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
            console.log(`[denoiseStudy] wrote ${a.net}`); });
    } else if (args.includes("--harvest-upscale-temporal-test") && roundArg(args) === 104) {
        // round 104 (section 231): metal movers with their vectors and without; nothing is trained. --part i/n grades every n-th scene into the cache and stops there
        const LT = await import("../render/learnedUpscaleTemporalStudy.mjs"), RD = LT.temporalRound(104);
        const file = path.join(ENG, RD.results), at = args.indexOf("--part"), part = at >= 0 ? (/^(\d+)\/(\d+)$/.exec(args[at + 1] || "") || []).slice(1).map(Number) : null;
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${RD.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        if (part && !(part.length === 2 && part[0] < part[1])) { console.log("[denoiseStudy] --part is i/n, i from 0"); process.exit(2); }
        const read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, f), "utf8")), cand = (tr) => decodeNet(tr.runs.find((x) => x.seed === tr.candidate).net), from = RD.nets.map((n) => ({ ...n, tr: read(n.net) }));
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const startCommit = git("rev-parse", "--short=8", "HEAD").trim(), cache = upscaleCache(args, git, RD.results);
        const out = LT.runMetalTest({ splits: RD.splits, lost: RD.lost, W: RD.image, sppIn: RD.sppIn, sppRef: RD.sppRefTest, net: decodeNet(shipped.net), nets: Object.fromEntries(from.map((x) => [x.name, cand(x.tr)])),
                                      c2: Object.fromEntries(from.map((x) => [x.name, decodeNet(read(x.c2).c2.net)])), round: RD.round, harvest: true, test: RD.test, c1Min: RD.c1Min, minGain: RD.minGain, part, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        if (part) { console.log(`[denoiseStudy] part ${part.join("/")} is in the cache`); process.exit(0); }
        out.trained = from.map((x) => ({ net: x.name, file: x.net, candidate: x.tr.candidate, commit: x.tr.commit }));
        out.round = RD.round;
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex") };
        out.commit = startCommit;
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${RD.results}`);
    } else if (args.includes("--harvest-upscale-temporal-test") && roundArg(args) === 102) {
        // round 102 (section 226): the history relit, against Bt, and the two default nets on it; nothing is trained
        const LT = await import("../render/learnedUpscaleTemporalStudy.mjs"), RD = LT.temporalRound(102);
        const file = path.join(ENG, RD.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${RD.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, f), "utf8")), cand = (tr) => decodeNet(tr.runs.find((x) => x.seed === tr.candidate).net), from = RD.nets.map((n) => ({ ...n, tr: read(n.net) }));
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const startCommit = git("rev-parse", "--short=8", "HEAD").trim(), cache = upscaleCache(args, git, RD.results);
        const out = LT.runRelightTest({ splits: RD.splits, W: RD.image, sppIn: RD.sppIn, sppRef: RD.sppRefTest, net: decodeNet(shipped.net), nets: Object.fromEntries(from.map((x) => [x.name, cand(x.tr)])),
                                        c2: Object.fromEntries(from.map((x) => [x.name, decodeNet(read(x.c2).c2.net)])), round: RD.round, harvest: true, test: RD.test, c1Min: RD.c1Min, minGain: RD.minGain, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        out.trained = from.map((x) => ({ net: x.name, file: x.net, candidate: x.tr.candidate, commit: x.tr.commit }));
        out.round = RD.round;
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex") };
        out.commit = startCommit;
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${RD.results}`);
    } else if (args.includes("--harvest-upscale-temporal-test") && roundArg(args) === 101) {
        // round 101 (section 224): U_TN against U_TH and U_TQN against U_TQ, the scenes still, their objects moving and their lights moving; nothing is trained
        const LT = await import("../render/learnedUpscaleTemporalStudy.mjs"), RD = LT.temporalRound(101);
        const file = path.join(ENG, RD.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${RD.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, f), "utf8")), cand = (tr) => decodeNet(tr.runs.find((x) => x.seed === tr.candidate).net);
        const from = RD.pairs.flatMap((p) => [[p.ref, p.refNet], [p.name, p.net]]).map(([name, f]) => ({ name, file: f, tr: read(f) }));
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const startCommit = git("rev-parse", "--short=8", "HEAD").trim(), cache = upscaleCache(args, git, RD.results);
        const out = LT.runMotionTest({ splits: RD.splits, W: RD.image, sppIn: RD.sppIn, sppRef: RD.sppRefTest, net: decodeNet(shipped.net), pairs: RD.pairs, nets: Object.fromEntries(from.map((x) => [x.name, cand(x.tr)])),
                                       c2: Object.fromEntries(RD.pairs.map((p) => [p.name, decodeNet(read(p.c2).c2.net)])), round: RD.round, harvest: true, test: RD.test, c1Min: RD.c1Min, minGain: RD.minGain, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        out.trained = from.map((x) => ({ net: x.name, file: x.file, candidate: x.tr.candidate, commit: x.tr.commit }));
        out.round = RD.round;
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex") };
        out.commit = startCommit;
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${RD.results}`);
    } else if (args.includes("--harvest-upscale-temporal-test") && roundArg(args) === 98) {
        // round 98 (section 217): U_TQN (its file's candidate) against round 87's U_TQ (RD.baseline), one hypothesis; C2 is U_TQN's shuffled-target net
        const LT = await import("../render/learnedUpscaleTemporalStudy.mjs"), RD = LT.temporalRound(98);
        const file = path.join(ENG, RD.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${RD.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, f), "utf8")), cand = (tr) => decodeNet(tr.runs.find((x) => x.seed === tr.candidate).net);
        const tn = read(RD.arms[0].net), b0 = read(RD.baseline);
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const startCommit = git("rev-parse", "--short=8", "HEAD").trim(), cache = upscaleCache(args, git, RD.results);
        const out = LT.runLossTest({ splits: RD.splits, W: RD.image, sppIn: RD.sppIn, sppRef: RD.sppRefTest, net: decodeNet(shipped.net), UR: cand(b0), UN: cand(tn), Uc2: decodeNet(tn.c2.net),
                                     round: RD.round, harvest: true, test: RD.test, c1Min: RD.c1Min, labels: RD.labels, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        const c = tn.runs.find((x) => x.seed === tn.candidate);
        out.trained = [{ arm: RD.arms[0].name, file: RD.arms[0].net, candidate: tn.candidate, commit: tn.commit, valMean: c.valMean, finalLoss: c.losses[c.losses.length - 1], runs: tn.runs.map((x) => ({ seed: x.seed, valMean: x.valMean })), loss: tn.config.loss }];
        out.baseline = { file: RD.baseline, candidate: b0.candidate, commit: b0.commit };
        out.round = RD.round;
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex") };
        out.commit = startCommit;
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${RD.results}`);
    } else if (args.includes("--harvest-upscale-temporal-test") && [94, 95].includes(roundArg(args))) {
        // round 94 (section 207): U_TW and U_TL (each its file's candidate) against round 72's U_TH (RD.baseline); C2 is U_TW's shuffled-target net
        // round 95 (section 211): U_TB in U_TW's place and U_TN in U_TL's, named by RD.labels; C2 is U_TB's
        const LT = await import("../render/learnedUpscaleTemporalStudy.mjs"), RD = LT.temporalRound(roundArg(args));
        const file = path.join(ENG, RD.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${RD.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, f), "utf8")), cand = (tr) => decodeNet(tr.runs.find((x) => x.seed === tr.candidate).net);
        const [tw, tl] = RD.arms.map((a) => read(a.net)), b0 = read(RD.baseline);
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const startCommit = git("rev-parse", "--short=8", "HEAD").trim(), cache = upscaleCache(args, git, RD.results);
        const out = LT.runWideTest({ splits: RD.splits, W: RD.image, sppIn: RD.sppIn, sppRef: RD.sppRefTest, net: decodeNet(shipped.net), UH: cand(b0), UW: cand(tw), UL: cand(tl), Uc2: decodeNet(tw.c2.net),
                                     round: RD.round, harvest: true, test: RD.test, c1Min: RD.c1Min, ...(RD.labels ? { labels: RD.labels } : {}), cache, log: (m) => console.log("[denoiseStudy] " + m) });
        // section 207's descriptive training figures: each arm's candidate's validation and its last training loss
        out.trained = RD.arms.map((a, i) => { const tr = [tw, tl][i], c = tr.runs.find((x) => x.seed === tr.candidate);
            return { arm: a.name, file: a.net, candidate: tr.candidate, commit: tr.commit, valMean: c.valMean, finalLoss: c.losses[c.losses.length - 1], ...(tr.config.loss ? { loss: tr.config.loss } : {}), ...(tr.config.familyWeights ? { familyWeights: tr.config.familyWeights } : {}) }; });
        out.baseline = { file: RD.baseline, candidate: b0.candidate, commit: b0.commit };
        out.round = RD.round;
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex") };
        out.commit = startCommit;
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${RD.results}`);
    } else if (args.includes("--harvest-upscale-temporal-train")) {
        // FSR4, round 70 (section 161): U_T trained on three seeds over the training sequences, the candidate by validation, and C2's U_T
        // section 167: --round 72 trains U_TH (half size, 16 wide); section 190: --round 84 trains U_TH8 (half size, 8 wide); section 195: --round 87 trains U_TQ (quarter size, 16 wide); section 203: --round 92 trains U_THR (U_TH's shape, R scenes alone); round 70's U_T otherwise
        const LT = await import("../render/learnedUpscaleTemporalStudy.mjs"), { encodeNet: enc } = await import("../render/denoiseDevice.mjs"), ri = args.indexOf("--round"), RD = LT.temporalRound(ri >= 0 ? +args[ri + 1] : null);
        if (RD.testOnly) { console.log(`[denoiseStudy] round ${RD.round} is a test only (section 197) -- it trains nothing; run --harvest-upscale-temporal-test --round ${RD.round}`); process.exit(2); }
        if (RD.moving && !RD.trainMoving) { console.log(`[denoiseStudy] round ${RD.round} is a test only (section 176) -- it trains nothing; run --harvest-upscale-temporal-test --round ${RD.round}`); process.exit(2); }
        const file = path.join(ENG, RD.net);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${RD.net} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const startCommit = git("rev-parse", "--short=8", "HEAD").trim(), cache = upscaleCache(args, git, RD.net);
        const r = LT.runTemporalTraining({ splits: RD.splits, W: RD.image, sppIn: RD.sppIn, sppRef: RD.sppRef, net: decodeNet(shipped.net), harvest: true, cache, variant: RD.variant, moving: !!RD.trainMoving, log: (m) => console.log("[denoiseStudy] " + m) });
        const out = { candidate: r.candidate, runs: r.runs.map((x) => ({ seed: x.seed, valMean: x.valMean, val: x.val, losses: x.losses, net: enc(x.net) })),
                      c2: { seed: r.c2.seed, shuffle: r.c2.shuffle, losses: r.c2.losses, net: enc(r.c2.net) }, config: r.config, ms: r.ms,
                      shipped: { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex") }, commit: startCommit,
                      round: RD.round, ...(cache ? { cache: { hits: cache.hits, misses: cache.misses } } : {}) };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${RD.net}`);
    } else if (args.includes("--harvest-count-train") && roundArg(args) === 96) {
        // round 96 (section 213): D_10 (round 11's split again, no C2) and D_10X (twice the set, with C2), every count image rendered once; each arm's file
        const CS = await import("../render/countDenoiserStudy.mjs"), { encodeNet: enc } = await import("../render/denoiseDevice.mjs"), RD = CS.countRound(96);
        const there = RD.arms.filter((a) => fs.existsSync(path.join(ENG, a.net)));
        if (there.length) { console.log(`[denoiseStudy] ${there.map((a) => a.net).join(", ")} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const startCommit = git("rev-parse", "--short=8", "HEAD").trim(), cache = upscaleCache(args, git, RD.arms[0].net);
        const rs = CS.runRetrainTraining({ arms: RD.arms, harvest: true, w: RD.image, sppRef: RD.sppRef, seeds: RD.seeds, train: RD.train, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        rs.forEach((r, i) => { const a = RD.arms[i];
            const out = { arm: r.name, candidate: r.candidate, runs: r.runs.map((x) => ({ seed: x.seed, valMean: x.valMean, val: x.val, losses: x.losses, net: enc(x.net) })),
                          c2: r.c2 ? { seed: r.c2.seed, shuffle: r.c2.shuffle, losses: r.c2.losses, net: enc(r.c2.net) } : null, config: r.config, ms: r.ms, commit: startCommit,
                          round: RD.round, ...(cache ? { cache: { hits: cache.hits, misses: cache.misses } } : {}) };
            fs.writeFileSync(path.join(ENG, a.net), JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
            console.log(`[denoiseStudy] wrote ${a.net}`); });
    } else if (args.includes("--harvest-count-test") && roundArg(args) === 96) {
        // round 96 (section 213): the shipped denoiser, D_10 and D_10X (each its file's candidate) and D_10X's C2 on the same traces
        const CS = await import("../render/countDenoiserStudy.mjs"), RD = CS.countRound(96), file = path.join(ENG, RD.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${RD.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, f), "utf8")), cand = (tr) => decodeNet(tr.runs.find((x) => x.seed === tr.candidate).net);
        const [ta, tx] = RD.arms.map((a) => read(a.net)), r91 = read(RD.r91.results);
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const startCommit = git("rev-parse", "--short=8", "HEAD").trim(), cache = upscaleCache(args, git, RD.results);
        const out = CS.runRetrainTest({ splits: RD.splits, W: RD.testImage, sppIn: RD.sppIn, sppRef: RD.sppRefTest, net: decodeNet(shipped.net), da: cand(ta), dx: cand(tx), dxC2: decodeNet(tx.c2.net),
                                        round: RD.round, harvest: true, test: RD.test, c1Min: RD.c1Min, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        // section 213's descriptive training figures: each arm's candidate's validation and its last training loss; P5, D_10's candidate against round 91's
        out.trained = RD.arms.map((a, i) => { const tr = [ta, tx][i], c = tr.runs.find((x) => x.seed === tr.candidate);
            return { arm: a.name, file: a.net, candidate: tr.candidate, commit: tr.commit, valMean: c.valMean, finalLoss: c.losses[c.losses.length - 1], runs: tr.runs.map((x) => ({ seed: x.seed, valMean: x.valMean })) }; });
        out.r91 = { results: RD.r91.results, candidate: r91.trained.candidate, sameCandidate: ta.candidate === r91.trained.candidate };
        out.round = RD.round;
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex") };
        out.commit = startCommit;
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${RD.results}`);
    } else if (args.includes("--harvest-count-train")) {
        // round 86 (section 192): D_S, round 11's network told each pixel's sample count, trained on round 11's scenes as count images
        const CS = await import("../render/countDenoiserStudy.mjs"), { encodeNet: enc } = await import("../render/denoiseDevice.mjs"), ri = args.indexOf("--round"), RD = CS.countRound(ri >= 0 ? +args[ri + 1] : null);
        const file = path.join(ENG, RD.net);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${RD.net} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const startCommit = git("rev-parse", "--short=8", "HEAD").trim(), cache = upscaleCache(args, git, RD.net);
        const r = CS.runCountTraining({ splits: RD.trainSplits, harvest: true, w: RD.image, sppRef: RD.sppRef, seeds: RD.seeds, train: RD.train, withCount: RD.withCount !== false, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        const out = { candidate: r.candidate, runs: r.runs.map((x) => ({ seed: x.seed, valMean: x.valMean, val: x.val, losses: x.losses, net: enc(x.net) })),
                      c2: { seed: r.c2.seed, shuffle: r.c2.shuffle, losses: r.c2.losses, net: enc(r.c2.net) }, config: r.config, ms: r.ms, commit: startCommit,
                      round: RD.round, ...(cache ? { cache: { hits: cache.hits, misses: cache.misses } } : {}) };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${RD.net}`);
    } else if (args.includes("--harvest-count-test")) {
        // round 86 (section 192): round 82's test in four arms, the candidate D_S and C2's read from the committed training file
        const CS = await import("../render/countDenoiserStudy.mjs"), ri = args.indexOf("--round"), RD = CS.countRound(ri >= 0 ? +args[ri + 1] : null);
        const file = path.join(ENG, RD.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${RD.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const tr = JSON.parse(fs.readFileSync(path.join(ENG, RD.net), "utf8")), cand = tr.runs.find((x) => x.seed === tr.candidate);
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const startCommit = git("rev-parse", "--short=8", "HEAD").trim(), cache = upscaleCache(args, git, RD.results);
        // section 201 (round 91): D_10 and its C2 from the round's file, D_S from round 86's (RD.dsNet), the shipped denoiser beside them
        const dsTr = RD.dsNet ? JSON.parse(fs.readFileSync(path.join(ENG, RD.dsNet), "utf8")) : null;
        const out = RD.dsNet
            ? CS.runDenoiserTest({ splits: RD.splits, W: RD.testImage, sppIn: RD.sppIn, sppRef: RD.sppRefTest, net: decodeNet(shipped.net), ds: decodeNet(dsTr.runs.find((x) => x.seed === dsTr.candidate).net), d10: decodeNet(cand.net), d10C2: decodeNet(tr.c2.net),
                                   round: RD.round, harvest: true, test: RD.test, c1Min: RD.c1Min, cache, log: (m) => console.log("[denoiseStudy] " + m) })
            : CS.runCountTest({ splits: RD.splits, W: RD.testImage, sppIn: RD.sppIn, sppRef: RD.sppRefTest, net: decodeNet(shipped.net), ds: decodeNet(cand.net), dsC2: decodeNet(tr.c2.net),
                                      round: RD.round, harvest: true, test: RD.test, c1Min: RD.c1Min, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        if (dsTr) out.dsTrained = { file: RD.dsNet, candidate: dsTr.candidate, commit: dsTr.commit };
        out.trained = { file: RD.net, candidate: tr.candidate, commit: tr.commit };
        out.round = RD.round;
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex") };
        out.commit = startCommit;
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${RD.results}`);
    } else if (args.includes("--harvest-upscale-temporal-test")) {
        // FSR4, round 70 (section 161): the 24 test sequences, the candidate U_T and C2's read from the committed training file
        const LT = await import("../render/learnedUpscaleTemporalStudy.mjs"), ri = args.indexOf("--round"), RD = LT.temporalRound(ri >= 0 ? +args[ri + 1] : null);
        const file = path.join(ENG, RD.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${RD.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const tr = JSON.parse(fs.readFileSync(path.join(ENG, RD.net), "utf8")), cand = tr.runs.find((x) => x.seed === tr.candidate);
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const startCommit = git("rev-parse", "--short=8", "HEAD").trim(), cache = upscaleCache(args, git, RD.results);
        // round 77 (section 176): the moving test, round 72's U_TH read from RD.net; round 78 (section 178): U_THM from RD.net, and round 72's U_TH
        // from RD.baseline graded beside it
        const b0 = RD.baseline ? JSON.parse(fs.readFileSync(path.join(ENG, RD.baseline), "utf8")) : null, U0 = b0 ? decodeNet(b0.runs.find((x) => x.seed === b0.candidate).net) : null;
        // round 79 (section 180): the vectors test, round 72's U_TH read from RD.net
        // round 80 (section 182): the check test, its gamma the round's
        // round 93 (section 205): Bt_L against Bt with the lights moving -- round 72's C2 U_TH from RD.net, nothing trained
        const out = (RD.lumTaus ? LT.runLumRejectTest : RD.sampling ? LT.runSamplingTest : RD.speeds ? LT.runSpeedTest : RD.check ? LT.runCheckTest : RD.vectors ? LT.runVectorTest : RD.moving ? LT.runMovingTest : LT.runTemporalTest)({ U0, gamma: RD.moverGamma, lights: !!RD.lights, splits: RD.splits, W: RD.image, sppIn: RD.sppIn, sppRef: RD.sppRefTest, net: decodeNet(shipped.net), U: decodeNet(cand.net), Uc2: decodeNet(tr.c2.net), c1Min: RD.c1Min, h2: RD.h2 || "b1", hypFamily: RD.hypFamily ?? null, lumTaus: RD.lumTaus, round: RD.round, harvest: true, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        out.trained = { file: RD.net, candidate: tr.candidate, commit: tr.commit };
        if (b0) out.baseline = { file: RD.baseline, candidate: b0.candidate, commit: b0.commit };
        out.round = RD.round;
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex") };
        out.commit = startCommit;
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${RD.results}`);
    } else if (args.includes("--harvest-upscale-train")) {
        // FSR4, round 65 (section 148): U trained on three seeds over the training split, the candidate chosen on the validation split,
        // and C2's U on shuffled targets -- written with the shipped denoiser's sha-256 and the commit, before any test scene exists
        const LS = await import("../render/learnedUpscaleStudy.mjs"), { encodeNet: enc } = await import("../render/denoiseDevice.mjs");
        // section 155: --round 67 runs round 67's (512-sample targets); round 65's otherwise
        const ri = args.indexOf("--round"), RD = LS.upscaleRound(ri >= 0 ? +args[ri + 1] : null);
        const file = path.join(ENG, RD.net);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${RD.net} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        // section 157: the commit this harvest STARTED at, which is the code it loaded -- not the HEAD when it finished
        const startCommit = git("rev-parse", "--short=8", "HEAD").trim(), cache = upscaleCache(args, git, RD.net);
        const r = LS.runUpscaleTraining({ splits: RD.splits, sppRef: RD.sppRef, net: decodeNet(shipped.net), harvest: true, variant: RD.variant, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        const out = { candidate: r.candidate, runs: r.runs.map((x) => ({ seed: x.seed, valMean: x.valMean, val: x.val, losses: x.losses, net: enc(x.net) })),
                      c2: { seed: r.c2.seed, shuffle: r.c2.shuffle, losses: r.c2.losses, net: enc(r.c2.net) }, config: r.config, ms: r.ms,
                      shipped: { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex") }, commit: startCommit,
                      round: RD.round, ...(cache ? { cache: { hits: cache.hits, misses: cache.misses } } : {}) };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${RD.net}`);
    } else if (args.includes("--harvest-upscale-test")) {
        // FSR4, round 65 (section 148): the 24 test scenes, the candidate U and C2's U read from the committed training file
        const LS = await import("../render/learnedUpscaleStudy.mjs");
        const ri = args.indexOf("--round"), RD = LS.upscaleRound(ri >= 0 ? +args[ri + 1] : null);
        const file = path.join(ENG, RD.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${RD.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const tr = JSON.parse(fs.readFileSync(path.join(ENG, RD.net), "utf8")), cand = tr.runs.find((x) => x.seed === tr.candidate);
        const bytes = fs.readFileSync(path.join(ENG, SHIPPED_NET)), shipped = JSON.parse(bytes.toString("utf8"));
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const startCommit = git("rev-parse", "--short=8", "HEAD").trim(), cache = upscaleCache(args, git, RD.results);
        // section 157: round 68's H2 is U_E against round 67's candidate U, read from its committed training file
        const pr = RD.prior ? JSON.parse(fs.readFileSync(path.join(ENG, RD.prior), "utf8")) : null, Uprior = pr ? decodeNet(pr.runs.find((x) => x.seed === pr.candidate).net) : null;
        const out = LS.runUpscaleTest({ splits: RD.splits, sppRef: RD.sppRefTest ?? RD.sppRef, net: decodeNet(shipped.net), U: decodeNet(cand.net), Uc2: decodeNet(tr.c2.net), Uprior, round: RD.round, harvest: true, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        out.trained = { file: RD.net, candidate: tr.candidate, commit: tr.commit };
        if (pr) out.prior = { file: RD.prior, candidate: pr.candidate, commit: pr.commit };
        out.round = RD.round;
        out.shipped = { file: SHIPPED_NET, sha256: crypto.createHash("sha256").update(bytes).digest("hex") };
        out.commit = startCommit;
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        console.log(`[denoiseStudy] wrote ${RD.results}`);
    } else if (round) {
        const file = path.join(ENG, round.results);
        if (fs.existsSync(file)) { console.log(`[denoiseStudy] ${round.results} exists -- a harvest's results are never overwritten`); process.exit(2); }
        const at = args.indexOf("--cache"), dir = at >= 0 ? args[at + 1] : null;
        if (at >= 0 && !dir) { console.log("[denoiseStudy] --cache needs a directory"); process.exit(2); }
        const git = (...a) => execFileSync("git", a, { cwd: ENG, encoding: "utf8", maxBuffer: 1 << 28 });
        const cache = dir ? openCache(path.resolve(dir), { results: round.results, commit: git("rev-parse", "HEAD").trim(),
                                                         diff: hashArrays([git("diff", "HEAD", "--", "render", "brain", "physics", "tools/denoiseStudy.mjs")]) }) : null;
        if (cache) console.log(`[denoiseStudy] cache ${cache.dir}`);
        const wAt = args.indexOf("--workers"), workers = wAt >= 0 ? Number(args[wAt + 1]) : 0;
        if (wAt >= 0 && !(Number.isInteger(workers) && workers >= 1)) { console.log("[denoiseStudy] --workers needs a whole number of at least 1"); process.exit(2); }
        const out = runStudy({ ...studyOptions(round), workers, harvest: true, cache, log: (m) => console.log("[denoiseStudy] " + m) });
        // disclosed beside the results: how much of this run was read back from an earlier, interrupted one
        if (cache) out.cache = { hits: cache.hits, misses: cache.misses };
        if (workers) out.workers = workers;
        fs.writeFileSync(file, JSON.stringify(out, (k, v) => (v instanceof Float64Array ? Array.from(v) : v), 1) + "\n");
        // section 33: the verdict is in the file, which is committed before it is read -- the log says only that it was written
        console.log(`[denoiseStudy] wrote ${round.results}`);
    } else {
        console.log("usage: node tools/denoiseStudy.mjs --mini | --harvest-temporalup | --harvest-emitter | --harvest-halfres | --harvest-fsr1 | --harvest-mesh | --harvest-mesh-c | --harvest-page | --harvest-framegen | --harvest-framegen-lf | --harvest-framegen-display | --harvest-framegen-large | --harvest-framegen-holes | --harvest-upscale-train | --harvest-upscale-test | --harvest-upscale-temporal-train | --harvest-upscale-temporal-test | --harvest-count-train | --harvest-count-test | --harvest-r47 | --secondary-r11 | --harvest-r11 | --harvest-r10 | --harvest-r9 | --harvest-r8 | --harvest-r7 | --harvest-r6 | --harvest-r5 | --harvest-r4 | --harvest-r3 | --harvest-r2 | --harvest-r1 [--cache <dir>] [--workers <n>]   (a harvest renders the pre-registered dataset; see render/learned-denoiser-preregistration.md)");
        process.exit(2);
    }
}
