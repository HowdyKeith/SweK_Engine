// WebGLEngine/tools/ship/flyLifeUnitMean-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyLifeUnitMean-selfcheck.mjs      (about a minute; IT NEVER RUNS THE ROUND -- before its verdict it measures an audit file of its own making, and it starts no process)
//
// THE GATE OF THE LIFE-UNIT MEAN ROUND (registered in brain/FLY_LIFE_UNIT_MEAN_WIP.md before tools/ship/flyLifeUnitMean.mjs and tools/ship/takeFlyLifeUnitMean.mjs existed): with the life
// as the unit, is the MEAN difference in the claim's direction?
//
//   1  THE ROUND'S NUMBERS      the seed, the resamples, alpha, the twelve sets in order, the audit's file by its hash; the registration says the same
//   2  THE ARITHMETIC           the stream; the t against closed forms and the density's integral; the bootstrap's percentiles; the median, the skew, the lives that carry the mean
//   3  THE RECORDS              an audit file made here with effects planted: what holds and what does not, the mean where the median cannot, both tests needed; the broken sets refused
//   4  THE COMMAND              it is this round's; nothing of the round's measured before the verdict, no process
//   5  THE VERDICT              the results file by its hash; the checks with the audit's own; each set's numbers and word, 3 of 11; the power arithmetic; the note and the backlog say it
// VERDICT SABOTAGES (2026-12-01, after the reading): V1 the note's K3 written as DOES NOT HOLD 1 | V2 the note's power at 1,300 1 (the first draft of the note said 1,300; the arithmetic is
//   1,168, and the note was corrected before the gate was written) | V3 the many-lives round dropped from the backlog 1 | V4 the library's alpha at 0.02 3 | V5 the results hash not the
//   committed one 1 | V6 the verdict measures again 1 | V7 the audit's checks made to fail 2.
// SABOTAGE LOG (2026-12-01) -- byte-safe runner, this gate alone, rows red: K1 the t on n degrees of freedom 1 | K2 the sd over n 1 | K3 the p one-sided 3 | K4 the interval's low end the
//   1000th 1 | K5 the resample never the last life 1 | K6 the word on the t alone 1 | K7 the carry stops a life early 1 | K8 the skew without the power 2 | K9 the stream's constant 1 |
//   K10 the seed moved 1 | K11 alpha at 0.05 2 | K12 the records not compared 1 | K13 the audit's hash not weighed 1 | K14 the command runs over a file that is there 1 | K15 C2 holds on
//   one set 2 | K16 an expectation moved 1 | K17 the density's integral cut at |t| + 2 3 | K18 C2's sets B before A 3. (Before the sabotages a fixture of the carry was found wrong --
//   [1, 2, 3, 10] all above zero takes all four lives -- and a check of "both tests are needed" that only grepped the library's text was replaced by the exported word rule tried on values.)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as M from "./flyLifeUnitMean.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as TT from "./flyTallyTrained.mjs";
import * as CL from "./flyCourseLift.mjs";
import { regIncBeta } from "./flyLivesCarry.mjs";
import { signTest } from "./voxelHome.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;

console.log("flyLifeUnitMean-selfcheck -- the life-unit mean round (the few-hundredths gains on the mean with the life as the unit): the numbers, the arithmetic, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! seed 20261201, 100,000 resamples, alpha 0.01, the results file; the two verdicts", M.SEED === 20261201 && M.B === 100000 && M.ALPHA === 0.01 && M.RESULTS === "brain/flyLifeUnitMeanRound.jsonl" && J(M.VERDICTS) === J(["MEAN HOLDS", "MEAN DOES NOT HOLD"]));
    ok("!! the twelve sets in the registration's order: the eleven readings, C2 on HELD-A then HELD-B", J(M.SETS.map((s) => s.name + (s.set || ""))) === J(["T0", "T8", "H11", "H26", "T26", "Q", "K3", "R26", "C26", "L", "C2A", "C2B"]));
    const af = M.fileOf(fs.readFileSync(path.join(ENG, A.RESULTS)));
    ok("!! the audit's results file is the one committed unread at e2e2c854c (its hash only: nothing of it is measured before the verdict)", M.AUDIT_SHA256 === "681fb5e115c760f810aee1fdec75df09bb9b5aa9de070a1aac17b6bae5ec486c" && af.sha256 === M.AUDIT_SHA256);
    const note = src("brain/FLY_LIFE_UNIT_MEAN_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the data, both tests and their numbers, the word only if both give it, the checks, the expectations",
        /\*\*The audit's section 9 printed every reading's mean over lives and its lives above and below; I have read them\.\*\*/.test(note) && /100,000 resamples of the n lives with replacement \(mulberry32, seed 20261201/.test(note) &&
        /the 500th and the 99,501st of the sorted resampled means/.test(note) && /\*\*only if both tests give it\*\*/.test(note) && /agree to 1e-9 relative/.test(note) &&
        /MEAN HOLDS: T0 99, T26 99, K3 95, C26 70, C2 70, H11 65, T8 45, Q 35, R26 25, H26 15, L 5\. \*\*About 6 of the 11 hold\.\*\*/.test(note));
});

console.log("\n2. THE ARITHMETIC");
section(() => {
    // the canonical mulberry32, written out again here
    const ref = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    const g1 = M.mulberry32(M.SEED), g2 = ref(M.SEED), xs = Array.from({ length: 1000 }, () => [g1(), g2()]);
    ok("!! the stream is mulberry32 at the seed: a thousand draws the canonical form's to the bit, each in [0, 1)", xs.every(([a, b]) => a === b && a >= 0 && a < 1));
    const t1 = M.tTest([1, 3]), t2 = M.tTest([1, 2, 6]), close = (a, b) => Math.abs(a - b) <= 1e-12 * Math.max(Math.abs(b), 1e-300);
    ok("!! the t and its p against closed forms: df 1 p = 1 - (2/pi) atan|t|; df 2 p = 1 - |t| / sqrt(2 + t^2)", close(t1.t, 2) && t1.df === 1 && close(t1.p, 1 - (2 / Math.PI) * Math.atan(2)) &&
        close(t2.mean, 3) && close(t2.sd, Math.sqrt(7)) && close(t2.t, 3 / Math.sqrt(7 / 3)) && close(t2.p, 1 - t2.t / Math.sqrt(2 + t2.t ** 2)), `${t1.p} ${t2.p}`);
    const pts = [0.3, 2.6, 4, 10, 30].map((t) => [regIncBeta(199 / (199 + t * t), 99.5, 0.5), M.tPNumeric(t, 199)]);
    ok("!! at df 199 the incomplete beta and the density's integral agree to 1e-9 relative, from p near 1 to p near 1e-70", pts.every(([a, b]) => Math.abs(a - b) <= 1e-9 * a) && pts[4][0] < 1e-60, J(pts.map(([a, b]) => (a - b) / a)));
    const d = Array.from({ length: 50 }, (_, i) => Math.sin(i) + 0.1), g = M.mulberry32(99), b = M.bootstrap(d, g), h = M.mulberry32(99), ms = [];
    for (let k = 0; k < M.B; k++) { let s = 0; for (let i = 0; i < 50; i++) s += d[Math.floor(h() * 50)]; ms.push(s / 50); }
    ms.sort((x, y) => x - y);
    ok("!! the bootstrap: B resamples drawn in order from the stream, the 500th and the 99,501st of the sorted means", b.lo === ms[499] && b.hi === ms[99500] && g() === h());
    ok("a set of one value has the interval that value", J(M.bootstrap([0.25, 0.25, 0.25], M.mulberry32(1))) === J({ lo: 0.25, hi: 0.25 }));
    const x1 = M.describe([5, -1, -1, -1, 1]), x2 = M.describe([1, 1, 1, -0.5]), x3 = M.describe([-0.2, -0.2, 0.1, -0.1]), x4 = M.describe([1, 2, 3, 10]);
    ok("!! the lives that carry the mean: the fewest, largest first in the mean's direction, whose sum reaches the whole sum", x1.carry === 1 && x2.carry === 3 && x3.carry === 2 && x4.carry === 4, J([x1.carry, x2.carry, x3.carry, x4.carry]));
    const m2 = ((1 - 4) ** 2 + (2 - 4) ** 2 + (3 - 4) ** 2 + 36) / 4, m3 = ((-3) ** 3 + (-2) ** 3 + (-1) ** 3 + 216) / 4;
    ok("the median (odd and even) and the skewness (the population moments)", x1.median === -1 && x4.median === 2.5 && close(x4.skew, m3 / m2 ** 1.5));
});

console.log("\n3. THE RECORDS (an audit file made here, effects planted)");
section(() => {
    const g = M.mulberry32(7), z = () => g() - 0.5, n = 200, NH = A.HELD_C.length;
    const life = Array.from({ length: n }, () => 0.5 + 0.4 * z()), lifeH = Array.from({ length: NH }, () => 0.5 + 0.4 * z());
    const noise = (k) => Array.from({ length: k }, () => 0.1 * z());   // a way's own life noise, the same for every fly
    const W = Object.fromEntries(["plainH", "own0", "own8", "true8", "cls0", "typ0", "x40", "corr", "own", "freshP", "freshT"].map((k) => [k, noise(k === "corr" || k === "own" ? NH : n)]));
    const bump = (l) => (l % 10 === 0 ? 0.5 : 0);   // twenty lives gain 0.5, the others nothing: H11's mean +0.05, its median life none
    const flies = A.ARMS.flatMap((arm) => A.SEEDS.map((s) => { const f = 0.02 * z(), at = (k, l) => life[l] + W[k][l] + f;
        const plainH = life.map((_, l) => at("plainH", l)), own0 = life.map((_, l) => at("own0", l)), own8 = life.map((_, l) => at("own8", l)), true0 = own0.map((v) => v + 0.3), true8 = life.map((_, l) => at("true8", l));
        const cls = plainH.map((v, l) => v + bump(l) + W.cls0[l]), typ = cls.map((v, l) => v + W.typ0[l]), trueTyp = typ.map((v) => v + 0.3), x4 = plainH.map((v, l) => v - 0.1 + W.x40[l] * 0.1);
        return { kind: "fly", arm, s, weightsHash: "x", audit: { plainH, own0, own8, true0, true8, cls, typ, trueTyp, x4 }, held: { corrType: lifeH.map((v, l) => v + W.corr[l] + f), ownType: lifeH.map((v, l) => v + W.own[l] + f) },
            fresh: { ownPlain: life.map((v, l) => v + W.freshP[l] + f), ownType: life.map((v, l) => v + W.freshT[l] + f) } }; }));
    const lifts = ["HOMET", "HOMEP"].flatMap((arm) => A.LIFT_SEEDS.map((s) => ({ kind: "liftdraw", arm, s, weightsHash: "x", type: life.map((v, l) => v + (arm === "HOMET" ? W.typ0[l] : W.cls0[l])) })));
    const tds = TT.SEEDS.map((s) => ({ kind: "tdraw", s, weightsHash: "x", hometHash: "y", A: { cCorr: life.map((v) => v + 0.05), tOwn: life.slice() }, B: { cCorr: life.map((v, l) => v + W.freshT[l]), tOwn: life.map((v, l) => v + W.freshP[l]) } }));
    const lines = [...flies, ...lifts, ...tds], AF = { sha256: M.AUDIT_SHA256, lines };   // the made file, given the committed hash: the audit's checks are given as passed ([])
    ok("the made file's shape: 48 flies, 24 lift draws, 12 tally-trained draws, the pairs the course-lift round names", flies.length === 48 && lifts.length === 24 && tds.length === 12 && CL.PAIRS.length === 2);
    const made = M.measure(lines);
    ok("!! the records: one source, then the twelve sets in order, each its lives as the audit's library gives them, measured", made.length === 13 && J(made[0]) === J({ kind: "source", audit: A.RESULTS, seed: M.SEED, B: M.B }) &&
        made.slice(1).every((r, i) => r.name === M.SETS[i].name && r.set === M.SETS[i].set && J(M.tTest(M.setLives(lines, M.SETS[i]))) === J({ n: r.n, mean: r.mean, sd: r.sd, t: r.t, df: r.df, p: r.p })));
    ok("!! the made records pass the checks", M.checkRecords(made, AF, []).length === 0, M.checkRecords(made, AF, []).slice(0, 2).join("; "));
    const R = M.reading(made, AF, []), by = Object.fromEntries(R.readings.map((r) => [r.name, r]));
    ok("!! THE PLANTED EFFECTS HOLD AND THE NOISE DOES NOT: T0, H11, T26, K3 hold (K3 below, as committed); C2 holds on A, not on B, so it does not", J(R.held) === J(["T0", "H11", "T26", "K3"]) && by.K3.sets[0].word === 1 &&
        by.C2.sets[0].word === 0 && by.C2.sets[1].word === 2 && by.C2.verdict === M.VERDICTS[1], J(R.readings.map((r) => [r.name, r.sets.map((s) => [s.wt, s.wb])])));
    const h = by.H11.sets[0], hs = signTest(A.lifeMeans(lines, A.READINGS[2]), 0);
    ok("!! THE MEAN WHERE THE MEDIAN CANNOT: H11's planted gain on 20 lives holds by both tests while its sign test over lives reads CANNOT, its median life near none and twenty lives carry it",
        h.wt === 0 && h.wb === 0 && hs.p > 0.01 && Math.abs(h.median) < 0.02 && h.carry <= 25 && h.skew > 1, `sign p ${hs.p}, median ${h.median}, carry ${h.carry}, skew ${h.skew}`);
    const w = (p, mean, lo, hi) => M.wordOf({ p, mean, lo, hi }).word;
    ok("!! BOTH TESTS ARE NEEDED: a direction only where the t (p at or under 0.01) and the interval (clear of zero) both give it; either alone, or the two apart, is CANNOT",
        w(0.001, 0.1, 0.01, 0.2) === 0 && w(0.001, -0.1, -0.2, -0.01) === 1 && w(0.01, 0.1, 0.01, 0.2) === 0 && w(0.0100001, 0.1, 0.01, 0.2) === 2 && w(0.001, 0.1, -0.001, 0.2) === 2 && w(0.001, 0.1, 0, 0.2) === 2 &&
        w(0.5, 0.1, 0.01, 0.2) === 2 && w(0.001, -0.1, 0.01, 0.2) === 2 && w(0.001, -0.1, -0.2, 0) === 2);
    const bad = (f) => { const v = JSON.parse(J(made)); f(v); return M.checkRecords(v, AF, []); };
    const cases = [["a set missing", (v) => v.splice(5, 1), /the records are 12, not the 13 registered/], ["the source another seed", (v) => { v[0].seed = 1; }, /the source record is not the registered one/],
        ["a mean a billionth off", (v) => { v[3].mean += 1e-9; }, /H11: not the audit file's lives as this library measures them/], ["an interval end moved", (v) => { v[12].lo += 1e-9; }, /C2 on B: not the audit file's lives/],
        ["the carry one more", (v) => { v[7].carry += 1; }, /K3: not the audit file's lives/], ["the sets out of order", (v) => { const t = v[1]; v[1] = v[2]; v[2] = t; }, /T0: not the audit file's lives/]];
    const f2 = cases.filter(([, f, re]) => !bad(f).some((m) => re.test(m))).map(([nm]) => nm);
    ok(`!! each of ${cases.length} broken record sets is refused by name`, f2.length === 0, f2.join(", "));
    ok("!! an audit file not the one committed, or failing the audit's own checks, is refused before anything is read, and every reading is null", /^the audit's results file is not the one committed/.test(M.checkRecords(made, { ...AF, sha256: "0".repeat(64) }, [])[0]) &&
        /^the audit's file fails the audit's own checks: x/.test(M.checkRecords(made, AF, ["x"])[0]) && M.reading(made, AF, ["x"]).readings === null);
    const LL = M.readingLines(R);
    ok("readingLines prints the checks, a line per reading with its verdict, and the count that hold", /^the checks hold/.test(LL[0]) && LL.filter((l) => /-> MEAN (HOLDS|DOES NOT HOLD)$/.test(l)).length === 11 && /^4 of 11 hold: T0, H11, T26, K3$/.test(LL[LL.length - 1]));
});

console.log("\n4. THE COMMAND");
section(() => {
    const file = path.join(ENG, M.RESULTS), stateOf = () => (fs.existsSync(file) ? `${fs.statSync(file).size}/${fs.statSync(file).mtimeMs}` : "absent"), before = stateOf();
    ok("!! the command's words: run, read -- and others are not words", J(M.parseArgs(["run"])) === J({ cmd: "run" }) && J(M.parseArgs(["read"])) === J({ cmd: "read" }) && [["run", "x"], ["bogus"], []].every((a) => M.parseArgs(a) === null));
    const csrc = src("tools/ship/takeFlyLifeUnitMean.mjs");
    ok("!! the command is this round's: its library, the audit's file held to its hash and the audit's checks before anything is measured, refused if the file is there, no score printed",
        /from "\.\/flyLifeUnitMean\.mjs"/.test(csrc) && /bad: A\.checkRecords\(af\.lines, ALL\)/.test(csrc) && /pre = af\.sha256 !== PM\.AUDIT_SHA256 \? \["it is not the one committed"\] : bad;/.test(csrc) &&
        /if \(fs\.existsSync\(FILE\)\) \{ console\.error\(`\$\{PM\.RESULTS\} is already there; this round runs once`\)/.test(csrc) && /PM\.measure\(af\.lines\)/.test(csrc) && /no score is printed/.test(csrc));
    const me = src("tools/ship/flyLifeUnitMean-selfcheck.mjs"), cut = me.indexOf("console.log(\"\\n5. THE VERDICT"), pre = me.slice(0, cut), post = me.slice(cut);
    ok("!! THIS GATE MEASURES NOTHING OF THE ROUND'S BEFORE ITS VERDICT AND LEAVES ITS FILE AS IT WAS: in sections 1 to 4 the library is given its made file only, the audit's committed lines never; the verdict reads the committed records and measures nothing; no process",
        cut > 0 && [...pre.matchAll(/M\.(measure|setLives|reading|checkRecords)\(([a-z]+)/g)].every((m) => ["lines", "made", "one", "v"].includes(m[2])) && !/af\.lines/.test(pre.replace(/csrc\)[^\n]*/g, "")) &&
        !/M\.(measure|setLives|bootstrap|tTest)\(/.test(post) && !/import[^;]*child_process/.test(me) && stateOf() === before);
});

console.log("\n5. THE VERDICT (the results file committed unread at 7dab144bc, then read once; the round's records read here, nothing measured again but by the checks)");
section(() => {
    const HS = "8606b38a6b33a31c184ff86771d90b62aaeccd612b4a2bbf69730d5bd3bc3875", L = M.fileOf(fs.readFileSync(path.join(ENG, M.RESULTS))), af = M.fileOf(fs.readFileSync(path.join(ENG, A.RESULTS)));
    const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), R = M.reading(L.lines, af, A.checkRecords(af.lines, ALL)), e = (x) => x.toExponential(3), f = (x) => (x >= 0 ? "+" : "") + x.toFixed(4);
    ok("!! THE RESULTS FILE IS THE ONE COMMITTED UNREAD (sha256 8606b38a...), 13 records; the checks hold with the audit's own: every record the audit file's lives as measured, to the bit", L.sha256 === HS && L.lines.length === 13 && R.checks.length === 0, R.checks.slice(0, 2).join("; "));
    const got = R.readings.flatMap((r) => r.sets.map((s) => `${r.name}${s.set || ""} ${f(s.mean)} ${s.sd.toFixed(4)} ${s.t.toFixed(2)} ${e(s.p)} [${f(s.lo)}, ${f(s.hi)}] ${f(s.median)} ${s.wt}${s.wb}`));
    const want = ["T0 +0.3612 0.2727 18.73 8.511e-46 [+0.3131, +0.4115] +0.3050 00", "T8 +0.0235 0.1703 1.95 5.273e-2 [-0.0081, +0.0541] +0.0145 22", "H11 +0.0239 0.2340 1.45 1.497e-1 [-0.0184, +0.0668] +0.0066 22",
        "H26 +0.0076 0.1397 0.77 4.432e-1 [-0.0175, +0.0334] +0.0050 22", "T26 +0.3789 0.2717 19.72 1.068e-48 [+0.3307, +0.4291] +0.3185 00", "Q +0.0177 0.2204 1.14 2.569e-1 [-0.0215, +0.0585] +0.0081 22",
        "K3 -0.1096 0.2979 -5.20 4.828e-7 [-0.1634, -0.0558] -0.0724 11", "R26 +0.0111 0.0781 2.01 4.567e-2 [-0.0032, +0.0252] +0.0065 22", "C26 +0.0292 0.2563 1.61 1.085e-1 [-0.0178, +0.0750] +0.0270 22",
        "L -0.0062 0.0921 -0.96 3.388e-1 [-0.0242, +0.0095] +0.0007 22", "C2A +0.0526 0.2759 2.69 7.666e-3 [+0.0031, +0.1031] +0.0431 00", "C2B +0.0467 0.2682 2.46 1.465e-2 [-0.0017, +0.0953] +0.0478 22"];
    ok("!! 3 OF 11 HOLD, T0, T26 AND K3, THE SAME THREE THE SIGN TEST LET THROUGH; the t and the interval agree on every set; C2 holds on A and not on B: the table the note prints",
        J(got) === J(want) && J(R.held) === J(["T0", "T26", "K3"]), got.filter((g, i) => g !== want[i]).join(" || "));
    const sds = R.readings.flatMap((r) => r.sets.map((s) => s.sd)), z995 = 2.5758293035489004, z80 = 0.8416212335729143, need = ((z995 + z80) * 0.25 / 0.025) ** 2;
    ok("!! described: one life's difference has sd 0.08 to 0.30; a mean on 200 lives is known to about 0.018; a gain of 0.025 at sd 0.25 needs about 1,200 lives at alpha 0.01 four times in five",
        Math.min(...sds) > 0.078 && Math.max(...sds) < 0.298 && Math.abs(0.25 / Math.sqrt(200) - 0.0177) < 1e-4 && Math.round(need) === 1168);
    const note = src("brain/FLY_LIFE_UNIT_MEAN_WIP.md").replace(/\s+/g, " "), back = src("brain/BACKLOG_2026-11-12_BRAIN_PROJECTS.md");
    ok("!! the note's section 7 says it: the file and its hash, the checks, the table, 3 of 11, the expectations, the spread, what it does not say; the mean row DONE and the many-lives round OPEN",
        /## 7\. The result \(the whole results file committed unread at 7dab144bc, then read once\)/.test(note) && /sha256 8606b38a6b33a31c/.test(note) &&
        ["| T0 | BETTER | +0.3612 | 0.2727 | 18.73 | 8.511e-46 | [+0.3131, +0.4115] | +0.3050 | **MEAN HOLDS** |", "| K3 | WORSE | -0.1096 | 0.2979 | -5.20 | 4.828e-7 | [-0.1634, -0.0558] | -0.0724 | **MEAN HOLDS** |",
         "| C26 | BETTER | +0.0292 | 0.2563 | 1.61 | 0.109 | [-0.0178, +0.0750] | +0.0270 | DOES NOT HOLD |", "| C2 on B | BETTER | +0.0467 | 0.2682 | 2.46 | 1.465e-2 | [-0.0017, +0.0953] | +0.0478 | CANNOT on B: **DOES NOT HOLD** |"].every((r) => note.includes(r)) &&
        /\*\*3 OF THE 11 HOLD: T0, T26 AND K3 -- THE SAME THREE THE SIGN TEST LET THROUGH\.\*\*/.test(note) && /\*\*The expectations, about 6 of 11, did not come\*\*/.test(note) &&
        /\*\*one life's difference has a standard deviation of about 0\.25\*\*/.test(note) && /would need about 1,200 fresh lives/.test(note) &&
        /\| `fly-life-unit-mean` \|[^\n]*DONE 2026-12-01 \(section 7\): 3 OF 11 HOLD/.test(back) && /\| `fly-gain-many-lives` \|[^\n]*OPEN 2026-12-01/.test(back));
});

console.log(`\nflyLifeUnitMean-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
