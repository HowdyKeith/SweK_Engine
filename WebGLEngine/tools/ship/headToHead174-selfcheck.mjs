// WebGLEngine/tools/ship/headToHead174-selfcheck.mjs -- the gate for Round H174 (brain/HEAD_TO_HEAD.md): the cloth proposer with the released
// weights (R) and Greener's trained weights (T). Checks the shipped T files against H114's record, that an adjudication is the proposer's own,
// the count rule, the four validity checks and the finding.
// Sabotage log (scratch worktree, library broken one way at a time): B1 T is the released file -> 2. B2 convergence 97% -> 96% -> 2b, 4d.
// B3 the count takes the most iterations -> 4, 4b, 4d. B4 the adjudication on NeDO's own gradient -> 0 red at first (row 3 ran HANG, which has no
// contact, so both gradients give the same numbers); row 3 now also compares the arm's id with the route's (NEDO-EXACT-10), and B4 goes red on 3.
// B5 V4 dropped -> 4e. B6 V2 ignores pins -> 4c. B7 V1 ignores loading -> 4c. B8 the verdict compares T with itself -> 4b. B9 window 300 -> 60 -> 2b, 4b, 4d, 4e.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead174.mjs";
import * as P from "../../physics/learned/nedoClothProposer.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), DIR = path.join(ENG, "physics/learned/nedo");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), i0 = reg.indexOf("## Round H174, REGISTERED"), sec = i0 < 0 ? "" : reg.slice(i0, reg.indexOf("\n## ", i0 + 10) > 0 ? reg.indexOf("\n## ", i0 + 10) : undefined);
ok("1 the registration exists and names V1-V4, 97%, the lab's counts 10/10/20 and SAME COUNTS", i0 > 0 && ["V1", "V2", "V3", "V4", "97%", "HANG 10, DRAPE 10, TWIST 20", "SAME COUNTS", "51b0adcc"].every((x) => sec.includes(x)));

const tBin = fs.readFileSync(path.join(DIR, H.FILES.T + ".f32.bin")), tMan = JSON.parse(fs.readFileSync(path.join(DIR, H.FILES.T + ".manifest.json"), "utf8"));
const rBin = fs.readFileSync(path.join(ENG, "brain/rig-results/head-to-head114-weights.f32.bin"));
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
let loads = false; try { loadWeights(tMan, new Uint8Array(tBin)); loads = true; } catch { /* reported below */ }
ok("2 the shipped T file is H114's record, byte for byte, loads against its manifest, and says Apache-2.0", sha(tBin) === H.T_SHA && sha(rBin) === H.T_SHA && tMan.binSha256 === H.T_SHA && tMan.licence === "Apache-2.0" && tMan.trainedStep === 500000 && loads);
ok("2b the R file is the lab's (nedoClothProposer's WEIGHTS_FILES), the iterations are the slider's, 300 steps, the lab's counts", P.WEIGHTS_FILES.bin === H.FILES.R + ".f32.bin" && H.ITERS === P.CLOTH_ITERS && H.STEPS === 300 && H.MIN_CONVERGED === 0.97
   && JSON.stringify(H.LAB_COUNTS) === JSON.stringify({ HANG: 10, DRAPE: 10, TWIST: 20 }));

// 3: an adjudication is the proposer's own on a short window (the route's arm with its exact gradient, unchanged).
const W = loadWeights(JSON.parse(fs.readFileSync(path.join(DIR, H.FILES.R + ".manifest.json"), "utf8")), new Uint8Array(fs.readFileSync(path.join(DIR, H.FILES.R + ".f32.bin"))));
P.setWeights(W);
const mine = H.adjudicate("R", "HANG", 1, W, { steps: 4 }), route = P.adjudicateOn("HANG", P.candidateOf(1), { steps: 4 });
ok("3 H174's adjudication equals the proposer's route on the same candidate (median, largest, convergence)", mine.median === route.median && mine.max === route.max && mine.refConverged === route.refConverged && mine.arm === route.arm && mine.arm === "NEDO-EXACT-10" && mine.iterations === 10 && mine.yardstick === "full" && mine.steps === 4,
   `${mine.median} / ${route.median}`);

// 4: the count rule and grading on synthetic readings.
const row = (set, scene, k, pass, extra = {}) => ({ set, scene, iterations: k, pass, ran: 300, steps: 300, finite: true, pins: true, refConverged: 300, median: 0.001, max: 0.01, ...extra });
const lab = { HANG: 10, DRAPE: 10, TWIST: 20 };
const good = { tSha: H.T_SHA, tLoaded: true, rows: ["R", "T"].flatMap((s) => H.SCENES.flatMap((sc) => H.ITERS.map((k) => row(s, sc, k, k >= lab[sc])))) };
const X = (f) => { const x = structuredClone(good); f(x); return x; }, V = (x) => H.verdictOf(x).verdict, find = (x, s, sc, k) => x.rows.find((r) => r.set === s && r.scene === sc && r.iterations === k);
ok("4 countOf takes the fewest accepted iterations, or null", H.countOf(good.rows, "R", "TWIST") === 20 && H.countOf(X((x) => { find(x, "T", "HANG", 5).pass = true; }).rows, "T", "HANG") === 5
   && H.countOf(X((x) => { x.rows.filter((r) => r.set === "T" && r.scene === "DRAPE").forEach((r) => { r.pass = false; }); }).rows, "T", "DRAPE") === null);
ok("4b equal counts read SAME COUNTS; a differing sheet reads DIFFERENT COUNTS with both, NONE where nothing passes", V(good) === "SAME COUNTS"
   && V(X((x) => { find(x, "T", "TWIST", 20).pass = false; })) === "DIFFERENT COUNTS (TWIST: R 20, T NONE)" && V(X((x) => { find(x, "T", "HANG", 5).pass = true; })) === "DIFFERENT COUNTS (HANG: R 10, T 5)");
ok("4c NOT WEIGHED on T's sha, T not loaded, a missing or short or non-finite or pin-missing adjudication",
   [["V1", (x) => { x.tSha = "0"; }], ["V1", (x) => { x.tLoaded = false; }], ["V2", (x) => { x.rows.pop(); }], ["V2", (x) => { x.rows[4].ran = 299; }], ["V2", (x) => { x.rows[9].finite = false; }], ["V2", (x) => { x.rows[2].pins = false; }]]
     .every(([id, f]) => V(X(f)).startsWith("NOT WEIGHED") && V(X(f)).includes(id)));
ok("4d V3: 291 of 300 converged passes (97%), 290 does not", V(X((x) => { x.rows[5].refConverged = 291; })) === "SAME COUNTS" && V(X((x) => { x.rows[5].refConverged = 290; })) === "NOT WEIGHED (V3)");
ok("4e V4: R must reproduce the lab's counts", V(X((x) => { find(x, "R", "DRAPE", 5).pass = true; })) === "NOT WEIGHED (V4)" && V(X((x) => { find(x, "R", "TWIST", 20).pass = false; })) === "NOT WEIGHED (V4)");

const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead174Cmd.mjs"), "utf8");
ok("5 the command has no exports, loads both sets from physics/learned/nedo with their sha256, and writes head-to-head174.json", !/^export /m.test(cmd) && /physics\/learned\/nedo/.test(cmd) && /createHash\("sha256"\)/.test(cmd) && /head-to-head174\.json/.test(cmd));

const resF = path.join(ENG, "brain/rig-results/head-to-head174.json");
if (!fs.existsSync(resF)) console.log("  ----  6 not run: no result yet");
else { const R = JSON.parse(fs.readFileSync(resF, "utf8"));
    ok("6 the recorded result re-grades to its own checks and verdict", JSON.stringify(H.checks(R).map((c) => c.pass)) === JSON.stringify(R.checks.map((c) => c.pass)) && H.verdictOf(R).verdict === R.verdict.verdict, H.verdictOf(R).verdict); }

console.log(fails ? `[h174] ${fails} FAILED` : "[h174] all checks pass");
process.exit(fails ? 1 : 0);
