// WebGLEngine/tools/ship/flyEscapeModelJump-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeModelJump-selfcheck.mjs      (seconds; IT NEVER RUNS THE ROUND -- before the verdict it flies only on its own lives and the audit lives, and reads no record of the round's)
//
// THE GATE OF ESCAPE ROUND 26 OF THIS SERIES (registered in brain/FLY_ESCAPE_MODEL_JUMP_WIP.md before tools/ship/flyEscapeModelJump.mjs and its command existed): where the published Giant Fiber model's
// lead in the take-off scene comes from.
//   1  THE ROUND'S NUMBERS   the lives (fresh, none an audit life), the kinds, the words, the pinned files of rounds 23 and 24; the registration says the same
//   2  THE LOOP              its score is the factory's audit score to the bit; it counts every tick away once, by the mover in sight at the tick's start; a fly always away and one never away;
//                            the committed flies fly from their weights to their committed scores
//   3  THE RECORDS           made here: K1-K3 longer, shorter and not told, a word on both rounds; the largest part; the broken sets refused; the lines
//   4  THE COMMAND           it is this round's; before the verdict no flight on the round's lives, no read of its records
// SABOTAGE LOG (2026-12-09, before any flight of the round; byte-safe runner, this gate alone), rows red: M1 ticks away with no mover dropped 2 | M2 a jump counted every tick away 1 | M3 the audit
//   lives 1 | M4 one round decides 1 | M5 K against the reflex 4 | M6 alpha 0.05 1 | M7 the audit rows unchecked 1 | M8 the weights unchecked 1 | M9 round 24's file unchecked 1 | M10 the largest part
//   the smallest 3 | M11 a fly flown untrained 1 | M12 the command writes over a file 1 | M13 an expectation moved 1 | M14 a round life flown before the verdict 1 | M15 the loop not in the take-off
//   scene 5. TWO WENT 0 RED AT FIRST: M6 (no planted case had a p between 0.01 and 0.05; now 32 of 48 above, p 0.029, must be CANNOT and 34 of 48 told) and M13 (the note check read only K1's
//   expectations; it now reads K1-K3 and the described one). Baseline first pass: the count of flights before the marker was written 8; there are 7. Restored, sha256 all identical.
//   SAID PLAINLY: section 2 prints the model fly's away ticks on the gate's own 12 lives (not the round's lives, and no trained fly's), so those were seen before the run.
// VERDICT SABOTAGE LOG (2026-12-09, after the one read) -- same runner, rows red: V1 the K2 word SHORTER in the note 1 | V2 the correction to section 4 not said 1 | V3 an expectation marked
//   otherwise 1 | V4 the row left open 1 | V5 the largest part the smallest 5 | V6 a re-flight from another fly 1 | V7 the whole round flown after the marker 1 | V8 the scene holds a jump 9 ticks 2.
//   None went 0 red. Restored, sha256 all identical.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as W from "./flyEscapeModelJump.mjs";
import { gfFly } from "./flyEscapeGfModel.mjs";
import { EscapeEnv, RULES, AWAY } from "../../brain/rl/escapeEnv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), sha = (b) => createHash("sha256").update(b).digest("hex");
const r23b = fs.readFileSync(path.join(ENG, W.C23.RESULTS)), tlb = fs.readFileSync(path.join(ENG, W.TL.RESULTS)), lin = (b) => b.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const r23 = lin(r23b), tl = lin(tlb), r23sha = sha(r23b), tlsha = sha(tlb), OWN = Object.freeze(Array.from({ length: 12 }, (_, k) => 5000001 + 7919 * k)), MAX = W.C23.RECIPE.maxSteps;
console.log("flyEscapeModelJump-selfcheck -- escape round 26 of this series (where the model's lead comes from): the numbers, the loop, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    const audit = new Set(W.C23.ROUND.AUDIT);
    ok("!! 400 fresh lives, 3000001 + 7919 k; none an audit life, none the gate's own", W.LIVES.length === 400 && W.LIVES.every((s, k) => s === 3000001 + 7919 * k) && W.LIVES.every((s) => !audit.has(s) && !OWN.includes(s)) && W.C23.ROUND.AUDIT.length === 200);
    ok("!! the kinds, alpha 0.01, the model (1.2 mV, 10 ms), the results file, the audit rows", J(W.KINDS) === J(["strike", "pass", "none"]) && W.ALPHA === 0.01 && W.MODEL.volts === 1.2 && W.MODEL.tick === 0.01 && W.RESULTS === "brain/flyEscapeModelJumpRound.jsonl" &&
        J(W.AUDIT_ROWS) === J([["model", 0, 0], ["reflex", 0, 0], ["fly", 23, 1001], ["fly", 24, 1301], ["fly", 24, 1348]]));
    ok("!! ROUNDS 23 AND 24's RESULTS FILES ARE THE COMMITTED ONES (sha256 a329675b... and 0879cb24...), and both trained in the take-off scene with the same episode length", r23sha === W.TL.C23_SHA256 && tlsha === W.TL_SHA256 &&
        W.C23.ROUND.TAKEOFF === true && W.TL.ROUND.TAKEOFF === true && W.TL.RECIPE.maxSteps === MAX && r23.filter((r) => r.kind === "draw").length === 48 && tl.filter((r) => r.kind === "draw").length === 48);
    ok("!! the words", J(W.WORDS.K1) === J(["THE TRAINED FLIES ARE AWAY LONGER THAN THE MODEL ON STRIKES", "THE TRAINED FLIES ARE AWAY SHORTER THAN THE MODEL ON STRIKES", "CANNOT BE TOLD"]) &&
        J(W.WORDS.K2) === J(["THE TRAINED FLIES ARE AWAY LONGER THAN THE MODEL ON PASSES", "THE TRAINED FLIES ARE AWAY SHORTER THAN THE MODEL ON PASSES", "CANNOT BE TOLD"]) &&
        J(W.WORDS.K3) === J(["THE TRAINED FLIES ARE AWAY LONGER THAN THE MODEL WITH NO MOVER", "THE TRAINED FLIES ARE AWAY SHORTER THAN THE MODEL WITH NO MOVER", "CANNOT BE TOLD"]));
    const note = src("brain/FLY_ESCAPE_MODEL_JUMP_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the dropped part, the kinds, the lives, the tests, the expectations", /The first cannot be done as said/.test(note) && /\*\*strike\*\*, \*\*pass\*\*, or \*\*none\*\* \(no mover\)/.test(note) && /400 fresh lives, 3000001 \+ 7919 k for k = 0 to 399/.test(note) &&
        /a word needs the same word on both/.test(note) && /\* K1 LONGER on both: 55\. SHORTER: 15\. CANNOT: 30\. \* K2 LONGER on both: 60\. \* K3 LONGER on both: 45\./.test(note) && /The largest part: passes 45, strikes 35, no mover 20\. \* Described: the model jumps at a nearer strike than the trained flies: 65\./.test(note) && note.includes(W.RESULTS));
});

console.log("\n2. THE LOOP (the gate's own 12 lives and the audit lives)");
section(() => {
    const model = () => gfFly(1.2, 0.01), f23 = W.flyOf(23, 1001, r23);
    ok("!! ITS SCORE IS THE FACTORY'S AUDIT SCORE TO THE BIT: the model, the reflex and round 23's draw 1001 on the gate's lives", [model, () => RULES.reflex, () => f23.act].every((mk) => W.flightOf(mk(), OWN).score === W.C23.ROUND.auditScore(mk(), OWN).score));
    // An independent count: every tick away, and every tick, by the mover in sight at its start.
    const count = (act, seeds) => { const env = new EscapeEnv({ maxSteps: MAX, takeoff: true }); let away = 0, ticks = 0, strikeT = 0; for (const s of seeds) { let o = env.reset(s), done = false;
        while (!done) { const k = env.mover?.kind; const r = env.step(act(o)); o = r.obs; done = r.done; ticks++; if (env.away > 0) { away++; if (k === "strike") strikeT++; } } } return { away: away / seeds.length, strike: strikeT / seeds.length, ticks: ticks / seeds.length }; };
    const m = W.flightOf(model(), OWN), c = count(model(), OWN), sumAway = W.KINDS.reduce((s, k) => s + m.away[k], 0);
    ok("!! EVERY TICK AWAY IS COUNTED ONCE, under the mover in sight at its start (the model on the gate's lives: the kinds sum to an independent count)", Math.abs(sumAway - c.away) < 1e-9 && Math.abs(m.away.strike - c.strike) < 1e-9 && c.away > 0 && m.jumps.strike > 0, J([sumAway, c.away, m.away]));
    const always = W.flightOf(() => [1], OWN), never = W.flightOf(() => [-1], OWN);
    ok("!! A FLY ALWAYS AWAY is away every tick of every life (" + MAX + ") with one jump a life, on the first tick (no mover in sight); A FLY NEVER AWAY is away no tick and never jumps", Math.abs(W.KINDS.reduce((s, k) => s + always.away[k], 0) - MAX) < 1e-9 &&
        always.jumps.none === 1 && always.jumps.strike === 0 && always.jumps.pass === 0 && always.caught === 0 && W.KINDS.every((k) => never.away[k] === 0 && never.jumps[k] === 0) && never.dist === null, J([always.away, always.jumps]));
    ok("!! a jump on a strike records the strike's distance (the model on the gate's lives: a finite distance above the catch radius's 0)", Number.isFinite(m.dist) && m.dist > 0, String(m.dist));
    const AU = W.C23.ROUND.AUDIT, fl23 = r23.find((r) => r.kind === "floors");
    const rows = [[W.flightOf(model(), AU).score, fl23.model.score], [W.flightOf(RULES.reflex, AU).score, fl23.reflex.score], ...[[23, 1001, r23], [24, 1301, tl], [24, 1348, tl]].map(([r, s, L]) => { const f = W.flyOf(r, s, L); return [W.flightOf(f.act, AU).score, f.rec.score]; })];
    ok("!! THE COMMITTED FLIES FLY FROM THEIR WEIGHTS TO THEIR COMMITTED SCORES on the audit lives, and the model and the reflex to round 23's floors (the five audit rows, to the bit)", rows.every(([a, b]) => a === b), J(rows));
    let refused = false; try { W.flyOf(24, 1001, tl); } catch { refused = true; }
    ok("!! a fly of no committed draw is refused", refused);
});

console.log("\n3. THE RECORDS (made here)");
const fl = (away, extra = {}) => ({ score: 0.9, caught: 0, lives: 400, away, jumps: { strike: 0.5, pass: 0.2, none: 0 }, strikes: 2, passes: 3, dist: 4, ...extra });
const AUD = Object.freeze({ kind: "audit", rows: W.AUDIT_ROWS.map(([w]) => ({ who: w, loop: 0.9, committed: 0.9 })) });
function planted(f) {
    const out = [AUD, { kind: "model", ...fl({ strike: 5, pass: 2, none: 1 }) }, { kind: "reflex", ...fl({ strike: 6, pass: 6, none: 1 }) }];
    for (const [rn, R, L] of [[23, W.C23, r23], [24, W.TL, tl]]) for (const s of R.DRAWS) out.push({ kind: "fly", round: rn, s, weightsHash: L.find((x) => x.kind === "draw" && x.s === s).weightsHash, ...fl(f(rn, s)) });
    out.push({ ...out.find((r) => r.kind === "fly" && r.round === 24 && r.s === 1301), kind: "recheck" });
    return out;
}
const read = (L, a = r23sha, b = tlsha) => W.reading(L, r23, a, tl, b);
section(() => {
    const w = (s) => 0.01 * Math.sin(s);
    const R1 = read(planted((rn, s) => ({ strike: 5.5 + w(s), pass: 4 + w(s), none: 1 + w(s) })));
    ok("!! longer on strikes and passes on both rounds, level with no mover: K1 and K2 LONGER, K3 CANNOT (48 ties, against the claim); the largest part passes", R1.checks.length === 0 && R1.K.K1.word === 0 && R1.K.K2.word === 0 && R1.K.K3.word === 2 && R1.largest === "pass" && Math.abs(R1.share.pass - 0.8) < 0.01, J([R1.checks.slice(0, 2), R1.largest, R1.share]));
    const R2 = read(planted((rn, s) => ({ strike: 4 + w(s), pass: 1 + w(s), none: 1.5 + w(s) })));
    ok("!! shorter on strikes and passes, longer with no mover: K1 and K2 SHORTER, K3 LONGER; the largest part none (the only part above 0)", R2.K.K1.word === 1 && R2.K.K2.word === 1 && R2.K.K3.word === 0 && R2.largest === "none");
    const R3 = read(planted((rn, s) => ({ strike: (rn === 23 ? 5.5 : 4.5) + w(s), pass: 2.5 + w(s), none: 1 + w(s) })));
    ok("!! A WORD NEEDS BOTH ROUNDS: longer on strikes for round 23 and shorter for round 24 is CANNOT", R3.K.K1.by[0].word === 0 && R3.K.K1.by[1].word === 1 && R3.K.K1.word === 2 && R3.K.K2.word === 0);
    const R4 = read(planted((rn, s) => ({ strike: 5 + (s % 2 ? 0.1 : -0.1) * (s % 4 === 1 ? 1 : 1) + (s % 7 === 0 ? 0.2 : 0), pass: 2, none: 1 })));
    ok("!! THE SIGN TEST IS AGAINST THE MODEL'S OWN NUMBER, PER FLY: about half above and half below is CANNOT", R4.K.K1.by.every((t) => t.word === 2 && t.above > 10 && t.below > 10));
    const k0 = (rn, s) => s - (rn === 23 ? 1001 : 1301), at = (cut) => read(planted((rn, s) => ({ strike: 5, pass: 2 + (k0(rn, s) < cut ? 0.1 : -0.1), none: 1 })));
    const a32 = at(32), a34 = at(34);
    ok("!! AT 0.01: 32 of 48 flies above the model and 16 below is not told (p 0.029), 34 to 14 is (p 0.0055)", a32.K.K2.by.every((t) => t.above === 32 && t.word === 2) && a32.K.K2.word === 2 && a34.K.K2.by.every((t) => t.above === 34 && t.word === 0) && a34.K.K2.word === 0);
    const good = planted((rn, s) => ({ strike: 5.5 + w(s), pass: 4, none: 1 })), broke = [["round 23's file not the committed one", read(good, "x")], ["round 24's file not the committed one", read(good, r23sha, "y")],
        ["a fly missing", read(good.filter((r) => !(r.kind === "fly" && r.round === 23 && r.s === 1017)))], ["a fly twice", read([...good, good[10]])], ["another fly's weights", read(good.map((r) => (r.kind === "fly" && r.round === 24 && r.s === 1320 ? { ...r, weightsHash: "z" } : r)))],
        ["a flight on 399 lives", read(good.map((r) => (r.kind === "fly" && r.round === 24 && r.s === 1330 ? { ...r, lives: 399 } : r)))], ["a flight without a kind's ticks", read(good.map((r) => (r.kind === "fly" && r.round === 23 && r.s === 1030 ? { ...r, away: { strike: 1, pass: 1 } } : r)))],
        ["the model twice", read([...good, good[1]])], ["no reflex", read(good.filter((r) => r.kind !== "reflex"))], ["an audit row off", read(good.map((r) => (r.kind === "audit" ? { ...r, rows: r.rows.map((x, i) => (i === 2 ? { ...x, loop: 0.8 } : x)) } : r)))],
        ["the recheck another", read(good.map((r) => (r.kind === "recheck" ? { ...r, score: 0.1 } : r)))], ["a fly of another draw", read([...good.filter((r) => !(r.kind === "fly" && r.round === 23 && r.s === 1048)), { ...good[5], s: 1049 }])], ["a record of no kind", read([...good, { kind: "x" }])]];
    ok("!! each of 13 broken record sets is refused by name, and nothing is weighed", broke.every(([, x]) => x.checks.length > 0 && x.K === null), J(broke.filter(([, x]) => !x.checks.length).map(([n]) => n)));
    const L = W.readingLines(R1);
    ok("readingLines prints the checks, the four groups, K1-K3 on each round with their words, the no-correction line and the gap by kind", L.length === 1 + 1 + 4 + 9 + 1 + 1 && L.includes("  " + W.WORDS.K1[0]) && L.includes("  CANNOT BE TOLD") && /the largest part: pass$/.test(L.at(-1)) && /^round 23 /.test(L[2]) && /^model /.test(L[4]));
});

console.log("\n4. THE COMMAND");
section(() => {
    ok("!! the command's words: run, read -- and others are not words", J(W.parseArgs(["run"])) === J({ cmd: "run" }) && J(W.parseArgs(["read"])) === J({ cmd: "read" }) && [["run", "x"], ["job"], [], ["bogus"]].every((a) => W.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeModelJump.mjs");
    ok("!! the command is this round's: runAll on the committed files, written once and never over a file that is there, read with both files' hashes, no score printed", /FP\.runAll\(r23, tl\)/.test(c) && /fs\.existsSync\(FILE\)\) \{ console\.error\(`\$\{FP\.RESULTS\} is there already/.test(c) &&
        /FP\.reading\(linesIn\(fs\.readFileSync\(FILE\)\), r23, sha\(r23b\), tl, sha\(tlb\)\)/.test(c) && /import \* as FP from "\.\/flyEscapeModelJump\.mjs"/.test(c) && /no score is printed/.test(c));
    ok("runAll flies every registered flight on the round's lives: the audit rows, the model, the reflex, both rounds' draws and round 24's first draw again", /out\.push\(\{ kind: "audit", rows \}\)/.test(src("tools/ship/flyEscapeModelJump.mjs")) && /for \(const \[r, R\] of \[\[23, C23\], \[24, TL\]\]\) for \(const s of R\.DRAWS\)/.test(src("tools/ship/flyEscapeModelJump.mjs")));
    const me = src("tools/ship/flyEscapeModelJump-selfcheck.mjs"), parts = me.split("// ==" + "= THE VERDICT"), pre = parts[0].replace(/\/\/.*$/gm, "");
    ok("!! BEFORE THE VERDICT THIS GATE FLIES ONLY ITS OWN AND THE AUDIT LIVES (no flight on W.LIVES, no runAll), READS NO RECORD OF THE ROUND'S, and starts no process", parts.length === 2 && !/flightOf\([^;]*W\.LIVES|W\.runAll\(|path\.join\(ENG, W\.RESULTS\)/.test(pre) &&
        (pre.match(/W\.flightOf\(/g) || []).length === 7 && !/import[^;]*child_process/.test(me));
});

// === THE VERDICT (brain/FLY_ESCAPE_MODEL_JUMP_WIP.md section 6): the only flights on the round's lives and reads of its records are below this line
console.log("\n5. THE VERDICT (the whole results file was committed at 81fba700f before it was read, and is read here from the file; three flights flown again on the round's lives, seconds)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, W.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = W.reading(lines, r23, r23sha, tl, tlsha);
    ok("!! the results file is the one the run wrote: 100 records, sha256 45798677f08c4d6e...", lines.length === 100 && sha(bytes) === "45798677f08c4d6e4dd4b0e9eb895f8086a3fe956bea7baa639bb3bc132258d0");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && J(W.readingLines(R).slice(1)) === J([
        "group      score   caught  away a life: strike  pass    none     jumps a life: strike  pass    none     strikes passes  distance at a strike jump",
        "round 23   0.9378     0    2.5720  1.0093  16.3333   2.4371  0.0000  0.0000   2.5720  1.9545  8.9148",
        "round 24   0.9333     0    2.7954  0.6897  17.8496   2.6591  0.0000  0.0000   2.7954  2.0916  11.4914",
        "model      0.9558     0    1.9100  0.0750  12.1575   1.8125  0.0000  0.0000   1.9100  1.6000  1.4079",
        "reflex     0.9191     0    3.0050  3.6900  19.1900   2.8625  0.0000  0.0000   3.0050  2.2150  13.4538",
        "K1 (round 23's flies against the model, away on strikes): 48 above, 0 below, 0 equal; exact two-sided p 7.105e-15 LONGER",
        "K1 (round 24's flies against the model, away on strikes): 47 above, 1 below, 0 equal; exact two-sided p 3.482e-13 LONGER",
        "  THE TRAINED FLIES ARE AWAY LONGER THAN THE MODEL ON STRIKES",
        "K2 (round 23's flies against the model, away on passs): 48 above, 0 below, 0 equal; exact two-sided p 7.105e-15 LONGER",
        "K2 (round 24's flies against the model, away on passs): 48 above, 0 below, 0 equal; exact two-sided p 7.105e-15 LONGER",
        "  THE TRAINED FLIES ARE AWAY LONGER THAN THE MODEL ON PASSES",
        "K3 (round 23's flies against the model, away with no mover): 48 above, 0 below, 0 equal; exact two-sided p 7.105e-15 LONGER",
        "K3 (round 24's flies against the model, away with no mover): 48 above, 0 below, 0 equal; exact two-sided p 7.105e-15 LONGER",
        "  THE TRAINED FLIES ARE AWAY LONGER THAN THE MODEL WITH NO MOVER",
        "  (three questions at alpha 0.01 each, a word on both rounds, no correction across them)",
        "the gap in ticks away a life, all 96 trained flies less the model: strike 0.7737 (11.9%), pass 0.7745 (11.9%), none 4.9340 (76.1%); total 6.4821; the largest part: none"]), J(W.readingLines(R).slice(1, 3)));
    ok("!! *** K1, K2, K3: THE TRAINED FLIES ARE AWAY LONGER THAN THE MODEL ON STRIKES, ON PASSES AND WITH NO MOVER (both rounds) *** -- *** THE LARGEST PART: NO MOVER (76.1%) ***", ["K1", "K2", "K3"].every((q) => R.K[q].word === 0 && R.K[q].by.every((t) => t.word === 0)) && R.largest === "none");
    const g = R.groups, per = (x) => (x.away.strike + x.away.pass + x.away.none) / x.jumps.strike;
    ok("!! DESCRIBED, AS SECTION 6 READS IT: away on strikes equals strikes a life in every group; no jump with a pass or nothing in sight; about 8 ticks away a jump for every group (7.80, 8.17, 8.02); the trained flies jump more often and at a farther strike", Object.values(g).every((x) => Math.abs(x.away.strike - x.strikes) < 1e-12 && x.jumps.pass === 0 && x.jumps.none === 0) &&
        J([per(g.model), per(g["round 23"]), per(g["round 24"])].map((x) => x.toFixed(2))) === J(["7.80", "8.17", "8.02"]) && g["round 23"].jumps.strike > g.model.jumps.strike && g["round 24"].jumps.strike > g.model.jumps.strike && g["round 23"].dist > 5 * g.model.dist);
    const again = (rec, act) => J({ kind: rec.kind, ...(rec.round ? { round: rec.round, s: rec.s, weightsHash: rec.weightsHash } : {}), ...W.flightOf(act, W.LIVES) }) === J(rec);
    const m = lines.find((r) => r.kind === "model"), f1 = lines.find((r) => r.kind === "fly" && r.round === 23 && r.s === 1001), f2 = lines.find((r) => r.kind === "fly" && r.round === 24 && r.s === 1348);
    ok("!! FLOWN AGAIN AFTER THE READING: the model, round 23's draw 1001 and round 24's draw 1348 give their records again on the 400 lives, to the bit", again(m, gfFly(1.2, 0.01)) && again(f1, W.flyOf(23, 1001, r23).act) && again(f2, W.flyOf(24, 1348, tl).act));
    const note = src("brain/FLY_ESCAPE_MODEL_JUMP_WIP.md"), flat = note.replace(/\s+/g, " "), res = flat.slice(flat.indexOf("## 6. The result"));
    ok("the registration's RESULT SECTION (section 6) carries the three words, the commit, the largest part, the correction to section 4 said as read after seeing, every expectation against what came",
        /## 6\. The result/.test(note) && ["K1", "K2", "K3"].every((q) => res.includes(`\`${W.WORDS[q][0]}\``)) && /81fba700f/.test(res) && /\*\*No mover\.\*\*/.test(res) && /\*\*That was wrong, and the table shows why\*\*; this reading was made after seeing the numbers, and is not tested/.test(res) &&
        /K1 LONGER \(55\): \*\*came\*\*\. K2 LONGER \(60\): \*\*came\*\*\. K3 LONGER \(45\): \*\*came\*\*\. The largest part passes \(45\): \*\*did not come\*\*; strikes \(35\): \*\*did not come\*\*; no mover \(20\): \*\*came\*\*/.test(res) && /at a nearer strike \(65\): \*\*came\*\*/.test(res));
    const row = src("tools/ship/nextRounds.mjs").split('id: "fly-escape-model-jump"')[1].split("},")[0];
    ok("the backlog row is DONE and names section 6, the words and the late jump", /blocker: "DONE -- read 2026-12-09 \(brain\/FLY_ESCAPE_MODEL_JUMP_WIP\.md section 6\): the trained flies are away LONGER[^"]*The model's lead is its late jump"/.test(row));
    const post = src("tools/ship/flyEscapeModelJump-selfcheck.mjs").split("// ==" + "= THE VERDICT")[1];
    ok("!! after the marker the gate flies only the three re-flights and starts nothing else", (post.match(/W\.flightOf\(/g) || []).length === 1 && !/W\.runAll\(/.test(post));
});
console.log(`\nflyEscapeModelJump-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
