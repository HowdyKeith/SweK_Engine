// WebGLEngine/tools/ship/flyEscapePounce-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// GATE for escape round 41 of this series (tools/ship/flyEscapePounce.mjs, tools/ship/takeFlyEscapePounce.mjs, brain/rl/escapeEnv.mjs's `pounce`; the note is brain/FLY_ESCAPE_POUNCE_WIP.md): round 38's flies at a
// strike that creeps close, stops and pounces. Before the verdict it flies none on the round's lives and reads no record of the round.
// ADJACENT GATES READ BEFORE WRITING: flyEscapeSpeeds-selfcheck (the eight ways, their hashes, the records), flyEscapeModelJump-selfcheck (the flight), escapeEnv's own (the scene).
// SABOTAGES 2027-01-01, before the run (each in a scratch worktree, the count is the rows it turned red; UNBROKEN 0 before and after): S1 the stop is run past (2); S2 one tick less of standing (2);
//   S3 the dash at its own speed (1); S4 only its first tick a dash (1); S5 standing counts against its flight (1); S6 a dash of 0 taken (1); S7 the caller's object kept (1); S8 half a tick of standing taken (1);
//   S9 another stop (5); S10 NOSTOP stands (5); S11 MIDDLE takes 3.2 (4); S12 alpha 0.05 (2); S13 another base (3); S14 Q3 asks SHOWN (1); S15 Q6 against CREEP (2); S16 fewer and more changed over (2);
//   S17 three stops weighed against one unevened (2); S18 a word changed (1); S19 every way with the open eye (1); S20 NOSTOP's scene stands (1); S21 standing counted as creeping (1); S22 the dash counted elsewhere
//   (1); S23 a strike that came while it was away called late (2); S24 the distance taken after the step (0 at first: the row's strike stood still; since held against flightOf: 1); S25 passes not told from strikes
//   (1); S26 a job takes any file (1); S27 a strike need not be accounted for (1); S28 a life lost to no strike (1); S29 the strikes not held (1); S30 the lives not held (1); S31 the second draw not held (1);
//   S32 the command prints a count (1); S33 a pass dashes (1).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { MAX_STEPS } from "../../brain/flyEscapeJump.mjs";
import * as C from "./flyEscapePounce.mjs";
import { flightOf } from "./flyEscapeModelJump.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";
import { EscapeEnv, CATCH } from "../../brain/rl/escapeEnv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), near = (a, b, e = 1e-9) => Math.abs(a - b) < e, throws = (f) => { try { f(); return false; } catch { return true; } };
const SP = C.SP, files = SP.filesOf((p) => fs.readFileSync(path.join(ENG, p)), (b) => createHash("sha256").update(b).digest("hex"));
const FEW = Array.from({ length: 60 }, (_, k) => 80000003 + 7919 * k), BASE = { near: true, open: true }, scene = (o) => new EscapeEnv({ maxSteps: 160, takeoff: true, ...BASE, ...o });
const AT = [null, 1.6, 2, 2.4, 2.8, 3.2, 3.6, 4, 4.4, 2.8];

console.log("flyEscapePounce-selfcheck -- round 38's flies at a strike that creeps, stops and pounces: the numbers, the strike, the flight, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the ten strikes: creeping on, eight stops of ten ticks, and one dash without a stand; creeping at 0.3, dashing at 1.2", J(C.STRIKES.map((s) => [s.at, s.wait])) === J(AT.map((a, i) => [a, i === 0 || i === 9 ? 0 : 10])) && J([C.CREEP_SPEED, C.DASH, C.WAIT]) === "[0.3,1.2,10]" && J([C.CREEP, C.CLOSE, C.MIDDLE, C.STOP, C.WIDE, C.NOSTOP]) === "[0,1,[2,3,4],4,[5,6,7],9]");
    const looks = (at) => { let d = at, n = 0; while ((d -= C.DASH) >= CATCH) n++; return n; };
    ok("!! *** HOW MANY LOOKS A DASH GIVES ***: none from 1.6, one from each of MIDDLE, two from each of WIDE, three from 4.4, by the scene's own catch", looks(AT[C.CLOSE]) === 0 && C.MIDDLE.every((i) => looks(AT[i]) === 1) && C.WIDE.every((i) => looks(AT[i]) === 2) && looks(4.4) === 3 && near(CATCH + C.DASH, 1.9), J(AT.slice(1).map(looks)));
    const all = new Set(C.KS.flatMap((k) => [...C.livesOf(k)])), old = C.KS.flatMap((k) => [0, 1, 2, 3].flatMap((i) => [...SP.livesOf(k, i)]));
    ok("!! each draw has 250 lives of its own, mixed, base 2,000,000,000 + 10,000 k, none of them one of round 39's", J([...C.livesOf(5)]) === J([...mixedLives(2000050000, 250)]) && J([...C.livesOf(7)]) === J([...mixedLives(C.LIVES_BASE + C.LIVES_STEP * 7, C.LIVES)]) && C.LIVES_BASE === 2e9 && C.LIVES_STEP === 10000 && all.size === 16000 && old.every((x) => !all.has(x)) && C.KS === SP.KS && C.WAYS === SP.WAYS && C.KS.length === 64 && C.WAYS.length === 8);
    ok("a life is the rounds' 160 ticks", C.MAX === 160 && C.MAX === MAX_STEPS);
    ok("!! six questions, each a way at some strikes against a way at some strikes", J(C.ASKED) === J({ Q1: ["OPEN2", [2, 3, 4], "MODELOPEN", [2, 3, 4]], Q2: ["SHOWN", [2, 3, 4], "OPEN2", [2, 3, 4]], Q3: ["OPEN2", [1], "OPEN1", [1]], Q4: ["HELD2", [1], "OPEN2", [1]], Q5: ["OPEN2", [2, 3, 4], "OPEN2", [0]], Q6: ["OPEN2", [4], "OPEN2", [9]] }) && C.ALPHA === 0.01);
    const reg = src("brain/FLY_ESCAPE_POUNCE_WIP.md").split("## 8. ")[0].replace(/\s+/g, " "), said = (x) => reg.includes(x), W = Object.values(C.WORDS).flat();
    const order = Object.entries(C.WORDS).every(([q, w]) => { const t = reg.slice(reg.indexOf(`**${q}, `), reg.indexOf(q === "Q6" ? "* Six tests" : `**Q${+q[1] + 1}, `)), at = w.map((x) => t.indexOf("`" + x + "`")); return at.every((i) => i >= 0) && at[0] < at[1] && at[1] < at[2] && /FEWER/.test(w[0]) && /MORE/.test(w[1]) && /CANNOT/.test(w[2]); });
    ok("!! the words are the registration's, all eighteen, each under its own question and in its order", order && W.length === 18 && new Set(W).size === 18);
    ok("!! the registration says the strikes, the lives, the tests, the checks and the expectations", ["stands 10 ticks, and goes the rest at 1.2 cells a tick", "Every mover goes at 0.3 cells a tick", "**1.6**; **2.0, 2.4, 2.8**; **3.2, 3.6, 4.0**; and **4.4**", "mixedLives(2,000,000,000 + 10,000 k, 250)", "exact sign test is over the 64 draws, ties left out", "Six tests at 0.01 each, no correction across them", "draw 1 done a second time the same to the bit", "**Nothing is trained.**",
        "Q1 FEWER 88, CANNOT 8, MORE 4. Q2 MORE 80, CANNOT 15, FEWER 5. Q3 MORE 93, CANNOT 6, FEWER 1. Q4 FEWER 95, CANNOT 4, MORE 1. Q5 MORE 45, FEWER 30, CANNOT 25. Q6 CANNOT 60, MORE 30, FEWER 10."].every(said));
});

console.log("\n2. THE STRIKE THAT POUNCES");
section(() => {
    const both = (o, p) => { const a = scene(o), b = scene(p); let ticks = 0, off = 0; for (const seed of FEW) { let x = a.reset(seed), y = b.reset(seed), done = false; while (!done) { ticks++; for (let i = 0; i < 14; i++) if (x[i] !== y[i]) off++; const r = a.step([-1]), u = b.step([-1]); if (r.reward !== u.reward || r.done !== u.done) off++; x = r.obs; y = u.obs; done = r.done; } } return { ticks, off }; };
    const S = [0.3, 0.3], same = both({ speeds: S }, { speeds: S, pounce: { at: 0.1, wait: 10, dash: 1.2 } });
    ok("!! *** A STRIKE THAT NEVER GETS TO ITS STOP IS A STRIKE WITHOUT THE OPTION ***, to the bit: one that would stop at 0.1 has caught the fly by then", same.off === 0 && same.ticks > 2500 && both({ speeds: S }, { speeds: S, pounce: { at: 2, wait: 10, dash: 1.2 } }).off > 0 && scene({}).pounce === null, J(same));
    const walk = (strike, kindOf = "strike") => { const e = scene({ speeds: S, ...(strike ? { pounce: strike } : {}) }), out = []; for (const seed of FEW) { e.reset(seed); let done = false, m = null, way = []; while (!done) { const w = e.mover, d0 = w ? Math.hypot(w.x - e.x, w.z - e.z) : 0, x = w?.x, z = w?.z; done = e.step([-1]).done; if (w && w.kind === kindOf) { if (w !== m) { m = w; way = []; out.push(way); } way.push([d0, Math.hypot(w.x - x, w.z - z), Math.hypot(w.x - e.x, w.z - e.z), e.caught]); } } } return out; };
    const good = (at, wait) => { const W = walk({ at, wait, dash: 1.2 }).filter((w) => w.at(-1)[3]); return W.length > 10 && W.every((w) => { const i = w.findIndex((s) => near(s[2], at)), stand = w.slice(i + 1, i + 1 + wait), dash = w.slice(i + 1 + wait); return i > 20 && w.slice(0, i).every((s) => near(s[1], 0.3)) && w[i][1] <= 0.3 + 1e-9 && near(w[i][1], w[i][0] - at) && stand.length === wait && stand.every((s) => s[1] === 0) && dash.length === (at === 1.6 ? 1 : at < 3.1 ? 2 : at < 4.3 ? 3 : 4) && dash.every((s) => near(s[1], Math.min(1.2, s[0]))) && dash.slice(0, -1).every((s) => s[2] >= CATCH); }); };
    ok("!! *** IT CREEPS AT 0.3 UP TO ITS STOP, NOT PAST IT, STANDS TEN TICKS WITHOUT A STEP, AND GOES THE REST AT 1.2 ***, from every stop, and without the stand where there is none", AT.slice(1, 9).every((a) => good(a, 10)) && good(2.8, 0), J(AT.slice(1, 9).map((a) => good(a, 10))));
    const p0 = walk(null, "pass"), p1 = walk({ at: 4.4, wait: 10, dash: 1.2 }, "pass").filter((w) => w.length); ok("!! a pass never stops and never dashes, though it comes nearer than the stop", p1.length > 20 && p1.every((w) => w.every((s) => near(s[1], 0.3))) && p1.some((w) => w.some((s) => s[0] < 4.4)) && p0.length > 20);
    const long = walk({ at: 2, wait: 60, dash: 1.2 }).filter((w) => w.at(-1)[3]); ok("the ticks it stands are not counted against its flight: one that stands sixty still pounces", long.length > 3 && long.every((w) => w.filter((s) => s[1] === 0).length === 60));
    const mine = { at: 2, wait: 3, dash: 1 }, e = scene({ pounce: mine }); mine.at = 9; ok("!! it is { at, wait, dash } and nothing else, or left out; a scene keeps its own copy", [null, 2, "near", {}, { at: 2, wait: 3 }, { at: 0, wait: 3, dash: 1 }, { at: 2, wait: -1, dash: 1 }, { at: 2, wait: 1.5, dash: 1 }, { at: 2, wait: 3, dash: 0 }, { at: NaN, wait: 3, dash: 1 }, { at: 2, wait: 3, dash: Infinity }, { at: 2, wait: 3, dash: 1, more: 1 }].every((x) => throws(() => scene({ pounce: x }))) && J(e.pounce) === J({ at: 2, wait: 3, dash: 1 }));
});

console.log("\n3. THE FLIGHT AND A JOB (on other lives)");
section(() => {
    const L = Array.from({ length: 40 }, (_, n) => 81000001 + 7919 * n), k = 7, X = SP.fliesOf(k, files);
    const same = C.WAYS.every((w) => [0, 1, 4].every((i) => { const s = C.sceneOf(w, C.STRIKES[i]), a = C.flown(X.acts[w](), L, s), b = flightOf(X.acts[w](), L, s); return near(a.score, b.score, 1e-12) && a.lost === b.caught && a.met === Math.round(b.strikes * 40) && (a.dist === null ? b.dist === null : near(a.dist, b.dist, 1e-12)) && a.pass === Math.round(b.jumps.pass * 40) && a.ends.crept + a.ends.stood + a.ends.dashed <= Math.round(b.jumps.strike * 40); }));
    ok("!! the flight is the series' own: lives lost, strikes met, the distance of a jump, the score and the jumps at passes as flightOf counts them", same);
    /* flies that jump at one moment only, so that the places a strike can end are known beforehand */
    const P = { near: true, open: true, speeds: [0.3, 0.3], pounce: { at: 2.8, wait: 10, dash: 1.2 } }, when = (f) => C.flown((o, env) => [env.mover && f(env.mover, Math.hypot(env.mover.x - env.x, env.mover.z - env.z)) ? 1 : -1], L, P).ends;
    const sit = when(() => false), crept = when((m, d) => m.kind === "strike" && d < 5), stood = when((m, d) => m.kind === "strike" && m.stood === 4), first = when((m, d) => m.kind === "strike" && d <= 2.8 + 1e-9), dashed = when((m, d) => m.kind === "strike" && m.dash === true);
    const only = (e, n) => e[n] > 20 && C.ENDS.every((x) => x === n || e[x] === 0 || (x === "away" && n !== "caught" && e[x] < 10));   // away: one that comes before the fly is back from its last jump
    ok("!! *** EACH STRIKE IS PUT WHERE IT ENDED ***: a fly that sits is caught by every one; one that jumps while it creeps, at its stop, or in its dash is counted there, but for the few that come before it is back", only(sit, "caught") && only(crept, "crept") && only(stood, "stood") && only(first, "stood") && only(dashed, "dashed"), J([sit, crept, stood, first, dashed]));
    const always = C.flown((o, env) => [env.t > 3 ? 1 : -1], L, P).ends; ok("... and one that stays away has every strike end while it is away", only(always, "away"), J(always));
    const gone = C.flown((o, env) => [env.mover?.kind === "strike" && env.mover.stood === 4 ? 1 : -1], L, P); ok("the distance is the strike's own at the jump", near(gone.dist, 2.8));
    const d = C.drawJob(k, files, { lives: L.slice(0, 20) }), eye = (w) => (["MODEL", "HELD1", "HELD2"].includes(w) ? { near: true } : { near: true, open: true }), want = Object.fromEntries(C.WAYS.map((w) => [w, AT.map((at, i) => C.flown(X.acts[w](), L.slice(0, 20), { ...eye(w), speeds: [0.3, 0.3], ...(at === null ? {} : { pounce: { at, wait: i === 9 ? 0 : 10, dash: 1.2 } }) }))]));
    ok("!! *** EACH WAY IS FLOWN WITH ITS OWN EYE AT EACH OF THE TEN STRIKES, ON THE SAME LIVES ***, worked out here", J(d.flights) === J(want) && new Set(C.WAYS.map((w) => J(want[w]))).size === 8, C.WAYS.filter((w) => J(d.flights[w]) !== J(want[w])).join());
    ok("!! a draw's record says what it was made of", d.kind === "draw" && d.k === 7 && d.s === X.s && J(d.flies) === J(X.hashes) && J([d.model, d.modelOpen, d.size]) === J([{ volts: 1.2, tick: 0.01 }, { volts: 2.3, tick: 0.02 }, 1.6]) && J([d.creep, d.dash, d.strikes]) === J([0.3, 1.2, AT.map((a, i) => [a, i === 0 || i === 9 ? 0 : 10])]) && d.lives.n === 20);
    ok("!! a job with another round's file is refused; a gate's shortcut is not what the round uses", [{ ...files, r35sha: "0" }, { ...files, r36sha: "0" }, { ...files, r38sha: "0" }, null].every((f) => throws(() => C.drawJob(k, f, { lives: L.slice(0, 1) }))) && /export function drawJob\(k, files, \{ lives = livesOf\(k\) \} = \{\}\)/.test(src("tools/ship/flyEscapePounce.mjs")));
});

console.log("\n4. THE RECORDS (made here)");
const markOf = (x) => ({ n: x.length, key: x.reduce((a, y) => (Math.imul(a, 31) + y) >>> 0, 7) }), OWN = Object.fromEntries(C.KS.map((k) => [k, markOf(mixedLives(2000000000 + 10000 * k, 250))])), FLY = Object.fromEntries(C.KS.map((k) => { const X = SP.fliesOf(k, files); return [k, { s: X.s, hashes: X.hashes }]; }));
function planted(lost) {
    const one = (n) => ({ lives: 250, lost: n, met: 300, ends: { caught: n, crept: 30, stood: 20, dashed: 300 - 50 - n - 3, away: 2, late: 1 }, dist: 2, score: 0.9, pass: 5 });
    const out = C.KS.map((k, n) => ({ kind: "draw", k, s: FLY[k].s, flies: FLY[k].hashes, model: { volts: 1.2, tick: 0.01 }, modelOpen: { volts: 2.3, tick: 0.02 }, size: 1.6, creep: 0.3, dash: 1.2, strikes: AT.map((a, i) => [a, i === 0 || i === 9 ? 0 : 10]), lives: OWN[k], flights: Object.fromEntries(C.WAYS.map((w) => [w, AT.map((_, i) => one(lost(w, i, n)))])) }));
    return [...out, { ...out[0], kind: "redraw" }];
}
section(() => {
    const Q = Object.keys(C.ASKED), rd = (f) => C.reading(planted(f), files), g = rd(() => 7);
    ok("!! equal everywhere is six ties: 750 lives of three stops against 250 of one are weighed as shares", g.checks.length === 0 && Q.every((q) => g.tests[q].ties === 64 && g.tests[q].i === 2), J(g.checks.slice(0, 2)));
    const cells = C.WAYS.flatMap((w) => AT.map((_, i) => [w, i])), only = cells.every(([w, i]) => { const R = rd((x, j) => (x === w && j === i ? 9 : 4)); return Object.entries(C.ASKED).every(([q, [a, p, b, r]]) => { const inA = a === w && p.includes(i), inB = b === w && r.includes(i); return R.tests[q].i === (inA ? 1 : inB ? 0 : 2) && R.tests[q].word === C.WORDS[q][R.tests[q].i] && (inA || inB || R.tests[q].ties === 64); }); });
    ok("!! *** EACH QUESTION READS ITS OWN WAYS AT ITS OWN STRIKES ***: one way at one strike losing more turns the questions it is in and no other, for all 80", only && cells.length === 80);
    const edge = (m) => rd((w, i, n) => (w === "MODELOPEN" && C.MIDDLE.includes(i) ? 5 : w === "OPEN2" && C.MIDDLE.includes(i) ? (n < m ? 4 : 6) : 5)).tests.Q1; ok("!! alpha 0.01, two-sided: 43 of 64 is told, 42 is not; 21 and 22 the same the other way", edge(43).i === 0 && edge(42).i === 2 && edge(21).i === 1 && edge(22).i === 2 && near(edge(43).p, 0.0081469, 1e-6));
    const half = rd((w, i, n) => (w === "HELD2" && i === 5 && n % 2 ? 6 : 0)), x = half.ways.HELD2[5], L = C.readingLines(half), F = C.readingLines(C.reading([], files));
    ok("!! described: lives lost, strikes met, the share, the draws that lost one, and where it jumped, summed over the draws", x.lost === 192 && x.met === 19200 && near(x.share, 0.01) && x.losing === 32 && J(x.ends) === J({ caught: 192, crept: 1920, stood: 1280, dashed: 64 * 247 - 192, away: 128, late: 64 }) && near(x.score, 0.9), J(x));
    ok("!! readingLines prints the checks, six questions and their words, then eight ways at ten strikes; a failed check is the first line", L.length === 1 + 12 + 1 + 80 && Q.every((q, i) => L[1 + 2 * i].startsWith(q + ", ") && L[2 + 2 * i].trim() === half.tests[q].word) && L[14 + 25] === `  HELD2     3.2           192 of 19200 (1.00%); 32; 1920, 1280, ${64 * 247 - 192}; 0.90000` && L[1].includes("OPEN2 at 2.0 + 2.4 + 2.8 against MODELOPEN at 2.0 + 2.4 + 2.8") && L[11].includes("OPEN2 at 2.8 against OPEN2 at 2.8, no stand") && /^A CHECK FAILED/.test(F[0]) && F.length > 1, L[39]);
    const good = planted((w, i, n) => n % 3), on = (k, f) => good.map((r) => (r.kind === "draw" && r.k === k ? f(r) : r)), fly = (r, w, i, y) => ({ ...r, flights: { ...r.flights, [w]: r.flights[w].map((f, j) => (j === i ? { ...f, ...y } : f)) } }), E = good[4].flights.OPEN2[2].ends;
    const broke = [["a draw missing", good.filter((r) => !(r.kind === "draw" && r.k === 5))], ["a draw twice", [...good, good.find((r) => r.k === 5)]], ["a draw not registered", [...good, { ...good[4], k: 12 }]], ["another kind", [...good, { kind: "try", k: 1 }]], ["nothing at all", []], ["no second draw", good.filter((r) => r.kind !== "redraw")], ["the second draw twice", [...good, good.at(-1)]], ["the second draw another", good.map((r) => (r.kind === "redraw" ? fly(r, "RULE", 3, { score: 0.8 }) : r))],
        ["another try's seed", on(5, (r) => ({ ...r, s: -1 }))], ...["HELD1", "HELD2", "OPEN1", "OPEN2", "SHOWN"].map((w) => [`another ${w}`, on(5, (r) => ({ ...r, flies: { ...r.flies, [w]: "x" } }))]), ["another model", on(5, (r) => ({ ...r, model: { volts: 1.3, tick: 0.01 } }))], ["another open model", on(5, (r) => ({ ...r, modelOpen: { volts: 1.2, tick: 0.01 } }))], ["another hand rule", on(5, (r) => ({ ...r, size: 1.5 }))],
        ["another creep", on(5, (r) => ({ ...r, creep: 0.15 }))], ["another dash", on(5, (r) => ({ ...r, dash: 1 }))], ["another stop", on(5, (r) => ({ ...r, strikes: r.strikes.map((s, i) => (i === 3 ? [2.5, 10] : s)) }))], ["another draw's lives", on(5, (r) => ({ ...r, lives: OWN[6] }))], ["a way missing", on(5, (r) => ({ ...r, flights: Object.fromEntries(Object.entries(r.flights).slice(1)) }))], ["a strike missing", on(5, (r) => ({ ...r, flights: { ...r.flights, SHOWN: r.flights.SHOWN.slice(1) } }))],
        ["fewer lives", on(5, (r) => fly(r, "OPEN2", 2, { lives: 100 }))], ["lives lost that no strike took", on(5, (r) => fly(r, "OPEN2", 2, { lost: 9 }))], ["a strike not accounted for", on(5, (r) => fly(r, "OPEN2", 2, { met: 301 }))], ["half a jump", on(5, (r) => fly(r, "OPEN2", 2, { ends: { ...E, crept: E.crept - 0.5, stood: E.stood + 0.5 } }))], ["a score of 2", on(5, (r) => fly(r, "OPEN1", 1, { score: 2 }))], ["a distance that is no number", on(5, (r) => fly(r, "OPEN2", 3, { dist: null }))], ["jumps at passes under 0", on(5, (r) => fly(r, "OPEN2", 3, { pass: -1 }))]];
    const bad = broke.filter(([, B]) => { const q = C.reading(B, files); return !(q.checks.length > 0 && q.tests === null); }).map(([n]) => n);
    ok(`!! checkRecords passes the planted good set, and each of ${broke.length} broken sets is refused with nothing weighed`, C.checkRecords(good, files).length === 0 && bad.length === 0, bad.join("; ") || C.checkRecords(good, files).slice(0, 2).join("; "));
    ok("!! another round 35, 36 or 38 file, or none, is refused", [{ ...files, r35sha: "0" }, { ...files, r36sha: "0" }, { ...files, r38sha: "0" }, null].every((f) => { const q = C.reading(good, f); return q.checks.length === 1 && q.tests === null; }));
});

console.log("\n5. THE COMMAND");
section(() => {
    const p = C.parseArgs;
    ok("!! the command's words: run (with --jobs N), read, draw K, redraw -- and others are not words", J(p(["run"])) === J({ cmd: "run", jobs: 4 }) && J(p(["run", "--jobs", "2"])) === J({ cmd: "run", jobs: 2 }) && J(p(["draw", "66"])) === J({ cmd: "draw", k: 66 }) && J(p(["read"])) === J({ cmd: "read" }) && J(p(["redraw"])) === J({ cmd: "redraw" }) && [["draw", "12"], ["draw", "67"], ["draw"], ["draw", "1", "2"], ["redraw", "1"], ["bogus"], [], ["read", "x"], ["run", "--jobs", "0"], ["run", "--jobs"], null].every((a) => p(a) === null));
    const c = src("tools/ship/takeFlyEscapePounce.mjs"), logged = [...c.matchAll(/console\.(?:log|error)\(([^\n]*)/g)].map((m) => m[1]).filter((x) => !/readingLines|^l\)/.test(x));
    ok("!! the command is this round's: what the file does not hold yet, draw 1 again, nothing printed of what a job found", /import \* as PO from "\.\/flyEscapePounce\.mjs"/.test(c) && /print\(PO\.drawJob\(args\.k, files\(\)\)\)/.test(c) && /print\(\{ \.\.\.PO\.drawJob\(FIRST, files\(\)\), kind: "redraw" \}\)/.test(c) && /PO\.KS\.filter\(\(k\) => !held\("draw", k\)\)/.test(c) && /createHash\("sha256"\)\.update\(b\)\.digest\("hex"\)/.test(c) && logged.length === 6 && logged.every((x) => !/\br\b|\brecs?\b|flight|lost|\bmet\b|argv/.test(x)), J(logged.filter((x) => /\br\b|\brecs?\b|flight|lost|\bmet\b|argv/.test(x))));
    ok("!! the results are kept where the command and the registration say", C.RESULTS === "brain/flyEscapePounceRound.jsonl" && src("brain/FLY_ESCAPE_POUNCE_WIP.md").includes("`" + C.RESULTS + "`"));
});

// === THE VERDICT (brain/FLY_ESCAPE_POUNCE_WIP.md section 8): the only reads of the round's records are below this line
console.log("\n6. THE VERDICT (the whole results file was committed at ae56ebaee before it was read, and is read here from the file)");
section(() => {
    const bytes = fs.readFileSync(path.join(ENG, C.RESULTS)), lines = bytes.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), R = C.reading(lines, files), sha = (b) => createHash("sha256").update(b).digest("hex"), w = (way, i) => R.ways[way][i], note = src("brain/FLY_ESCAPE_POUNCE_WIP.md").split("## 8. ")[1] || "";
    ok("!! the results file is the one the run wrote: 65 records, sha256 919dadc309b2...", lines.length === 65 && sha(bytes) === "919dadc309b2aa46af21e6c0ac56fe8e89a0b7a39742e93201821b9ec0ec9aa9");
    ok("!! THE CHECKS HOLD, and the reading prints as it did when read once", R.checks.length === 0 && sha(C.readingLines(R).join("\n")) === "6ecb7bc1b840d3f5df08f183437cf76da8dc4f8cc938674d41cf1e3ddb4fcdfb");
    ok("!! the six words: FEWER, MORE, MORE, FEWER, FEWER, CANNOT, and the note says each", Object.values(R.tests).map((t) => t.i).join("") === "011002" && Object.values(R.tests).every((t) => note.includes("`" + t.word + "`")));
    ok("!! *** FROM CLOSE BY THE POUNCE TAKES THE TRAINED CIRCUIT, AND NOT THE MODEL, WHICH JUMPS WHILE IT STANDS ***", w("OPEN2", 1).share > 0.98 && w("MODELOPEN", 1).lost === 0 && w("MODELOPEN", 1).ends.stood === 14904, J([w("OPEN2", 1).share, w("MODELOPEN", 1).ends]));
    ok("!! *** NO STRIKE OF THE TEN TAKES A LIFE FROM THE TRAINED FLIES WITH THE HELD EYE ***", ["HELD1", "HELD2"].every((x) => R.ways[x].every((f) => f.lost === 0 && f.met > 16000)));
    const r = lines.find((x) => x.kind === "draw" && x.k === 9), X = SP.fliesOf(9, files); ok("... and draw 9's trained circuit, flown again from close by, is the one in the file", J(C.flown(X.acts.OPEN2(), C.livesOf(9), C.sceneOf("OPEN2", C.STRIKES[1]))) === J(r.flights.OPEN2[1]));
});

console.log(fails ? `\nflyEscapePounce-selfcheck: ${fails} FAILED` : "\nflyEscapePounce-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
