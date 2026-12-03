// WebGLEngine/tools/ship/flyGainManyLives-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyGainManyLives-selfcheck.mjs      (about a minute; IT NEVER RUNS THE ROUND -- it flies two lives of its own and the audit's tie lives, and it starts no process)
//
// THE GATE OF THE MANY-LIVES ROUND (registered in brain/FLY_GAIN_MANY_LIVES_WIP.md before tools/ship/flyGainManyLives.mjs and tools/ship/takeFlyGainManyLives.mjs existed): is the
// corrected tally's gain there on enough lives to tell it?
//
//   1  THE ROUND'S NUMBERS      the two sets of 1,200 (none of any earlier fly round's), the seed, the stream's order, the words; the registration says the same
//   2  THE FLYING               a fly's and a draw's two ways a life at a time are the rounds' own scorers; the tie lives are the audit's committed homes to the bit
//   3  THE RECORDS              made here, effects planted: what holds and what does not; the broken sets refused
//   4  THE COMMAND              it is this round's; before the verdict no flight of the round's lives, no process
//   5  THE VERDICT              the committed records as read in section 9 of the note; two lives of a fly on set 1 and one of a draw on set 2 flown again to the bit
// SABOTAGE LOG (2026-12-01) -- byte-safe runner, this gate alone, rows red: G1 set 2 on set 1's lives 2 | G2 set 1 on the lives-carry round's lives 2 | G3 the corrected tally at tau 100
//   (in the audit's library, which the flights are) 2 | G4 a fly's tie on set 2 too 2 | G5 a draw's tie on the set's own lives 1 | G6 the difference own less corrected 4 | G7 holds on one
//   set 2 | G8 the stream at the mean round's seed 1 | G9 the stream's order C2 first 1 | G10 a fly's tie corrected not compared 1 | G11 a home above 1 let through 1 | G12 the second
//   flight's own not compared 1 | G13 the committed files' checks skipped 1 | G14 the command's second flight on set 2 1 | G15 the command's draws on set 1 only 1 | G16 an expectation
//   moved 1 | G17 HOMET's hash unchecked 1.
// VERDICT SABOTAGES (2026-12-01) -- the same runner, rows red: V1 the sign test one-sided 2 | V2 the sign test's tail from k + 1 2 | V3 the results file a bit off 1 | V4 the note's word moved 1 |
//   V5 a draw's two ways swapped 2 | V6 a flight of the round's lives before the verdict 2 | V7 the re-flight widened to 3 lives 2 | V8 holds on one set 3.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as E from "./flyGainManyLives.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as S from "./flySceneTypes.mjs";
import * as G from "./flyTallyCorrect.mjs";
import * as T from "./flyTrainedHome.mjs";
import * as TT from "./flyTallyTrained.mjs";
import * as TW from "./flyTallyWide.mjs";
import * as LS from "./flyLifeSets.mjs";
import * as LC from "./flyLivesCarry.mjs";
import * as CT from "./flyCorrectionTracks.mjs";
import * as FS from "./flyTallyShare.mjs";
import * as H from "./flyHome.mjs";
import * as HO from "./flyHomeOffset.mjs";
import * as CO from "./flyCompass.mjs";
import * as MU from "./flyMushroom.mjs";
import * as MM from "./flyMushroomMany.mjs";
import * as MO from "./flyMushroomOdours.mjs";
import * as RA from "./flyRam.mjs";
import { CorrectingTally } from "../../brain/rl/correctingTally.mjs";
import { unpackWeights } from "./paintingFly.mjs";
import { signTest as voxelSign } from "./voxelHome.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const TWO = [881211, 881212];
const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = A.flightF(ALL), AF = E.fileOf(fs.readFileSync(path.join(ENG, A.RESULTS)));

console.log("flyGainManyLives-selfcheck -- the many-lives round (the corrected tally's gain on two fresh sets of 1,200 lives): the numbers, the flying, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! two sets of 1,200 lives: 200000001 + 7919 k and 210000001 + 7919 k", E.SET_1.length === 1200 && E.SET_2.length === 1200 && E.SET_1.every((x, k) => x === 200000001 + 7919 * k) && E.SET_2.every((x, k) => x === 210000001 + 7919 * k));
    const earlier = [A.AUDIT, A.HELD_C, A.FRESH, G.DEV, TT.HELD_A, TT.HELD_B, TW.DEV, TW.HELD_A, TW.HELD_B, LS.LIVES, LC.LIVES, CT.LIVES, FS.FRESH, H.AUDIT, HO.AUDIT, CO.AUDIT, MU.AUDIT, MM.AUDIT, MO.AUDIT, RA.AUDIT, RA.SCOPING, TWO];
    const all = new Set(earlier.flat()), clash = [...E.SET_1, ...E.SET_2].filter((x) => all.has(x));
    ok("!! NONE OF ANY EARLIER FLY ROUND'S LIVES, nor of each other's, nor the gate's own", clash.length === 0 && new Set([...E.SET_1, ...E.SET_2]).size === 2400 && earlier.length === 22, clash.slice(0, 3).join(", "));
    ok("!! the bootstrap's seed 20261202, its one stream in the registration's order, the three words; 48 flies and 12 draws; the tie 3 lives, the second flight 50",
        E.SEED === 20261202 && J(E.ORDER) === J([["C26", 1], ["C26", 2], ["C2", 1], ["C2", 2]]) && J(E.WORDS) === J(["HOLDS ON MANY LIVES", "WORSE ON MANY LIVES", "CANNOT BE TOLD ON MANY LIVES"]) &&
        E.ARMS.length * E.SEEDS.length === 48 && J(E.DRAWS) === J(TT.SEEDS) && E.DRAWS.length === 12 && E.TIE === 3 && E.RECHECK === 50 && E.AUDIT_SHA256 === AF.sha256);
    const note = src("brain/FLY_GAIN_MANY_LIVES_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the scope Keith chose, the sets, the ties, the rule, both sets needed, the expectations",
        /Keith chose \*\*the tally pair on two sets\*\*/.test(note) && /\*\*SET_1\*\*: 1,200 lives, 200000001 \+ 7919 k; \*\*SET_2\*\*: 1,200 lives, 210000001 \+ 7919 k/.test(note) && /mulberry32 seed 20261202, one stream: C26 on SET_1, C26 on SET_2, C2 on SET_1, C2 on SET_2/.test(note) &&
        /\*\*A reading HOLDS ON MANY LIVES if it is BETTER on both sets\*\*/.test(note) && /C26 HOLDS ON MANY LIVES 50/.test(note) && /C2 HOLDS 75\. Each set's per-life sd within 0\.20 to 0\.32: 80\./.test(note));
});

console.log("\n2. THE FLYING (on the gate's own lives, and the audit's tie lives)");
section(() => {
    const c = N.committedOf("H16BYC", 6, F), fly = () => T.flyOf("HOMEP", 6, c.weights), r = E.flySet("H16BYC", 6, 1, F, TWO);
    ok("!! A FLY'S TWO WAYS A LIFE AT A TIME ARE THE ROUNDS' OWN SCORERS: the corrected tally (g 2, tau 175) and the fly's own, 26-type scene", r.weightsHash === c.weightsHash && r.set === 1 &&
        TWO.every((x, i) => r.corr[i] === G.homeOf(() => new CorrectingTally(fly(), 2, 175), [x], "type") && r.own[i] === S.homeIn(fly(), [x], "type")));
    const a = AF.lines.find((x) => x.kind === "fly" && x.arm === "H16BYC" && x.s === 6);
    ok("!! on set 1 the tie: the first 3 of fly-tally-correct's HELD flown again are the audit's committed homes to the bit; on set 2 no tie", J(r.tie) === J({ corr: a.held.corrType.slice(0, 3), own: a.held.ownType.slice(0, 3) }) && !("tie" in E.flySet("H16BYC", 6, 2, F, [TWO[0]])));
    const td = F.tallyTrained.lines.find((x) => x.kind === "draw" && x.s === 9), ht = F.scene.lines.find((x) => x.kind === "draw" && x.s === 9), d = E.drawSet(9, 1, F, TWO), ad = AF.lines.find((x) => x.kind === "tdraw" && x.s === 9);
    ok("!! A DRAW'S TWO WAYS: HOMEC corrected and HOMET with its own tally, its committed weights; the tie the first 3 of HELD-A, the audit's homes to the bit", d.weightsHash === td.weightsHash && d.hometHash === ht.weightsHash &&
        TWO.every((x, i) => d.corr[i] === G.homeOf(() => new CorrectingTally(T.flyOf("HOMEP", 9, unpackWeights(td.weights)), 2, 175), [x], "type") && d.own[i] === S.homeIn(T.flyOf("HOMEP", 9, unpackWeights(ht.weights)), [x], "type")) &&
        J(d.tie) === J({ corr: ad.A.cCorr.slice(0, 3), own: ad.A.tOwn.slice(0, 3) }) && !("tie" in E.drawSet(9, 2, F, [TWO[1]])));
    ok("by default a set's flights are on that set's lives, and the tie on the audit's", E.flySet.toString().includes("lives = SETS[k], tie = k === 1 ? A.HELD_C.slice(0, TIE) : null") && E.drawSet.toString().includes("lives = SETS[k], tie = k === 1 ? TT.HELD_A.slice(0, TIE) : null"));
});

console.log("\n3. THE RECORDS (made here, effects planted)");
section(() => {
    const g = M.mulberry32(5), z = () => g() - 0.5, clip = (x) => Math.min(1, Math.max(0, x)), n = 1200;
    // a life's shared part, the same for every unit, so the life is the unit; C26 gains +0.05 on set 1 and nothing on set 2; C2 gains +0.06 on both
    const lifePart = { 1: Array.from({ length: n }, () => 0.5 * z()), 2: Array.from({ length: n }, () => 0.5 * z()) }, base = Array.from({ length: n }, () => 0.5 + 0.3 * z());
    const gain = { C26: { 1: 0.05, 2: 0 }, C2: { 1: 0.06, 2: 0.06 } };
    const two = (name, k) => { const own = base.map((v) => clip(v + 0.02 * z())); return { own, corr: own.map((v, l) => clip(v + gain[name][k] + lifePart[k][l] * 0.5 + 0.02 * z())) }; };
    const flies = [1, 2].flatMap((k) => E.ARMS.flatMap((arm) => E.SEEDS.map((s) => { const a = AF.lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s);
        return { kind: "fly", arm, s, set: k, weightsHash: N.committedOf(arm, s, F).weightsHash, ...two("C26", k), ...(k === 1 ? { tie: { corr: a.held.corrType.slice(0, 3), own: a.held.ownType.slice(0, 3) } } : {}) }; })));
    const draws = [1, 2].flatMap((k) => E.DRAWS.map((s) => { const a = AF.lines.find((x) => x.kind === "tdraw" && x.s === s);
        return { kind: "tdraw", s, set: k, weightsHash: F.tallyTrained.lines.find((x) => x.kind === "draw" && x.s === s).weightsHash, hometHash: F.scene.lines.find((x) => x.kind === "draw" && x.s === s).weightsHash, ...two("C2", k),
            ...(k === 1 ? { tie: { corr: a.A.cCorr.slice(0, 3), own: a.A.tOwn.slice(0, 3) } } : {}) }; }));
    const first = flies.find((r) => r.arm === "HOMEP" && r.s === E.SEEDS[0] && r.set === 1), made = [...flies, ...draws, { kind: "recheck", arm: "HOMEP", s: E.SEEDS[0], set: 1, weightsHash: first.weightsHash, corr: first.corr.slice(0, 50), own: first.own.slice(0, 50) }];
    ok("!! the made records pass the checks: 48 flies and 12 draws on both sets once each, committed weights, every home in [0, 1], the ties the audit's, the second flight the same", E.checkRecords(made, ALL, AF).length === 0, E.checkRecords(made, ALL, AF).slice(0, 3).join("; "));
    ok("!! a life's difference is its mean over the reading's units, corrected less own", (() => { const m = E.lifeMeans(made, "C26", 2), m2 = E.lifeMeans(made, "C2", 1), u = flies.filter((r) => r.set === 2), v = draws.filter((r) => r.set === 1);
        return m.length === 1200 && Math.abs(m[17] - mean(u.map((r) => r.corr[17] - r.own[17]))) < 1e-15 && Math.abs(m2[900] - mean(v.map((r) => r.corr[900] - r.own[900]))) < 1e-15; })());
    const R = E.reading(made, ALL, AF), by = Object.fromEntries(R.readings.map((r) => [r.name, r]));
    ok("!! THE PLANTED GAINS: C26 BETTER on set 1 and CANNOT on set 2, so it CANNOT BE TOLD; C2 BETTER on both, so it HOLDS ON MANY LIVES", by.C26.sets[0].word === 0 && by.C26.sets[1].word === 2 && by.C26.word === 2 && by.C2.sets.every((s) => s.word === 0) && by.C2.word === 0,
        J(R.readings.map((r) => [r.name, r.sets.map((s) => [s.wt, s.wb, s.mean.toFixed(3)])])));
    const swap = (keepTie) => made.map((r) => (r.kind !== "tdraw" ? r : { ...r, corr: r.own, own: r.corr, ...(r.tie && !keepTie ? { tie: { corr: r.tie.own, own: r.tie.corr } } : {}) }));
    const Rs = E.reading(swap(false), ALL, AF), Rw = E.reading(swap(true), ALL, AF);
    ok("!! C2 with its two ways swapped on both sets is WORSE on both, so WORSE ON MANY LIVES; swapped on the tie lives too, the tie is refused", Rs.readings === null && Rs.checks.some((m) => /tally-trained draw \d+ on set 1: its tie lives are not/.test(m)) &&
        Rw.readings && Rw.readings[1].word === 1 && Rw.readings[1].sets.every((x) => x.word === 1));
    ok("!! the reading uses the mean round's rule: each set's t, interval and word are that round's on these lives, the stream at seed 20261202 in the registration's order", (() => {
        const rng = M.mulberry32(E.SEED); return E.ORDER.every(([nm, k], i) => { const d = E.lifeMeans(made, nm, k), t = M.tTest(d), b = M.bootstrap(d, rng), s = R.readings.find((r) => r.name === nm).sets[k - 1];
            return s.set === k && s.t === t.t && s.p === t.p && s.lo === b.lo && s.hi === b.hi && s.word === M.wordOf({ ...t, ...b }).word; }); })());
    const exactSign = (n, k) => { let c = 1n, t = 0n; for (let i = 0; i <= n; i++) { if (i >= k) t += c; c = c * BigInt(n - i) / BigInt(i + 1); } const sh = Math.max(0, n - (2n * t).toString(2).length + 64), h = Math.floor(sh / 2); return Math.min(1, Number(((2n * t) << BigInt(sh)) >> BigInt(n)) * 2 ** -h * 2 ** -(sh - h)); };
    ok("!! THE SIGN TEST'S p ON 1,200 LIVES IS FINITE AND THE EXACT ONE (a BigInt sum), and on 200 it is voxelHome's; voxelHome's own is NaN on 1,200; the reading uses this one", E.ORDER.every(([nm, k]) => {
        const d = E.lifeMeans(made, nm, k), g = E.signTest(d, 0), w = exactSign(d.length, Math.max(g.above, g.below)), d2 = d.slice(0, 200), v = voxelSign(d2, 0), g2 = E.signTest(d2, 0), s = R.readings.find((r) => r.name === nm).sets[k - 1];
        return Number.isFinite(g.p) && Math.abs(g.p - w) <= 1e-9 * w && Math.abs(g2.p - v.p) <= 1e-9 * v.p && g2.above === v.above && g2.ties === v.ties && J(s.sign) === J(g); }) && Number.isNaN(voxelSign(E.lifeMeans(made, "C2", 1), 0).p) &&
        [[[0.1, -0.2, 0, 0.3], 0], [[1, 1, 1], 0], [[-1, -2], 0]].every(([d, r]) => J(E.signTest(d, r)) === J({ ...voxelSign(d, r), p: E.signTest(d, r).p }) && Math.abs(E.signTest(d, r).p - voxelSign(d, r).p) < 1e-12));
    ok("the audit's 200-life mean beside each", Math.abs(by.C26.auditMean - mean(A.lifeMeans(AF.lines, A.READINGS[8]))) < 1e-15 && Math.abs(by.C2.auditMean - mean(A.lifeMeans(AF.lines, A.READINGS[10], "A"))) < 1e-15);
    const bad = (f) => { const v = JSON.parse(J(made)); f(v); return E.checkRecords(v, ALL, AF); }, at = (v, a, s, k) => v.find((r) => r.kind === "fly" && r.arm === a && r.s === s && r.set === k);
    const cases = [["a fly missing on set 2", (v) => v.splice(v.indexOf(at(v, "HOME16", 4, 2)), 1), /HOME16 draw 4 on set 2 is there 0 times/], ["a fly twice", (v) => v.push(at(v, "COURSE64", 2, 1)), /COURSE64 draw 2 on set 1 is there 2 times/],
        ["another fly's weights", (v) => { at(v, "H16BYC", 7, 2).weightsHash = at(v, "HOMEP", 7, 2).weightsHash; }, /H16BYC draw 7 on set 2 is not its arm's committed weights/],
        ["a home above 1", (v) => { at(v, "HOMEP", 9, 1).corr[3] = 1.01; }, /HOMEP draw 9 on set 1 does not hold a home in \[0, 1\]/], ["1,199 lives", (v) => { at(v, "HOMEP", 5, 2).own.pop(); }, /HOMEP draw 5 on set 2 does not hold a home/],
        ["a fly's tie a billionth off", (v) => { at(v, "COURSE64", 11, 1).tie.corr[2] += 1e-9; }, /COURSE64 draw 11 on set 1: its tie lives are not the audit's committed homes to the bit/],
        ["a fly on set 1 without its tie", (v) => { delete at(v, "HOME16", 1, 1).tie; }, /HOME16 draw 1 on set 1: its tie lives are not/], ["a tie on set 2", (v) => { at(v, "HOME16", 1, 2).tie = { corr: [], own: [] }; }, /HOME16 draw 1 on set 2 carries a tie/],
        ["a draw against another HOMET", (v) => { v.find((r) => r.kind === "tdraw" && r.s === 3 && r.set === 2).hometHash = v.find((r) => r.kind === "tdraw" && r.s === 4).hometHash; }, /tally-trained draw 3 on set 2 is not its committed HOMEC and HOMET/],
        ["a draw's tie off", (v) => { v.find((r) => r.kind === "tdraw" && r.s === 8 && r.set === 1).tie.own[0] += 1e-9; }, /tally-trained draw 8 on set 1: its tie lives are not/],
        ["a draw missing", (v) => v.splice(v.findIndex((r) => r.kind === "tdraw" && r.s === 12 && r.set === 1), 1), /tally-trained draw 12 on set 1 is there 0 times/],
        ["no second flight", (v) => v.splice(v.findIndex((r) => r.kind === "recheck"), 1), /flown a second time/], ["a second flight that differs", (v) => { v.find((r) => r.kind === "recheck").own[49] += 1e-9; }, /flown a second time/]];
    const f2 = cases.filter(([, f, re]) => !bad(f).some((m) => re.test(m))).map(([nm]) => nm);
    ok(`!! each of ${cases.length} broken record sets is refused by name`, f2.length === 0, f2.join(", "));
    ok("!! an audit file not the one committed is refused before anything is read, and every reading is null", /^the audit's results file is not the one committed/.test(E.checkRecords(made, ALL, { ...AF, sha256: "0".repeat(64) })[0]) && E.reading(made, ALL, { ...AF, sha256: "0".repeat(64) }).readings === null);
    const deep = N.FILES.trained, A3 = { ...ALL, [deep]: { sha256: "0".repeat(64), lines: ALL[deep].lines } };
    ok("!! a committed file the flights rest on, not the one committed, is refused by the rounds' own checks", /^a committed file the flights rest on does not pass/.test(E.checkRecords(made, A3, AF)[0] || ""));
    const LL = E.readingLines(R);
    ok("readingLines prints the checks, each set's numbers, and each reading's word", /^the checks hold/.test(LL[0]) && LL.filter((l) => /^ {2}set [12]: /.test(l)).length === 4 && LL.includes("  -> CANNOT BE TOLD ON MANY LIVES") && LL.includes("  -> HOLDS ON MANY LIVES"));
});

console.log("\n4. THE COMMAND");
section(() => {
    const file = path.join(ENG, E.RESULTS), stateOf = () => (fs.existsSync(file) ? `${fs.statSync(file).size}/${fs.statSync(file).mtimeMs}` : "absent"), before = stateOf();
    ok("!! the command's words: run (with --jobs N), read, job ARM S K, tjob S K, recheck -- and others are not words", J(E.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(E.parseArgs(["run", "--jobs", "2"])) === J({ cmd: "run", jobs: 2 }) &&
        J(E.parseArgs(["job", "HOME16", "3", "2"])) === J({ cmd: "job", arm: "HOME16", s: 3, k: 2 }) && J(E.parseArgs(["tjob", "12", "1"])) === J({ cmd: "tjob", s: 12, k: 1 }) && J(E.parseArgs(["recheck"])) === J({ cmd: "recheck" }) &&
        [["job", "HOME16", "3", "3"], ["job", "HOME16", "3"], ["tjob", "13", "1"], ["bogus"], [], ["read", "x"]].every((a) => E.parseArgs(a) === null));
    const csrc = src("tools/ship/takeFlyGainManyLives.mjs");
    ok("!! the command is this round's: its library and file, every fly and draw on both sets, HOMEP draw 1 a second time on set 1's first 50, no score printed",
        /from "\.\/flyGainManyLives\.mjs"/.test(csrc) && /PG\.flySet\(args\.arm, args\.s, args\.k, A\.flightF\(allFiles\(\)\)\)/.test(csrc) && /PG\.drawSet\(args\.s, args\.k, A\.flightF\(allFiles\(\)\)\)/.test(csrc) &&
        /\{ \.\.\.PG\.flySet\("HOMEP", PG\.SEEDS\[0\], 1, A\.flightF\(allFiles\(\)\), PG\.SET_1\.slice\(0, PG\.RECHECK\), null\), kind: "recheck" \}/.test(csrc) &&
        /for \(const k of \[1, 2\]\) for \(const arm of PG\.ARMS\) for \(const s of PG\.SEEDS\)/.test(csrc) && /for \(const k of \[1, 2\]\) for \(const s of PG\.DRAWS\)/.test(csrc) && /no score is printed/.test(csrc));
    const me = src("tools/ship/flyGainManyLives-selfcheck.mjs"), MARK = "// ==" + "= THE VERDICT", parts = me.split(MARK), callsOf = (t) => [...t.matchAll(/E\.(flySet|drawSet)\(/g)].map((m) => {
        let i = m.index + m[0].length, d = 1; for (; i < t.length && d > 0; i++) d += t[i] === "(" ? 1 : t[i] === ")" ? -1 : 0; return m[1] + "(" + t.slice(m.index + m[0].length, i - 1) + ")"; });
    const pre = callsOf(parts[0]), post = callsOf(parts[1] || "");
    ok("!! BEFORE THE VERDICT THIS GATE FLIES NONE OF THE ROUND'S LIVES, and leaves its file as it was: every flight names its own lives, no process", parts.length === 2 && pre.length === 4 && pre.every((c) => /TWO/.test(c)) && !/import[^;]*child_process/.test(me) && stateOf() === before, J(pre));
    ok("!! after the verdict marker, exactly the re-flight: two lives of HOMEP draw 1 on set 1 and one life of the first draw on set 2", J(post) === J(['flySet("HOMEP", E.SEEDS[0], 1, F, E.SET_1.slice(0, 2), null)', "drawSet(E.DRAWS[0], 2, F, E.SET_2.slice(0, 1))"]), J(post));
});

// === THE VERDICT (brain/FLY_GAIN_MANY_LIVES_WIP.md section 9): the only flights of the round's own lives this gate makes are below this line
console.log("\n5. THE VERDICT (the committed records, as read in the note's section 9)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, E.RESULTS)), RF = E.fileOf(bytes);
    ok("!! the round's file is the one committed unread and read once: 121 records", RF.sha256 === "6d8a17a645849994bfa40d348dbb16c8a2a34228665851d928c2d255484170ac" && RF.lines.length === 121, RF.sha256.slice(0, 16));
    const R = E.reading(RF.lines, ALL, AF), LL = E.readingLines(R);
    ok("!! the checks hold on it", R.checks.length === 0, R.checks.slice(0, 2).join("; "));
    const want = ["", "C26 (the audit's 200-life mean +0.0292)",
        "  set 1: mean +0.0169, sd 0.2374, t 2.46, p 1.393e-2 CANNOT | 99% [-0.0008, +0.0345] CANNOT; median +0.0127, sign 637/556/7 p 3.505e-2: CANNOT",
        "  set 2: mean +0.0354, sd 0.2488, t 4.92, p 9.649e-7 BETTER | 99% [+0.0169, +0.0537] BETTER; median +0.0328, sign 684/506/10 p 1.377e-6: BETTER",
        "  -> CANNOT BE TOLD ON MANY LIVES", "", "C2 (the audit's 200-life mean +0.0526)",
        "  set 1: mean +0.0139, sd 0.2613, t 1.84, p 6.620e-2 CANNOT | 99% [-0.0057, +0.0334] CANNOT; median +0.0129, sign 631/560/9 p 7.821e-2: CANNOT",
        "  set 2: mean +0.0425, sd 0.2765, t 5.33, p 1.197e-7 BETTER | 99% [+0.0218, +0.0631] BETTER; median +0.0404, sign 693/500/7 p 8.757e-8: BETTER",
        "  -> CANNOT BE TOLD ON MANY LIVES"];
    ok("!! THE READING IS THE NOTE'S: C26 and C2 each BETTER on set 2 and not told on set 1, so each CANNOT BE TOLD ON MANY LIVES", J(LL.slice(1)) === J(want) && R.readings.every((r) => r.word === 2 && r.sets[0].word === 2 && r.sets[1].word === 0), J(LL.slice(1).filter((l, i) => l !== want[i])));
    const note = src("brain/FLY_GAIN_MANY_LIVES_WIP.md").replace(/\s+/g, " ");
    ok("the note's section 9 says it: the hash, both words, the sign test's correction", /## 9\. The result/.test(note) && note.includes("sha256 6d8a17a645849994bfa40d348dbb16c8a2a34228665851d928c2d255484170ac") &&
        /\*\*C26: CANNOT BE TOLD ON MANY LIVES\. C2: CANNOT BE TOLD ON MANY LIVES\.\*\*/.test(note) && /A correction to the reading, made before this section, that moves no word/.test(note));
    const rec = RF.lines.find((r) => r.kind === "fly" && r.arm === "HOMEP" && r.s === E.SEEDS[0] && r.set === 1), f = E.flySet("HOMEP", E.SEEDS[0], 1, F, E.SET_1.slice(0, 2), null);
    const drec = RF.lines.find((r) => r.kind === "tdraw" && r.s === E.DRAWS[0] && r.set === 2), g = E.drawSet(E.DRAWS[0], 2, F, E.SET_2.slice(0, 1));
    ok("!! FLOWN AGAIN TO THE BIT: HOMEP draw 1's first two lives of set 1 and the first draw's first life of set 2 are the committed homes", J(f.corr) === J(rec.corr.slice(0, 2)) && J(f.own) === J(rec.own.slice(0, 2)) && f.weightsHash === rec.weightsHash &&
        J(g.corr) === J(drec.corr.slice(0, 1)) && J(g.own) === J(drec.own.slice(0, 1)) && g.hometHash === drec.hometHash, J([f.corr, rec.corr.slice(0, 2), g.corr, drec.corr.slice(0, 1)]));
});

console.log(`\nflyGainManyLives-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
