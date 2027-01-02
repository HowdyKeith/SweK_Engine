// WebGLEngine/tools/ship/flyEscapeStalk-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// GATE for escape round 42 of this series (tools/ship/flyEscapeStalk.mjs, tools/ship/takeFlyEscapeStalk.mjs; the note is brain/FLY_ESCAPE_STALK_WIP.md): round 40's flies at round 41's strikes and three slower ones.
// Before the verdict it flies none on the round's lives and reads no record of the round.
// ADJACENT GATES READ BEFORE WRITING: flyEscapePounce-selfcheck (the strike that stops, how a strike's end is told), flyEscapeEvery-selfcheck (round 40's flies and settings).
// SABOTAGES 2027-01-01, before the run (23, each in a scratch worktree; UNBROKEN 0 red before and after; the count is the rows turned red): T1 the slow creep at 0.1 (5); T2 it stops at 1.6 (5); T3 a life of 160 ticks
//   for all (6); T4 the held fly with the open eye (1); T5 the new fly before its finer steps (2); T6 the old model for the wide one (1); T7 the trained fly for the shown one (1); T8 another base (2); T9 Q4 at the
//   creep alone (3); T10 fewer and more changed over (4); T11 alpha 0.05 (2); the page's rule: T12 at two in ten (2), T13 without Q4 (1), T14 asking FEWER (1), T15 at another strike (1); T16 another round 40 file let
//   in (2); T17 the lives, T18 the second draw, T19 the strikes not held (1 each); T20 a strike need not be accounted for (1); T21 the command prints a count (1); T22 a word, T23 the rule of the registration (1, 1).
//   The verdict's (5; UNBROKEN 0): V1 a record gone (3); V2 a word of the result (1); V3 the note says it goes on the page (1); V4 the page takes the new fly (1); V5 draw 9's fly flown again at another strike (1).
// SABOTAGES 2027-01-01, for the three helpers round 43 takes (4, the same way): Z1 another file let in (3); Z2 a flight's lives unread (2); Z3 the strikes not summed (2); Z4 a strike named wrong (3).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeStalk.mjs";
import { gfFly } from "./flyEscapeGfModel.mjs";
import { unpackWeights } from "../../brain/voxelHomeShow.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";
import { EscapeEnv, CATCH } from "../../brain/rl/escapeEnv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), near = (a, b, e = 1e-9) => Math.abs(a - b) < e, throws = (f) => { try { f(); return false; } catch { return true; } }, sha = (b) => createHash("sha256").update(b).digest("hex");
const files = C.filesOf((p) => fs.readFileSync(path.join(ENG, p)), sha), SP = C.EV.SP, PO = C.PO;
const WANT = [[0.3, null, 0, 160], ...[1.6, 2, 2.4, 2.8, 3.2, 3.6, 4, 4.4].map((a) => [0.3, a, 10, 160]), [0.3, 2.8, 0, 160], [0.15, 1.8, 0, 640], [0.05, 1.8, 0, 640], [0.05, null, 0, 640]];

console.log("flyEscapeStalk-selfcheck -- the flies trained at every speed at a strike that creeps, stops and pounces: the numbers, the flights, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the thirteen strikes: round 41's ten, and a creep of 0.15 and one of 0.05 to 1.8 with a dash at once, and 0.05 to the end, on lives of 640 ticks", J(C.STRIKES.map((s) => [s.creep, s.at, s.wait, s.ticks])) === J(WANT) && C.LONG === 640 && J([C.CLOSE, C.CREEPDASH, C.SLOWDASH, C.SLOW]) === "[1,10,11,12]" && PO.DASH === 1.2);
    const looks = (at) => { let d = at, n = 0; while ((d -= 1.2) >= CATCH) n++; return n; }; ok("!! a dash from 1.6 and from 1.8 lands before the fly looks again, and none of the other stops does", looks(1.6) === 0 && looks(1.8) === 0 && [2, 2.4, 2.8, 3.2, 3.6, 4, 4.4].every((a) => looks(a) > 0));
    const all = new Set(C.KS.flatMap((k) => [...C.livesOf(k)])), old = C.KS.flatMap((k) => [...PO.livesOf(k), ...[0, 1, 2, 3].flatMap((i) => [...C.EV.livesOf(k, i), ...SP.livesOf(k, i)])]);
    ok("!! each draw has 250 lives of its own, mixed, base 2,050,000,000 + 10,000 k, none of them one of rounds 39 to 41", J([...C.livesOf(5)]) === J([...mixedLives(2050050000, 250)]) && C.LIVES === 250 && C.LIVES_BASE === 2050000000 && C.LIVES_STEP === 10000 && all.size === 16000 && old.every((x) => !all.has(x)) && C.KS === C.EV.KS && C.KS.length === 64);
    ok("!! seven ways and six questions, each a way against a way at one strike, by lives lost", J(C.WAYS) === J(["HELD2", "MODELOPEN", "OPEN2", "SHOWN", "WIDE2", "MODELWIDE", "RULEWIDE"]) && C.ALPHA === 0.01 && J(C.ASKED) === J({ Q1: ["WIDE2", "OPEN2", 1], Q2: ["WIDE2", "HELD2", 1], Q3: ["WIDE2", "RULEWIDE", 1], Q4: ["WIDE2", "HELD2", 11], Q5: ["WIDE2", "MODELWIDE", 11], Q6: ["WIDE2", "HELD2", 12] }));
    const reg = src("brain/FLY_ESCAPE_STALK_WIP.md").split("## 7. ")[0], W = Object.values(C.WORDS).flat(), rows = Object.entries(C.WORDS).every(([q, w]) => { const r = reg.split("\n").find((l) => l.startsWith(`| ${q} |`)); const at = w.map((x) => r.indexOf("`" + x + "`")); return r.includes(`${C.ASKED[q][0]} against ${C.ASKED[q][1]},`) && at[0] > 0 && at[0] < at[1] && at[1] < at[2] && /FEWER/.test(w[0]) && /MORE/.test(w[1]) && /CANNOT/.test(w[2]); });
    ok("!! the words are the registration's, all eighteen, each in its own question's row and in its order", rows && W.length === 18 && new Set(W).size === 18);
    const flat = reg.replace(/\s+/g, " "), need = ["mixedLives(2,050,000,000 + 10,000 k, 250)", "exact sign test is over the 64 draws, ties left out, two-sided, on lives lost", "Six tests at 0.01 each, no correction across them", "draw 1 done a second time the same to the bit", "**Nothing is trained.**", "fewer than one in ten of the strikes met at the pounce from 1.6, all draws together, and Q4 does not say that it loses more", "`" + C.PAGE.holds + "`", "`" + C.PAGE.not + "`", "1.5 mV and 40 ms", "the rate reads 2.5", "does not hold up 88", "`" + C.RESULTS + "`"];
    ok("!! the registration says the lives, the tests, the checks, the page's rule and the settings", need.every((x) => flat.includes(x)) && C.PAGE.share === 0.1, need.filter((x) => !flat.includes(x)).join("; "));
});

console.log("\n2. THE FLIES AND THE FLIGHTS (on other lives)");
section(() => {
    const L = Array.from({ length: 16 }, (_, n) => 84000001 + 7919 * n), k = 9 /* draw 7's fly learned the hand rule's own rate, 2.49 to 2.52, and flies as it does */, X = C.fliesOf(k, files), E = SP.fliesOf(k, files), w40 = files.r40.find((r) => r.kind === "finer" && r.k === k), obs = (a, b) => { const o = new Float32Array(14); Object.assign(o, { 0: 1, 1: a, 2: b, 9: 1, 10: 0.5 }); return o; };
    ok("!! the file of round 40 is the one its verdict holds, and a draw's new fly is its finer one", files.r40sha === C.R40_SHA256 && src("tools/ship/flyEscapeEvery-selfcheck.mjs").includes(C.R40_SHA256) && X.hashes.WIDE2 === w40.weightsHash && J(X.hashes) === J({ HELD2: E.hashes.HELD2, OPEN2: E.hashes.OPEN2, SHOWN: E.hashes.SHOWN, WIDE2: w40.weightsHash }));
    const net = () => { const p = SP.OE.ROUND.policyOf("NOSTART", w40.s); p.setParams(unpackWeights(w40.weights)); return (o) => p.act(o); }, acts = { HELD2: E.acts.HELD2, MODELOPEN: () => gfFly(2.3, 0.02), OPEN2: E.acts.OPEN2, SHOWN: E.acts.SHOWN, WIDE2: net, MODELWIDE: () => gfFly(1.5, 0.04), RULEWIDE: () => (o) => [o[0] > 0 && o[2] >= 2.5 ? 1 : -1] };
    const d = C.drawJob(k, files, { lives: L }), want = Object.fromEntries(C.WAYS.map((w) => [w, WANT.map(([creep, at, wait, maxSteps]) => PO.flown(acts[w](), L, { near: true, ...(w === "HELD2" ? {} : { open: true }), maxSteps, speeds: [creep, creep], ...(at === null ? {} : { pounce: { at, wait, dash: 1.2 } }) }))]));
    ok("!! *** EACH WAY IS THE FLY AND THE EYE IT SAYS, AT EACH OF THE THIRTEEN STRIKES, ON THE SAME LIVES ***, worked out here; the seven are seven", J(d.flights) === J(want) && new Set(C.WAYS.map((w) => J(want[w]))).size === 7, C.WAYS.filter((w) => J(d.flights[w]) !== J(want[w])).join());
    ok("!! a draw's record says what it was made of", d.kind === "draw" && d.k === 9 && J(d.flies) === J(X.hashes) && J([d.modelOpen, d.modelWide, d.rate, d.dash, d.strikes]) === J([{ volts: 2.3, tick: 0.02 }, { volts: 1.5, tick: 0.04 }, 2.5, 1.2, WANT]) && d.lives.n === 16);
    const sit = PO.flown(() => [-1], L, C.sceneOf("WIDE2", C.STRIKES[11])), short = PO.flown(() => [-1], L, { ...C.sceneOf("WIDE2", C.STRIKES[11]), maxSteps: 160 }); ok("!! a life of 640 ticks is long enough for the slowest strike, and one of 160 is not: a fly that sits is caught by the one and never met by the other", sit.lost > 8 && sit.lost === sit.met && short.met === 0, J([sit.lost, sit.met, short.met]));
    const t = ["WIDE2", "OPEN2", "HELD2"].every((w) => [[1, 2], [0.4, 0.1]].every(([a, b]) => { const o = obs(a, b), u = obs(a, b); u[10] = 0.9; return X.acts[w]()(o)[0] === X.acts[w]()(u)[0]; })); ok("!! the flies are not told the time: another tick of a life, the same answer", t);
    const e = new EscapeEnv({ takeoff: true, ...C.sceneOf("WIDE2", C.STRIKES[11]) }); let dashes = []; for (const s of L) { let r = { done: false }, was = null; e.reset(s); while (!r.done) { const m = e.mover, d0 = m ? Math.hypot(m.x - e.x, m.z - e.z) : null; r = e.step([-1]); if (m?.kind === "strike" && m.dash && e.caught) dashes.push(d0); } } ok("the slow strike dashes from 1.8 and not from nearer", dashes.length > 8 && dashes.every((d) => near(d, 1.8)), J(dashes.slice(0, 3)));
    const other = ["r35sha", "r36sha", "r38sha", "r40sha"]; ok("!! a job with another round's file is refused; a gate's shortcut is not what the round uses", [...other.map((x) => ({ ...files, [x]: "0" })), null].every((f) => throws(() => C.drawJob(k, f, { lives: L.slice(0, 1) }))) && /export function drawJob\(k, files, \{ lives = livesOf\(k\) \} = \{\}\)/.test(src("tools/ship/flyEscapeStalk.mjs")));
});

console.log("\n3. THE RECORDS (made here)");
const markOf = (x) => ({ n: x.length, key: x.reduce((a, y) => (Math.imul(a, 31) + y) >>> 0, 7) }), OWN = Object.fromEntries(C.KS.map((k) => [k, markOf(mixedLives(2050000000 + 10000 * k, 250))])), FLY = Object.fromEntries(C.KS.map((k) => [k, C.fliesOf(k, files).hashes]));
function planted(lost) {
    const one = (n) => ({ lives: 250, lost: n, met: 300, ends: { caught: n, crept: 30, stood: 20, dashed: 247 - n, away: 2, late: 1 }, dist: 2, score: 0.9, pass: 5 });
    const out = C.KS.map((k, n) => ({ kind: "draw", k, flies: FLY[k], modelOpen: { volts: 2.3, tick: 0.02 }, modelWide: { volts: 1.5, tick: 0.04 }, rate: 2.5, dash: 1.2, strikes: WANT, lives: OWN[k], flights: Object.fromEntries(C.WAYS.map((w) => [w, WANT.map((_, i) => one(lost(w, i, n)))])) }));
    return [...out, { ...out[0], kind: "redraw" }];
}
section(() => {
    const Q = Object.keys(C.ASKED), rd = (f) => C.reading(planted(f), files);
    const cells = C.WAYS.flatMap((w) => WANT.map((_, i) => [w, i])), only = cells.filter(([w, i]) => { const R = rd((x, j) => (x === w && j === i ? 9 : 4)); return !Object.entries(C.ASKED).every(([q, [a, b, p]]) => { const inA = a === w && p === i, inB = b === w && p === i; return R.tests[q].i === (inA ? 1 : inB ? 0 : 2) && R.tests[q].word === C.WORDS[q][R.tests[q].i] && (inA || inB || R.tests[q].ties === 64); }); });
    ok("!! *** EACH QUESTION READS ITS OWN TWO WAYS AT ITS OWN STRIKE ***: one way at one strike losing more turns the questions it is in and no other, for all 91", only.length === 0 && cells.length === 91, J(only));
    const edge = (m) => rd((w, i, n) => (w === "WIDE2" && i === 1 ? (n < m ? 4 : 6) : 5)).tests.Q1; ok("!! alpha 0.01, two-sided: 43 of 64 is told, 42 is not; 21 and 22 the same the other way", edge(43).i === 0 && edge(42).i === 2 && edge(21).i === 1 && edge(22).i === 2 && near(edge(43).p, 0.0081469, 1e-6));
    const rule = (close, slow) => { const R = rd((w, i) => (w === "WIDE2" && i === 1 ? close : w === "WIDE2" && i === 11 ? slow : 4)); return [R.holds, R.page]; }, yes = [true, C.PAGE.holds], no = [false, C.PAGE.not];
    ok("!! *** THE PAGE'S RULE ***: under one in ten at the pounce from 1.6 and not more than the hardest at the slow creep; 29 of 300 holds and 30 does not; fewer or as many at the slow creep holds and more does not", J(rule(29, 4)) === J(yes) && J(rule(30, 4)) === J(no) && J(rule(29, 3)) === J(yes) && J(rule(29, 5)) === J(no) && J(rule(0, 200)) === J(no));
    const half = rd((w, i, n) => (w === "HELD2" && i === 11 && n % 2 ? 6 : 0)), x = half.ways.HELD2[11], L = C.readingLines(half), F = C.readingLines(C.reading([], files));
    ok("!! described: lives lost, strikes met, the share, the draws that lost one, and where it jumped, summed over the draws", x.lost === 192 && x.met === 19200 && near(x.share, 0.01) && x.losing === 32 && J(x.ends) === J({ caught: 192, crept: 1920, stood: 1280, dashed: 64 * 247 - 192, away: 128, late: 64 }), J(x));
    ok("!! readingLines prints the checks, six questions and their words, the page's rule, then seven ways at thirteen strikes; a failed check is the first line", L.length === 1 + 12 + 2 + 91 && Q.every((q, i) => L[1 + 2 * i].startsWith(q + ", ") && L[2 + 2 * i].trim() === half.tests[q].word) && L[13] === "the page's rule: " + C.PAGE.holds && L[15 + 11] === `  HELD2     0.05 to 1.8, stands 0  192 of 19200 (1.00%); 32; 1920, 1280, ${64 * 247 - 192}` && L[7].includes("WIDE2 against HELD2 at 0.05 to 1.8, stands 0, lives lost: fewer on 32, more on 0, equal on 32") && /^A CHECK FAILED/.test(F[0]) && F.length > 1, L[26] + " | " + L[7]);
    const good = planted((w, i, n) => n % 3), on = (k, f) => good.map((r) => (r.kind === "draw" && r.k === k ? f(r) : r)), fly = (r, w, i, y) => ({ ...r, flights: { ...r.flights, [w]: r.flights[w].map((f, j) => (j === i ? { ...f, ...y } : f)) } }), E = good[4].flights.WIDE2[2].ends;
    const broke = [["a draw missing", good.filter((r) => !(r.kind === "draw" && r.k === 5))], ["a draw twice", [...good, good.find((r) => r.k === 5)]], ["a draw not registered", [...good, { ...good[4], k: 12 }]], ["another kind", [...good, { kind: "try", k: 1 }]], ["nothing at all", []], ["no second draw", good.filter((r) => r.kind !== "redraw")], ["the second draw twice", [...good, good.at(-1)]], ["the second draw another", good.map((r) => (r.kind === "redraw" ? fly(r, "WIDE2", 3, { score: 0.8 }) : r))],
        ...["HELD2", "OPEN2", "SHOWN", "WIDE2"].map((w) => [`another ${w}`, on(5, (r) => ({ ...r, flies: { ...r.flies, [w]: "x" } }))]), ["another open model", on(5, (r) => ({ ...r, modelOpen: { volts: 1.2, tick: 0.01 } }))], ["another wide model", on(5, (r) => ({ ...r, modelWide: { volts: 1.4, tick: 0.04 } }))], ["another rate", on(5, (r) => ({ ...r, rate: 2 }))], ["another dash", on(5, (r) => ({ ...r, dash: 1 }))], ["another stop", on(5, (r) => ({ ...r, strikes: r.strikes.map((s, i) => (i === 3 ? [0.3, 2.5, 10, 160] : s)) }))],
        ["another draw's lives", on(5, (r) => ({ ...r, lives: OWN[6] }))], ["a way missing", on(5, (r) => ({ ...r, flights: Object.fromEntries(Object.entries(r.flights).slice(1)) }))], ["a strike missing", on(5, (r) => ({ ...r, flights: { ...r.flights, SHOWN: r.flights.SHOWN.slice(1) } }))], ["fewer lives", on(5, (r) => fly(r, "WIDE2", 2, { lives: 100 }))], ["more lost than lives", on(5, (r) => fly(r, "WIDE2", 2, { lost: 251, ends: { ...E, caught: 251, dashed: E.dashed + E.caught - 251 } }))], ["lives lost that no strike took", on(5, (r) => fly(r, "WIDE2", 2, { lost: 9 }))], ["a strike not accounted for", on(5, (r) => fly(r, "WIDE2", 2, { met: 301 }))], ["half a jump", on(5, (r) => fly(r, "WIDE2", 2, { ends: { ...E, crept: E.crept - 0.5, stood: E.stood + 0.5 } }))], ["a score of 2", on(5, (r) => fly(r, "SHOWN", 1, { score: 2 }))], ["jumps at passes under 0", on(5, (r) => fly(r, "WIDE2", 3, { pass: -1 }))]];
    const bad = broke.filter(([, B]) => { const q = C.reading(B, files); return !(q.checks.length > 0 && q.tests === null); }).map(([n]) => n);
    ok(`!! checkRecords passes the planted good set, and each of ${broke.length} broken sets is refused with nothing weighed`, C.checkRecords(good, files).length === 0 && bad.length === 0, bad.join("; ") || C.checkRecords(good, files).slice(0, 2).join("; "));
    ok("!! another round 35, 36, 38 or 40 file, or none, is refused", [...["r35sha", "r36sha", "r38sha", "r40sha"].map((x) => ({ ...files, [x]: "0" })), null].every((f) => { const q = C.reading(good, f); return q.checks.length === 1 && q.tests === null; }));
});

console.log("\n3b. WHAT ROUND 43 TAKES FROM HERE");
section(() => {
    ok("!! notOurs: the four files as committed are let in, and one other or none at all is not", C.notOurs(files) === null && ["r35sha", "r36sha", "r38sha", "r40sha"].every((x) => typeof C.notOurs({ ...files, [x]: "0" }) === "string") && typeof C.notOurs(null) === "string");
    const f = { score: 0.9, lost: 1, met: 3, pass: 2, lives: C.LIVES, ends: Object.fromEntries(PO.ENDS.map((e) => [e, e === "caught" ? 1 : 0])) }; f.ends[PO.ENDS.find((e) => e !== "caught")] = 2;
    ok("!! flightOk: a flight with every strike accounted for, on this round's lives or on as many as are said", C.flightOk(f) && !C.flightOk(f, 7) && C.flightOk({ ...f, lives: 7 }, 7) && !C.flightOk({ ...f, met: 4 }) && !C.flightOk({ ...f, lost: 2 }) && !C.flightOk({ ...f, score: 1.1 }) && !C.flightOk(null));
    ok("!! nameOf: a strike by its creep, its stop and its wait", C.nameOf({ creep: 0.3, at: 1.6, wait: 10 }) === "0.3 to 1.6, stands 10" && C.nameOf({ creep: 0.05, at: null }) === "0.05 to the end");
});

console.log("\n4. THE COMMAND");
section(() => {
    const p = C.parseArgs;
    ok("!! the command's words: run (with --jobs N), read, draw K, redraw -- and others are not words", J(p(["run"])) === J({ cmd: "run", jobs: 4 }) && J(p(["run", "--jobs", "2"])) === J({ cmd: "run", jobs: 2 }) && J(p(["draw", "66"])) === J({ cmd: "draw", k: 66 }) && J(p(["read"])) === J({ cmd: "read" }) && J(p(["redraw"])) === J({ cmd: "redraw" }) && [["draw", "12"], ["draw", "67"], ["draw"], ["draw", "1", "2"], ["redraw", "1"], ["bogus"], [], ["read", "x"], ["run", "--jobs", "0"], ["run", "--jobs"], null].every((a) => p(a) === null));
    const c = src("tools/ship/takeFlyEscapeStalk.mjs"), logged = [...c.matchAll(/console\.(?:log|error)\(([^\n]*)/g)].map((m) => m[1]).filter((x) => !/readingLines|^l\)/.test(x));
    ok("!! the command is this round's: what the file does not hold yet, draw 1 again, nothing printed of what a job found", /import \* as ST from "\.\/flyEscapeStalk\.mjs"/.test(c) && /print\(ST\.drawJob\(args\.k, files\(\)\)\)/.test(c) && /print\(\{ \.\.\.ST\.drawJob\(FIRST, files\(\)\), kind: "redraw" \}\)/.test(c) && /ST\.KS\.filter\(\(k\) => !held\("draw", k\)\)/.test(c) && /ST\.filesOf\(/.test(c) && !/Pounce/.test(c) && logged.length === 6 && logged.every((x) => !/\br\b|\brecs?\b|flight|lost|\bmet\b|argv/.test(x)), J(logged.filter((x) => /\br\b|\brecs?\b|flight|lost|\bmet\b|argv/.test(x))));
});

// === THE VERDICT (brain/FLY_ESCAPE_STALK_WIP.md section 7): the only reads of the round's records are below this line
console.log("\n5. THE VERDICT (the whole results file was committed at 811c76b28 before it was read, and is read here from the file)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = C.reading(lines, files), w = (way, i) => R.ways[way][i], note = src("brain/FLY_ESCAPE_STALK_WIP.md").split("## 7. ")[1] || "";
    ok("!! the results file is the one the run wrote: 65 records, sha256 83f1338d1861...", lines.length === 65 && sha(bytes) === "83f1338d18619ac97ec8124dc7462e9329cfd7dfca79776265ed4bf4c96a4bb3");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && sha(C.readingLines(R).join("\n")) === "18bc8e668e1285ce4717d0d5faa8d39a6d8f88348b488703c4753e5c514d6a45");
    ok("!! the six words: FEWER, MORE, FEWER, CANNOT, MORE, MORE, and the note says each", Object.values(R.tests).map((t) => t.i).join("") === "010211" && Object.values(R.tests).every((t) => note.includes("`" + t.word + "`")));
    ok("!! *** THE NEW FLY DOES NOT HOLD UP ***: the pounce from 1.6 takes 95 in 100, and by the rule set beforehand it stays off the page", R.holds === false && note.includes("`" + C.PAGE.not + "`") && w("WIDE2", C.CLOSE).share > 0.95 && !/EscapeEvery/.test(src("brain/flyCatchGame.mjs")), J(w("WIDE2", C.CLOSE).share));
    ok("!! *** THE MODEL SET FOR EVERY SPEED LOSES NO LIFE TO ANY OF THE THIRTEEN ***", R.ways.MODELWIDE.every((x) => x.lost === 0) && R.ways.MODELWIDE.reduce((a, x) => a + x.met, 0) === 243122);
    const r = lines.find((x) => x.kind === "draw" && x.k === 9); ok("... and draw 9's new fly, flown again at the creep of 0.05 alone, is the one in the file", J(PO.flown(C.fliesOf(9, files).acts.WIDE2(), C.livesOf(9), C.sceneOf("WIDE2", C.STRIKES[C.SLOW]))) === J(r.flights.WIDE2[C.SLOW]));
});

console.log(fails ? `\nflyEscapeStalk-selfcheck: ${fails} FAILED` : "\nflyEscapeStalk-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
