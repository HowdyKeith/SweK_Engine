// WebGLEngine/tools/ship/flyGainCeiling-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyGainCeiling-selfcheck.mjs      (about two minutes; IT NEVER RUNS THE ROUND -- before the verdict it flies two lives of its own and the audit's tie lives,
// reads no score of this round's, and starts no process)
//
// THE GATE OF THE CEILING ROUND (registered in brain/FLY_GAIN_CEILING_WIP.md before tools/ship/flyGainCeiling.mjs and tools/ship/takeFlyGainCeiling.mjs existed): is the
// corrected tally's falling gain the ceiling, two fixed rooms, or a cost on the lives the fly already homes well on?
//
//   1  THE ROUND'S NUMBERS      the two sets (none of any earlier fly round's), the seed, the bootstrap's size, the words; the registration says the same
//   2  THE FLYING               a fly's two ways a life at a time are the many-lives round's flight; the tie lives the audit's committed homes to the bit
//   3  THE ARITHMETIC           the two ways round, the halves, the shares and the bootstrap, each held to an independent re-computation
//   4  THE RECORDS              made here, accounts planted: a cost, two rooms, spared lives, the ceiling alone, a cost on one set only; the broken sets refused
//   5  THE COMMAND              it is this round's; before the verdict no flight of the round's lives, no read of a score; after it, exactly the re-flight
//   6  THE VERDICT              the committed records as read in the note's section 7, its hash, its reading to the line, three of its lives flown again to the bit
// SABOTAGE LOG (2026-12-03) -- byte-safe runner, this gate alone, rows red: C1 G4 on the next block 1 | C2 the tie on G4 too 2 | C3 a median tie goes LOW 2 | C4 one way round only 1 |
//   C5 the loss share over the room above 2 | C6 the win share over the room below 1 | C7 T1 the LOW half 3 | C8 the interval one place in 1 | C9 COSTS on one set enough 1 |
//   C10 COSTS read off the interval's top 2 | C11 the seed moved 1 | C12 the measured flies classify themselves 1 | C13 the weights unchecked 1 | C14 the recheck's own not compared 1 |
//   C15 the command's recheck on G4 1 | C16 a round life flown before the verdict 1 | C17 an expectation moved 1 | C18 the calls' labels swapped 1 | C19 the whole sample, not a resample 2.
//   Restored, sha256 all identical.
// VERDICT SABOTAGE LOG (2026-12-03) -- same runner, after the records were read: V1 the hash one digit off 1 | V2 a record fewer 1 | V3 the bootstrap seed moved 2 | V4 the note's
//   word changed 1 | V5 G3's margin overstated 1 | V6 the re-flight on the next lives 2 | V7 the post-marker calls held to one call fewer 1. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./flyGainCeiling.mjs";
import * as FP from "./flyGainFreshPair.mjs";
import * as PG from "./flyGainManyLives.mjs";
import * as LF from "./flyLifeSetsFresh.mjs";
import * as W from "./flyGainWhichLives.mjs";
import * as A from "./flyAuditLifeUnit.mjs";
import * as M from "./flyLifeUnitMean.mjs";
import * as N from "./flyHomeCompassNoise.mjs";
import * as G from "./flyTallyCorrect.mjs";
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

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, TAU = 2 * Math.PI;
const gauss = (g) => () => { let u = 0; while (u === 0) u = g(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * g()); };
const TWO = [881411, 881412];
const ALL = A.loadFiles((p) => fs.readFileSync(path.join(ENG, p))), F = A.flightF(ALL), AF = FP.fileOf(fs.readFileSync(path.join(ENG, A.RESULTS)));


console.log("flyGainCeiling-selfcheck -- the ceiling round (C26's falling gain: the ceiling, two rooms, or a cost on homed lives): the numbers, the flying, the arithmetic, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! two sets of 1,200: 320000001 + 7919 k and 330000001 + 7919 k", C.G3.length === 1200 && C.G4.length === 1200 && C.G3.every((x, k) => x === 320000001 + 7919 * k) && C.G4.every((x, k) => x === 330000001 + 7919 * k) && C.SETS[1] === C.G3 && C.SETS[2] === C.G4);
    const earlier = [A.AUDIT, A.HELD_C, A.FRESH, G.DEV, TT.HELD_A, TT.HELD_B, TW.DEV, TW.HELD_A, TW.HELD_B, LS.LIVES, LC.LIVES, CT.LIVES, FS.FRESH, H.AUDIT, HO.AUDIT, CO.AUDIT, MU.AUDIT, MM.AUDIT, MO.AUDIT, RA.AUDIT, RA.SCOPING, PG.SET_1, PG.SET_2, ...LF.FRESH, FP.G1, FP.G2, TWO];
    const all = new Set(earlier.flat()), mine = [...C.G3, ...C.G4], clash = mine.filter((x) => all.has(x));
    ok("!! NONE OF ANY EARLIER FLY ROUND'S LIVES (the many-lives, fresh-sets and fresh-pair rounds' among them), nor of each other's, nor the gate's own", clash.length === 0 && new Set(mine).size === 2400 && earlier.length === 34, clash.slice(0, 3).join(", "));
    ok("!! the bootstrap's seed 20261206 and 100,000 resamples, the four words, the 48 flies; the tie 3 lives, the recheck 50; the audit's file's hash (no score read)", C.SEED === 20261206 && C.B === 100000 &&
        J(C.WORDS) === J(["THE CORRECTION COSTS THE LIVES IT FINDS HOMED", "TWO ROOMS, NO EXTRA COST TOLD", "SPARES THEM", "CANNOT BE TOLD"]) && C.ARMS.length * C.SEEDS.length === 48 && C.TIE === 3 && C.RECHECK === 50 &&
        C.AUDIT_SHA256 === AF.sha256 && C.RESULTS === "brain/flyGainCeilingRound.jsonl");
    const note = src("brain/FLY_GAIN_CEILING_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the sets, the halves, the shares, the seed, the words, the expectations", /\*\*G3\*\* = 320000001 \+ 7919 k and \*\*G4\*\* = 330000001 \+ 7919 k, k < 1,200/.test(note) &&
        /cut at that set's median \(the lower 600 lives LOW, the upper 600 HIGH; a tie at the median goes HIGH\)/.test(note) && /\*\*win share\*\* = mean win \/ mean up-room, \*\*loss share\*\* = mean loss \/ mean down-room/.test(note) &&
        /100,000 resamples, mulberry32 seed 20261206, one stream: G3 then G4/.test(note) && /\*\*THE CORRECTION COSTS THE LIVES IT FINDS HOMED\*\* if T1 is BELOW ZERO and T2 COSTS on both sets/.test(note) &&
        /T1 BELOW ZERO on both sets: 95/.test(note) && /THE CORRECTION COSTS \.\.\.\): 40/.test(note) && /D_win not told on either set: 70/.test(note));
});

console.log("\n2. THE FLYING (on the gate's own lives, and the audit's tie lives)");
section(() => {
    const r = C.flyCeiling("HOME16", 4, 1, F, TWO), m = PG.flySet("HOME16", 4, 1, F, TWO), a = AF.lines.find((x) => x.kind === "fly" && x.arm === "HOME16" && x.s === 4);
    ok("!! A FLY'S TWO WAYS ARE THE MANY-LIVES ROUND'S FLIGHT, to the bit, its committed weights", J(r) === J(m) && r.weightsHash === N.committedOf("HOME16", 4, F).weightsHash && r.corr.length === 2 && r.own.length === 2);
    ok("!! on G3 the tie: the first 3 of fly-tally-correct's HELD are the audit's committed homes to the bit; on G4 no tie", J(r.tie) === J({ corr: a.held.corrType.slice(0, 3), own: a.held.ownType.slice(0, 3) }) && !("tie" in C.flyCeiling("HOME16", 4, 2, F, [TWO[0]])));
    ok("by default a set's flights are on that set's lives, the tie on the audit's", C.flyCeiling.toString().includes("lives = SETS[k], tie = k === 1 ? A.HELD_C.slice(0, TIE) : null"));
});

// Records made here: per set a life's base b in (0, 1); a fly's own home b plus a little noise; each fly-life a WIN (half the room above), a LOSS (half the room below) or
// nothing, the loss's chance q(b) set by the account planted. A tie and the recheck as the round writes them.
const H4 = (arm, s) => N.committedOf(arm, s, F).weightsHash, clip = (v) => Math.min(1, Math.max(0, v));
function make(qOf, seed, ceilingOnly = [false, false]) {
    const g = M.mulberry32(seed), out = [];
    for (const k of [1, 2]) { const base = Array.from({ length: 1200 }, () => 0.02 + 0.96 * g());
        for (const arm of C.ARMS) for (const s of C.SEEDS) { const own = base.map((b) => clip(b + 0.06 * (g() - 0.5)));
            const corr = own.map((o, l) => { if (ceilingOnly[k - 1]) return clip(o + 0.07 * (1 - o)); const u = g(); return u < 0.4 ? clip(o + 0.5 * (1 - o)) : u < 0.4 + qOf[k - 1](base[l]) ? clip(0.5 * o) : o; });
            const a = AF.lines.find((x) => x.kind === "fly" && x.arm === arm && x.s === s);
            out.push({ kind: "fly", arm, s, set: k, weightsHash: H4(arm, s), corr, own, ...(k === 1 ? { tie: { corr: a.held.corrType.slice(0, 3), own: a.held.ownType.slice(0, 3) } } : {}) }); } }
    const f = out.find((r) => r.arm === "HOMEP" && r.s === 1 && r.set === 1); out.push({ kind: "recheck", arm: "HOMEP", s: 1, set: 1, weightsHash: f.weightsHash, corr: f.corr.slice(0, 50), own: f.own.slice(0, 50) });
    return out;
}
const flat = () => 0.2, rising = (b) => 0.05 + 0.3 * b, falling = (b) => 0.35 - 0.3 * b;
const TWO_ROOMS = make([flat, flat], 11);

console.log("\n3. THE ARITHMETIC (held to an independent re-computation on made records)");
section(() => {
    const Ws = C.ways(TWO_ROOMS, 2), idx = Uint32Array.from({ length: 1200 }, (_, i) => i), S = C.statsOn(Ws, idx);
    const u = TWO_ROOMS.filter((r) => r.kind === "fly" && r.set === 2), ev = u.filter((r) => r.s % 2 === 0), od = u.filter((r) => r.s % 2 === 1);
    const lifeMean = (us, f) => Array.from({ length: 1200 }, (_, l) => mean(us.map((r) => f(r, l))));
    const by = (meas, cls) => { const o = lifeMean(cls, (r, l) => r.own[l]), cut = [...o].sort((a, b) => a - b)[600], hiI = [], loI = [];
        o.forEach((x, i) => (x >= cut ? hiI : loI).push(i));
        const g = lifeMean(meas, (r, l) => r.corr[l] - r.own[l]), w = lifeMean(meas, (r, l) => Math.max(0, r.corr[l] - r.own[l])), lo = lifeMean(meas, (r, l) => Math.max(0, r.own[l] - r.corr[l]));
        const up = lifeMean(meas, (r, l) => 1 - r.own[l]), dn = lifeMean(meas, (r, l) => r.own[l]), sm = (v, I) => I.reduce((s, i) => s + v[i], 0);
        return { t1: sm(g, hiI) / hiI.length, dLoss: sm(lo, hiI) / sm(dn, hiI) - sm(lo, loI) / sm(dn, loI), dWin: sm(w, hiI) / sm(up, hiI) - sm(w, loI) / sm(up, loI), nHi: hiI.length }; };
    const a = by(ev, od), b = by(od, ev), near = (x, y) => Math.abs(x - y) < 1e-12;
    ok("!! TWO WAYS ROUND: even draws measured and odd classify, then the swap, 24 flies each; the class the classifying half's median cut, a tie HIGH", Ws[0].units.join() === "24,24" && Ws[1].units.join() === "24,24" &&
        Ws.every((w) => w.high.reduce((s, x) => s + x, 0) >= 600) && J([...Ws[0].high]) !== J([...Ws[1].high]));
    ok("!! T1, D_loss and D_win are each the mean of the two ways round, a share a ratio of means over the half's lives -- equal to a re-computation written separately", near(S.t1, (a.t1 + b.t1) / 2) && near(S.dLoss, (a.dLoss + b.dLoss) / 2) && near(S.dWin, (a.dWin + b.dWin) / 2),
        J([S.t1, (a.t1 + b.t1) / 2]));
    const rng1 = M.mulberry32(77), rng2 = M.mulberry32(77), bs = C.bootSet(Ws, rng1, 2000), t1s = [], dls = [];
    for (let r = 0; r < 2000; r++) { const I = Uint32Array.from({ length: 1200 }, () => Math.floor(rng2() * 1200)), s = C.statsOn(Ws, I); t1s.push(s.t1); dls.push(s.dLoss); }
    t1s.sort((x, y) => x - y); dls.sort((x, y) => x - y);
    ok("!! THE BOOTSTRAP: one resample of 1,200 lives (with replacement) per draw serves every statistic; the interval the 0.5% and 99.5% order statistics (M.bootstrap's 500th and 99,501st of 100,000)",
        bs.t1.lo === t1s[9] && bs.t1.hi === t1s[1990] && bs.dLoss.lo === dls[9] && bs.dLoss.hi === dls[1990] && C.bootSet.toString().includes("Math.round(0.005 * b) - 1") && M.bootstrap.toString().includes("means[499], hi: means[99500]"));
});

console.log("\n4. THE RECORDS (made here, accounts planted)");
section(() => {
    ok("!! the made records pass the checks: 48 flies on both sets once each, committed weights, homes in [0, 1], the tie the audit's, the recheck the same", C.checkRecords(TWO_ROOMS, ALL, AF).length === 0, C.checkRecords(TWO_ROOMS, ALL, AF).slice(0, 3).join("; "));
    const R2 = C.reading(TWO_ROOMS, ALL, AF), Rc = C.reading(make([rising, rising], 12), ALL, AF), Rs = C.reading(make([falling, falling], 13), ALL, AF);
    const Rk = C.reading(make([flat, flat], 14, [true, true]), ALL, AF), R1 = C.reading(make([rising, flat], 15), ALL, AF);
    const show = (R) => R.sets.map((s) => [s.t1.toFixed(3), s.dLoss.toFixed(3), s.c1, s.c2]);
    ok("!! THE PLANTED ACCOUNTS: a loss chance rising with the life COSTS, a flat one TWO ROOMS, a falling one SPARES THEM; the ceiling alone (no losses) CANNOT BE TOLD; a cost on one set only CANNOT BE TOLD",
        Rc.word === 0 && R2.word === 1 && Rs.word === 2 && Rk.word === 3 && Rk.sets.every((s) => s.c1 === 1) && R1.word === 3 && R1.sets[0].c2 === 0 && R1.sets[1].c2 === 2, J([Rc, R2, Rs, Rk, R1].map(show)));
    ok("!! the pair's word only if both sets give it", C.wordOf([{ ci: { t1: { hi: -1 }, dLoss: { lo: 1, hi: 2 } } }, { ci: { t1: { hi: -1 }, dLoss: { lo: 1, hi: 2 } } }]) === 0 &&
        C.wordOf([{ ci: { t1: { hi: -1 }, dLoss: { lo: 1, hi: 2 } } }, { ci: { t1: { hi: 1 }, dLoss: { lo: 1, hi: 2 } } }]) === 3 && C.wordOf([{ ci: { t1: { hi: 1 }, dLoss: { lo: -2, hi: -1 } } }, { ci: { t1: { hi: 1 }, dLoss: { lo: -2, hi: -1 } } }]) === 2 &&
        C.wordOf([{ ci: { t1: { hi: -1 }, dLoss: { lo: -1, hi: 1 } } }, { ci: { t1: { hi: -1 }, dLoss: { lo: -2, hi: -1 } } }]) === 1 && C.wordOf([]) === 3);
    ok("!! the stream: seed 20261206, G3's 100,000 resamples then G4's", (() => { const rng = M.mulberry32(C.SEED), a = C.bootSet(C.ways(TWO_ROOMS, 1), rng), b = C.bootSet(C.ways(TWO_ROOMS, 2), rng);
        return J(R2.sets[0].ci) === J(a) && J(R2.sets[1].ci) === J(b); })());
    const s1 = R2.sets[0], sp = W.split(TWO_ROOMS, "C26", 1), u = TWO_ROOMS.filter((r) => r.kind === "fly" && r.set === 1), gl = Array.from({ length: 1200 }, (_, l) => mean(u.map((r) => r.corr[l] - r.own[l]))), t = M.tTest(gl);
    ok("!! DESCRIBED: the mean gain's t over the 48 flies' life means; the which-lives slope; the two-rooms line's zero at win share / (win share + loss share), pooled over the halves", s1.gainT === t.t && Math.abs(s1.gainMean - t.mean) < 1e-15 &&
        s1.slope === W.ols(sp.own, sp.gain).b && Math.abs(s1.crossing - ((s1.lo.winShare + s1.hi.winShare) / 2) / ((s1.lo.winShare + s1.hi.winShare) / 2 + (s1.lo.lossShare + s1.hi.lossShare) / 2)) < 1e-12, `crossing ${s1.crossing.toFixed(3)}`);
    const bad = (f) => { const v = JSON.parse(J(TWO_ROOMS)); f(v); return C.checkRecords(v, ALL, AF); }, at = (v, a, s, k) => v.find((r) => r.kind === "fly" && r.arm === a && r.s === s && r.set === k);
    const cases = [["a fly missing on G4", (v) => v.splice(v.indexOf(at(v, "HOME16", 4, 2)), 1), /HOME16 draw 4 on G4 is there 0 times/], ["a fly twice", (v) => v.push(at(v, "COURSE64", 2, 1)), /COURSE64 draw 2 on G3 is there 2 times/],
        ["another fly's weights", (v) => { at(v, "H16BYC", 7, 2).weightsHash = at(v, "HOMEP", 7, 2).weightsHash; }, /H16BYC draw 7 on G4 is not its arm's committed weights/], ["a home above 1", (v) => { at(v, "HOMEP", 9, 1).corr[3] = 1.01; }, /HOMEP draw 9 on G3 does not hold/],
        ["1,199 lives", (v) => { at(v, "HOMEP", 5, 2).own.pop(); }, /HOMEP draw 5 on G4 does not hold/], ["a tie a billionth off", (v) => { at(v, "COURSE64", 11, 1).tie.corr[2] += 1e-9; }, /COURSE64 draw 11 on G3: its tie lives are not/],
        ["G3 without its tie", (v) => { delete at(v, "HOME16", 1, 1).tie; }, /HOME16 draw 1 on G3: its tie lives are not/], ["a tie on G4", (v) => { at(v, "HOME16", 1, 2).tie = { corr: [], own: [] }; }, /HOME16 draw 1 on G4 carries a tie/],
        ["no recheck", (v) => v.splice(v.findIndex((r) => r.kind === "recheck"), 1), /flown a second time/], ["a recheck that differs", (v) => { v.find((r) => r.kind === "recheck").own[49] += 1e-9; }, /flown a second time/],
        ["a set 3", (v) => { at(v, "HOMEP", 3, 2).set = 3; }, /HOMEP draw 3 on G5 is not a registered fly/], ["a record of no kind", (v) => v.push({ kind: "tdraw" }), /a record of no registered kind/]];
    const f2 = cases.filter(([, f, re]) => !bad(f).some((m) => re.test(m))).map(([nm]) => nm);
    ok(`!! each of ${cases.length} broken record sets is refused by name`, f2.length === 0, f2.join(", "));
    ok("!! the audit's file not the one committed, or a committed file the flights rest on not passing: refused, the reading null", /^the audit's results file is not the one committed/.test(C.checkRecords(TWO_ROOMS, ALL, { ...AF, sha256: "0".repeat(64) })[0]) &&
        /^a committed file the flights rest on does not pass/.test(C.checkRecords(TWO_ROOMS, { ...ALL, [N.FILES.trained]: { sha256: "0".repeat(64), lines: ALL[N.FILES.trained].lines } }, AF)[0] || "") && C.reading(TWO_ROOMS, ALL, { ...AF, sha256: "0".repeat(64) }).sets === null);
    const LL = C.readingLines(Rc);
    ok("readingLines prints the checks, each set's two calls and what is described, and the word", /^the checks hold/.test(LL[0]) && LL.filter((l) => /^ {2}G[34]: T1 the HIGH half's gain .* BELOW ZERO; T2 D_loss .* COSTS$/.test(l)).length === 2 &&
        LL.filter((l) => /described: LOW gain/.test(l)).length === 2 && LL.filter((l) => /the two-rooms line crosses zero at own home/.test(l)).length === 2 && LL.at(-1) === "-> THE CORRECTION COSTS THE LIVES IT FINDS HOMED", J(LL.slice(1, 2)));
});

console.log("\n5. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, job ARM S K, recheck -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(C.parseArgs(["job", "HOME16", "3", "2"])) === J({ cmd: "job", arm: "HOME16", s: 3, k: 2 }) &&
        J(C.parseArgs(["recheck"])) === J({ cmd: "recheck" }) && [["job", "HOME16", "3", "3"], ["job", "HOME16", "13", "1"], ["tjob", "1", "1"], ["bogus"], [], ["read", "x"]].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyGainCeiling.mjs");
    ok("!! the command is this round's: every fly on G3 and G4, HOMEP draw 1 a second time on G3's first 50, no score printed",
        /FP\.flyCeiling\(args\.arm, args\.s, args\.k, A\.flightF\(allFiles\(\)\)\)/.test(c) && /\{ \.\.\.FP\.flyCeiling\("HOMEP", FP\.SEEDS\[0\], 1, A\.flightF\(allFiles\(\)\), FP\.G3\.slice\(0, FP\.RECHECK\), null\), kind: "recheck" \}/.test(c) &&
        /import \* as FP from "\.\/flyGainCeiling\.mjs"/.test(c) && /for \(const k of \[1, 2\]\) for \(const arm of FP\.ARMS\) for \(const s of FP\.SEEDS\)/.test(c) && /FP\.reading\(linesOf\(\), allFiles\(\), FP\.fileOf\(fs\.readFileSync\(path\.join\(ENG, A\.RESULTS\)\)\)\)/.test(c) && /no score is printed/.test(c));
    const me = src("tools/ship/flyGainCeiling-selfcheck.mjs"), MARK = "// ==" + "= THE VERDICT", parts = me.split(MARK), pre = parts[0];
    const callsOf = (txt) => [...txt.matchAll(/C\.flyCeiling\(/g)].map((m) => { let i = m.index + m[0].length, d = 1; for (; i < txt.length && d > 0; i++) d += txt[i] === "(" ? 1 : txt[i] === ")" ? -1 : 0; return txt.slice(m.index + m[0].length, i - 1); });
    const calls = callsOf(pre).filter((x) => !/^\(|lives = SETS/.test(x)), reads = [...pre.matchAll(/path\.join\(ENG, (C\.\w+)\)/g)];
    ok("!! BEFORE THE VERDICT THIS GATE FLIES ONLY ITS OWN LIVES (and the audit's tie), READS NO SCORE OF THIS ROUND'S, and starts no process", parts.length === 2 && calls.length === 2 && calls.every((x) => /TWO/.test(x)) &&
        reads.length === 0 && !/import[^;]*child_process/.test(me), J([calls, reads.map((m) => m[1])]));
    const pc = callsOf(parts[1] || "");
    ok("!! after the verdict marker, exactly the re-flight: HOMEP draw 1 on G3's first two lives (no tie) and H16BYC draw 12 on G4's first", J(pc) === J(['"HOMEP", 1, 1, F, C.G3.slice(0, 2), null', '"H16BYC", 12, 2, F, C.G4.slice(0, 1)']), J(pc));
});

// === THE VERDICT (brain/FLY_GAIN_CEILING_WIP.md section 7): the only flights of the round's lives and reads of its scores are below this line
console.log("\n6. THE VERDICT (the committed records, as read in the note's section 7)");
section(() => {
    const RF = C.fileOf(fs.readFileSync(path.join(ENG, C.RESULTS)));
    ok("!! the round's file is the one committed unread and read once: 97 records", RF.sha256 === "edc9949d0e630c4431350b12f1187edd22309ee738f1f4dcbb965ffc846b694d" && RF.lines.length === 97, RF.sha256.slice(0, 16));
    const R = C.reading(RF.lines, ALL, AF), LL = C.readingLines(R);
    ok("!! the checks hold on it", R.checks.length === 0, R.checks.slice(0, 2).join("; "));
    const want = ["  G3: T1 the HIGH half's gain -0.0733 99% [-0.0936, -0.0536] BELOW ZERO; T2 D_loss +0.0314 99% [+0.0004, +0.0616] COSTS",
        "      described: LOW gain +0.1285, win share 0.2698, loss share 0.1153; HIGH gain -0.0733, win share 0.2582, loss share 0.1467; D_win -0.0116 99% [-0.0564, +0.0331]",
        "      described: mean gain +0.0276 (t 4.04, p 5.612e-5); gain on own home slope -0.3718 (t -17.14); the two-rooms line crosses zero at own home 0.668",
        "  G4: T1 the HIGH half's gain -0.0851 99% [-0.1068, -0.0642] BELOW ZERO; T2 D_loss +0.0473 99% [+0.0163, +0.0779] COSTS",
        "      described: LOW gain +0.1244, win share 0.2742, loss share 0.1070; HIGH gain -0.0851, win share 0.2761, loss share 0.1543; D_win +0.0018 99% [-0.0432, +0.0467]",
        "      described: mean gain +0.0197 (t 2.84, p 4.617e-3); gain on own home slope -0.3938 (t -17.94); the two-rooms line crosses zero at own home 0.678",
        "-> THE CORRECTION COSTS THE LIVES IT FINDS HOMED"];
    ok("!! THE READING IS THE NOTE'S: T1 BELOW ZERO and T2 COSTS on G3 and on G4 -- THE CORRECTION COSTS THE LIVES IT FINDS HOMED", J(LL.slice(1)) === J(want) && R.word === 0 && R.sets.length === 2 && R.sets.every((x) => x.c1 === 0 && x.c2 === 0), J(LL.slice(1).filter((l, i) => l !== want[i])));
    const note = src("brain/FLY_GAIN_CEILING_WIP.md").replace(/\s+/g, " ");
    ok("the note's section 7 says it: the hash, the word, G3's margin, the flat win share", /## 7\. The result/.test(note) && note.includes("sha256 edc9949d0e630c4431350b12f1187edd22309ee738f1f4dcbb965ffc846b694d") &&
        /\*\*THE CORRECTION COSTS THE LIVES IT FINDS HOMED\*\*: on both sets/.test(note) && /\*\*G3's cost interval clears zero by 0\.0004\*\*/.test(note) && /\*\*The win share does not move with own home\*\*/.test(note));
    const a = C.flyCeiling("HOMEP", 1, 1, F, C.G3.slice(0, 2), null), b = C.flyCeiling("H16BYC", 12, 2, F, C.G4.slice(0, 1));
    const ra = RF.lines.find((r) => r.kind === "fly" && r.arm === "HOMEP" && r.s === 1 && r.set === 1), rb = RF.lines.find((r) => r.kind === "fly" && r.arm === "H16BYC" && r.s === 12 && r.set === 2);
    ok("!! FLOWN AGAIN TO THE BIT: HOMEP draw 1's first two lives of G3 and H16BYC draw 12's first of G4 are the committed homes, both ways", J([a.corr, a.own]) === J([ra.corr.slice(0, 2), ra.own.slice(0, 2)]) && J([b.corr, b.own]) === J([rb.corr.slice(0, 1), rb.own.slice(0, 1)]) &&
        a.weightsHash === ra.weightsHash && b.weightsHash === rb.weightsHash, J([a.corr, ra.corr.slice(0, 2), b.own, rb.own.slice(0, 1)]));
});

console.log(`\nflyGainCeiling-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
