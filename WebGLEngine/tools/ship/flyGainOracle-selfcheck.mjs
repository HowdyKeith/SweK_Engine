// WebGLEngine/tools/ship/flyGainOracle-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyGainOracle-selfcheck.mjs      (under a minute; IT NEVER RUNS THE ROUND -- before the verdict it flies only its own lives and reads no record of the round's)
//
// THE GATE OF THE ORACLE ROUND (registered in brain/FLY_GAIN_ORACLE_WIP.md before brain/rl/mirrorTally.mjs, tools/ship/flyGainOracle.mjs and tools/ship/takeFlyGainOracle.mjs existed): how much any choice
// at the turn between the corrected direction and the fly's own could gain, against a same-size swerve the other way.
//
//   1  THE ROUND'S NUMBERS      the flies; H1 and H2 mixed, 1,200 each, disjoint from every set read; g, tau, the seed, the bar, the words; the registration says the same
//   2  THE MIRRORED TALLY       at the turn it is BEFORE's tally turned by minus LEN's angle, at BEFORE's length (a fly that turns nothing shows the remade tally); before the turn every way is one path;
//                               flyOne's three ways are TurnTally BEFORE's, LEN's and MirrorTally's to the bit on the gate's own lives
//   3  THE RECORDS              made here: O1 and O2 BETTER, WORSE and CANNOT, O2 against the bar, a word on both sets; broken sets refused
//   4  THE COMMAND              it is this round's; before the verdict no flight on the round's lives, no read of its records
//
// SABOTAGE LOG (2026-12-09, before any flight of the round; byte-safe runner, this gate alone), rows red: S1 the mirror turned like LEN 1 | S2 the mirror at another length 1 | S3 the mirror turned a
//   tick early 2 | S4 NULL takes LEN 1 | S5 O2 without the bar 1 | S6 one set decides O1 1 | S7 H1 the direction gate's G1 2 | S8 flyOne's MIRROR flown as BEFORE 2 | S9 flyOne's LEN at g 1 1 |
//   S10 the recheck unchecked 1 | S11 the command's recheck on H2 1 | S12 a round life flown before the verdict 1 | S13 an expectation moved 1 | S14 the bar 0.01 3. None went 0 red. FIRST PASS
//   (baseline): section 2's turn check was red with all three ways unchanged -- its made-up observation held 64 numbers and the clock is number 283, so no tick was the turn; it is now CLOCK + 1 long.
//   Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as W from "./flyGainOracle.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as T from "./flyTrainedHome.mjs";
import { TurnTally } from "../../brain/rl/turnTally.mjs";
import { MirrorTally } from "../../brain/rl/mirrorTally.mjs";
import { TypedHomeEnv } from "../../brain/rl/typedSceneEnv.mjs";
import { HOME_AT } from "../../brain/rl/homeEnv.mjs";
import { CLOCK, GOAL, wrap } from "../../brain/rl/compassEnv.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), OWN = Object.freeze(mixedLives(990000000, 12));
const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = A.flightF(ALL);
console.log("flyGainOracle-selfcheck -- how much any choice at the turn could gain: the numbers, the mirrored tally, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the set-off round's 48 flies; g 2, tau 175; the seed 20261212; the recheck 50; the bar 0.02; the three ways; the results file", W.ARMS.length * W.SEEDS.length === 48 && W.G === 2 && W.TAU === 175 && W.SEED === 20261212 && W.RECHECK === 50 && W.BAR === 0.02 &&
        J(W.WAYS) === J(["before", "len", "mirror"]) && W.RESULTS === "brain/flyGainOracleRound.jsonl");
    ok("!! H1 and H2 are mixedLives(780000000, 1200) and mixedLives(790000000, 1200)", J(W.H1) === J(mixedLives(780000000, 1200)) && J(W.H2) === J(mixedLives(790000000, 1200)));
    const read = new Set([...mixedLives(720000000, 1200), ...mixedLives(730000000, 1200), ...mixedLives(760000000, 1200), ...mixedLives(770000000, 1200), ...W.SO.J1, ...W.SO.J2, ...W.SO.SCOPING, ...A.HELD_C,
        ...mixedLives(700000000, 150), ...mixedLives(710000000, 150)]), mine = [...W.H1, ...W.H2];
    ok("!! disjoint from each other and from every set read: the direction-gate round's G1 and G2, the set-off mixed round's K1 and K2, J1, J2, the scoping lives, the audit's held lives, the scratch lives; and from the gate's own",
        new Set(mine).size === 2400 && mine.every((s) => !read.has(s)) && OWN.every((s) => !mine.includes(s)));
    ok("!! the words", J(W.WORDS.O1) === J(["CHOOSING THE FLY'S OWN DIRECTION AT THE TURN COULD GAIN MORE THAN A SWERVE OF THE SAME SIZE", "CHOOSING THE FLY'S OWN DIRECTION AT THE TURN COULD GAIN LESS THAN A SWERVE OF THE SAME SIZE", "CANNOT BE TOLD"]) &&
        J(W.WORDS.O2) === J(["A PERFECT CHOICE BETWEEN THE CORRECTED DIRECTION AND THE FLY'S OWN COULD GAIN MORE THAN 0.02 A LIFE", "A PERFECT CHOICE BETWEEN THE CORRECTED DIRECTION AND THE FLY'S OWN COULD GAIN LESS THAN 0.02 A LIFE", "CANNOT BE TOLD"]));
    const note = src("brain/FLY_GAIN_ORACLE_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the ways, the oracle and the null, the sets, the bar, that no scratch number was seen, the expectations", /\*\*MIRROR\*\* \(new, `brain\/rl\/mirrorTally\.mjs`\): at the turn, BEFORE's tally turned by -d/.test(note) &&
        /\*\*ORACLE\*\* = the better of BEFORE's and LEN's homes/.test(note) && /\*\*NULL\*\* = the better of BEFORE's and MIRROR's homes/.test(note) && /\*\*H1 = mixedLives\(780000000, 1200\)\*\* and \*\*H2 = mixedLives\(790000000, 1200\)\*\*/.test(note) &&
        /against a bar of 0\.02 a life/.test(note) && /no number in this note comes from a scratch run/.test(note) && /\* O1 BETTER on both sets: 70\. \* O2 above the bar \(BETTER\) on both sets: 80\./.test(note));
});

console.log("\n2. THE MIRRORED TALLY");
section(() => {
    // A fly that turns nothing (its act returns 0 and its heading stays phi): at the turn's tick each way remakes its tally, shows the fly the goal atan2(-h), and adds the same step, so the remade tally
    // is the tally after the tick less (cos phi, sin phi), and the goal shown is its direction plus pi.
    const remade = (Way, h0, o0) => { const dummy = { phi: 0.3, shown: null, act(s) { this.shown = s[GOAL]; return [0]; } }, t = Way(dummy); t.hx = h0[0]; t.hy = h0[1]; t.ox = o0[0]; t.oy = o0[1];
        const o = new Float64Array(CLOCK + 1); o[CLOCK] = HOME_AT; t.act(o); const x = t.hx - Math.cos(0.3), y = t.hy - Math.sin(0.3); return { x, y, len: Math.hypot(x, y), ang: Math.atan2(y, x), shown: dummy.shown }; };
    const cases = [[[3, 4], [10, -2]], [[-7, 1], [2, 9]], [[5, 0], [5, 0.001]], [[0.2, -8], [-6, -6]]];
    let good = true, why = [];
    for (const [h0, o0] of cases) {
        const b = remade((d) => new TurnTally(d, "BEFORE", 2, 175), h0, o0), l = remade((d) => new TurnTally(d, "LEN", 2, 175), h0, o0), m = remade((d) => new MirrorTally(d, 2, 175), h0, o0);
        const d = wrap(Math.atan2(o0[1], o0[0]) - Math.atan2(h0[1], h0[0])), L0 = Math.hypot(...h0);
        const ok1 = Math.abs(b.len - L0) < 1e-9 && Math.abs(l.len - L0) < 1e-9 && Math.abs(m.len - L0) < 1e-9, ok2 = Math.abs(wrap(l.ang - b.ang - d)) < 1e-9 && Math.abs(wrap(m.ang - b.ang + d)) < 1e-9;
        const ok3 = [b, l, m].every((v) => Math.abs(wrap(v.shown - v.ang - Math.PI)) < 1e-9);
        if (!(ok1 && ok2 && ok3)) { good = false; why.push(J({ h0, o0, b, l, m, d })); }
    }
    ok("!! AT THE TURN MIRROR IS BEFORE's TALLY TURNED BY MINUS LEN's ANGLE, AT BEFORE's LENGTH (LEN turned by plus it), and each way shows the fly its remade tally (4 tallies, to 1e-9)", good, why.join(" | "));
    const z = remade((d) => new MirrorTally(d, 2, 175), [0, 0], [3, 4]);
    ok("!! a tally of length 0 is left as it is", Math.abs(z.len) < 1e-12);
    let path = true, parted = 0, n = 0;
    for (const [arm, s] of [["HOMEP", 1], ["H16BYC", 7]]) { const c = N.committedOf(arm, s, F), mk = () => T.flyOf("HOMEP", s, c.weights);
        for (const L of OWN.slice(0, 4)) { const ways = [new TurnTally(mk(), "BEFORE", 2, 175), new TurnTally(mk(), "LEN", 2, 175), new MirrorTally(mk(), 2, 175)], envs = ways.map(() => new TypedHomeEnv("type")), os = envs.map((e) => e.reset(L));
            while (envs[0].t < HOME_AT) { ways.forEach((w, i) => { os[i] = envs[i].step(w.act(os[i])).obs; }); if (!ways.every((w) => w.hx === ways[0].hx && w.hy === ways[0].hy && w.ox === ways[0].ox && w.oy === ways[0].oy && envs[0].t === envs[ways.indexOf(w)].t)) path = false; } } }
    ok("!! BEFORE THE TURN THE THREE WAYS FLY ONE PATH: the same tallies, to the bit, at every tick (2 flies, 4 lives)", path);
    const one = W.flyOne("HOMEP", 1, 1, F, OWN), lone = W.flyOne("H16BYC", 7, 1, F, OWN);
    ok("!! flyOne FLIES THE SAME LIVES: its BEFORE, LEN and MIRROR are TurnTally BEFORE's, LEN's (g 2) and MirrorTally's, to the bit", [one, lone].every((r, i) => { const [a, s] = i ? ["H16BYC", 7] : ["HOMEP", 1], c = N.committedOf(a, s, F), mk = () => T.flyOf("HOMEP", s, c.weights);
        return OWN.every((L, j) => r.before[j] === W.lifeOf(new TurnTally(mk(), "BEFORE", 2, 175), L) && r.len[j] === W.lifeOf(new TurnTally(mk(), "LEN", 2, 175), L) && r.mirror[j] === W.lifeOf(new MirrorTally(mk(), 2, 175), L)); }));
    for (const r of [one, lone]) for (let j = 0; j < OWN.length; j++) { n++; if (r.mirror[j] !== r.before[j] && r.mirror[j] !== r.len[j]) parted++; }
    ok("!! the swerve does something: MIRROR's home is neither BEFORE's nor LEN's on most of the gate's fly-lives", parted > n / 2, `${parted} of ${n}`);
    let refused = false; try { new MirrorTally(null, 2, 175); } catch { refused = true; }
    ok("!! a mirrored tally without a fly is refused", refused);
});

console.log("\n3. THE RECORDS (made here)");
const wob = (o, x, q) => Math.min(1, Math.max(0, o + x + 0.001 * Math.sin(q)));
function planted(fl, fm) {
    const out = [];
    for (const k of [1, 2]) for (const arm of W.ARMS) for (const s of W.SEEDS) {
        const c = N.committedOf(arm, s, F), before = Array.from({ length: 1200 }, (_, l) => 0.3 + 0.4 * ((l * 7919 + s) % 1000) / 1000);
        out.push({ kind: "fly", arm, s, set: k, weightsHash: c.weightsHash, before, len: before.map((b, l) => wob(b, fl(k, l), l + s)), mirror: before.map((b, l) => wob(b, fm(k, l), 3 * l + s)) });
    }
    const first = out.find((r) => r.arm === "HOMEP" && r.s === W.SEEDS[0] && r.set === 1);
    out.push({ kind: "recheck", before: first.before.slice(0, 50), len: first.len.slice(0, 50), mirror: first.mirror.slice(0, 50) });
    return out;
}
section(() => {
    const Rb = W.reading(planted(() => 0.05, () => -0.05), ALL), Rc = W.reading(planted(() => 0.01, () => 0.01), ALL), Rw = W.reading(planted(() => -0.03, () => 0.03), ALL);
    ok("!! LEN 0.05 above BEFORE and MIRROR below it: O1 BETTER (ORACLE above NULL) and O2 BETTER (0.05 above the bar)", Rb.checks.length === 0 && Rb.o1 === 0 && Rb.o2 === 0, J([Rb.checks.slice(0, 2), Rb.o1, Rb.o2]));
    ok("!! LEN and MIRROR both 0.01 above: O1 CANNOT (the same ceiling), O2 WORSE (0.01 is below the bar of 0.02, though above 0)", Rc.o1 === 2 && Rc.o2 === 1 && Rc.O2.every((x) => x.mean < 0), J([Rc.o1, Rc.o2]));
    ok("!! LEN below BEFORE and MIRROR above: O1 WORSE, O2 WORSE", Rw.o1 === 1 && Rw.o2 === 1);
    const Rbar = W.reading(planted(() => 0.025, () => -0.05), ALL), Rlo = W.reading(planted(() => 0.015, () => -0.05), ALL);
    ok("!! O2 IS AGAINST THE BAR: LEN 0.025 above is BETTER, 0.015 above is WORSE", Rbar.o2 === 0 && Rlo.o2 === 1, J([Rbar.O2.map((x) => x.mean), Rlo.O2.map((x) => x.mean)]));
    const Rh = W.reading(planted((k) => (k === 1 ? 0.05 : -0.05), () => 0), ALL);
    ok("!! BETTER on H1 and WORSE on H2 is CANNOT (a word needs both sets)", Rh.O1[0].word === 0 && Rh.O1[1].word === 1 && Rh.o1 === 2);
    ok("the described numbers: LEN less BEFORE, ORACLE, the shares above BEFORE", Math.abs(Rb.per[0].len - 0.05) < 0.002 && Math.abs(Rb.per[0].mirror + 0.05) < 0.002 && Math.abs(Rb.per[0].oracle - 0.05) < 0.002 && Rb.per[0].sLen.up > 0.99 && Rb.per[0].sMirror.down > 0.99 && Rb.per[0].nHi === 600);
    const good = planted(() => 0.05, () => -0.05), broke = [["a fly missing", good.filter((r) => !(r.arm === "HOME16" && r.s === 5 && r.set === 2))], ["another fly's weights", good.map((r) => (r.arm === "HOMEP" && r.s === 2 && r.set === 1 ? { ...r, weightsHash: "x" } : r))],
        ["a life missing", good.map((r) => (r.arm === "COURSE64" && r.s === 3 && r.set === 1 ? { ...r, mirror: r.mirror.slice(1) } : r))], ["a home above 1", good.map((r) => (r.arm === "COURSE64" && r.s === 4 && r.set === 2 ? { ...r, len: [1.5, ...r.len.slice(1)] } : r))],
        ["a fly on a third set", good.map((r) => (r.arm === "HOMEP" && r.s === 3 && r.set === 1 ? { ...r, set: 3 } : r))], ["the recheck another", good.map((r) => (r.kind === "recheck" ? { ...r, mirror: [r.mirror[0] + 0.01, ...r.mirror.slice(1)] } : r))],
        ["no recheck", good.filter((r) => r.kind !== "recheck")], ["a record of no kind", [...good, { kind: "x" }]]];
    const R = broke.map(([n, L]) => [n, W.reading(L, ALL)]);
    ok("!! each of 8 broken record sets is refused by name, and nothing is weighed", R.every(([, x]) => x.checks.length > 0 && x.O1 === null), J(R.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    const L = W.readingLines(Rb);
    ok("readingLines prints the checks, O1 and O2 on each set, the described numbers, the words", L.length === 9 && L.at(-2) === `-> O1: ${W.WORDS.O1[0]}` && L.at(-1) === `-> O2: ${W.WORDS.O2[0]}` && /fly-lives above \/ level \/ below BEFORE, LEN 100\.0%/.test(L[5]));
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S K, recheck -- and others are not words", J(W.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(W.parseArgs(["job", "HOME16", "5", "2"])) === J({ cmd: "job", arm: "HOME16", s: 5, k: 2 }) && [["job", "HOME16", "5", "3"], ["bogus"], []].every((a) => W.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyGainOracle.mjs");
    ok("!! the command is this round's: every fly on H1 and H2, HOMEP draw 1 on H1's first 50 lives a second time, no score printed", /FP\.flyOne\(args\.arm, args\.s, args\.k, A\.flightF\(allFiles\(\)\)\)/.test(c) && /FP\.flyOne\("HOMEP", FP\.SEEDS\[0\], 1, A\.flightF\(allFiles\(\)\), FP\.H1\.slice\(0, FP\.RECHECK\)\)/.test(c) &&
        /FP\.reading\(linesOf\(\), allFiles\(\)\)/.test(c) && /import \* as FP from "\.\/flyGainOracle\.mjs"/.test(c) && /no score is printed/.test(c) && !/Direction|G1/.test(c));
    const me = src("tools/ship/flyGainOracle-selfcheck.mjs"), parts = me.split("// ==" + "= THE VERDICT"), pre = parts[0].replace(/\/\/.*$/gm, "");
    ok("!! BEFORE THE VERDICT THIS GATE FLIES ONLY ITS OWN LIVES (two flyOne on them, no life of H1 or H2), READS NO RECORD OF THE ROUND'S, and starts no process", parts.length === 2 && !/W\.flyOne\([^)]*W\.H[12]|W\.lifeOf\([^;]*W\.H[12]|path\.join\(ENG, W\.RESULTS\)/.test(pre) && (pre.match(/W\.flyOne\(/g) || []).length === 2 &&
        /W\.flyOne\("HOMEP", 1, 1, F, OWN\), lone = W\.flyOne\("H16BYC", 7, 1, F, OWN\)/.test(pre) && !/import[^;]*child_process/.test(me));
});

// === THE VERDICT (brain/FLY_GAIN_ORACLE_WIP.md section 7): the only flights on the round's lives and reads of its records are below this line
console.log(`\nflyGainOracle-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
