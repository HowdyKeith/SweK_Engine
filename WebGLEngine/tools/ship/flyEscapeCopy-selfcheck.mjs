// WebGLEngine/tools/ship/flyEscapeCopy-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/flyEscapeCopy-selfcheck.mjs      (under a minute; IT NEVER RUNS THE ROUND -- before the verdict it teaches and trains no fly as registered and reads no record of the round)
//
// THE GATE OF ESCAPE ROUND 37 (registered in brain/FLY_ESCAPE_COPY_WIP.md before tools/ship/flyEscapeCopy.mjs and tools/ship/takeFlyEscapeCopy.mjs existed).
//
//   1  THE ROUND'S NUMBERS   the flies, the lives, the nine ways, what is weighed against what, the words; the registration says the same
//   2  THE DELAY             two ticks, forgotten between movers and between lives; nothing else late
//   3  SHOWN THE JUMP        the lessons are the model's words; the gradient by differences; the whole teaching worked a second way; the last point kept
//   4  THE FLIGHTS           rounds 35's and 36's flies to the bit on round 36's own lives; each way is the fly it says; trained on behind the delay
//   5  THE RECORDS           made here: every word each way, ties left out, broken sets refused
//   6  THE COMMAND           it is this round's
//
// SABOTAGES: 62, in private copies of the tree, are under way as this is first committed. The run does not start before they are through, and what each did is written here then.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as C from "./flyEscapeCopy.mjs";
import { flightOf } from "./flyEscapeModelJump.mjs";
import { gfFly } from "./flyEscapeGfModel.mjs";
import { hashWeights, packWeights, unpackWeights } from "./paintingFly.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";
import { trainDockES, evaluate } from "../../brain/rl/dockPolicy.js";
import { EscapeEnv } from "../../brain/rl/escapeEnv.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const J = JSON.stringify, src = (f) => fs.readFileSync(path.join(ENG, f), "utf8"), near = (a, b, e = 1e-9) => Math.abs(a - b) < e, throws = (f) => { try { f(); return false; } catch { return true; } };
const ON = C.ON, R35 = ON.C35.ROUND, files = C.filesOf((p) => fs.readFileSync(path.join(ENG, p)), (b) => createHash("sha256").update(b).digest("hex"));
const netOf = (s, w) => { const p = R35.policyOf("NOSTART", s); p.setParams(w); return p; }, FEW = Array.from({ length: 60 }, (_, k) => 80000003 + 7919 * k), pick = (f) => ({ score: f.score, caught: f.caught, dist: f.dist, strikes: f.strikes, jumps: f.jumps, lives: f.lives });
const fly36 = (arm, k) => files.r36.find((r) => r.kind === "fly" && r.arm === arm && r.k === k);

console.log("flyEscapeCopy-selfcheck -- the circuit shown the model's jump: the numbers, the delay, the teaching, the flights, the records, the command\n");

console.log("1. THE ROUND'S NUMBERS");
section(() => {
    ok("!! the committed files are rounds 35's and 36's, and the flies round 36's 64: 1 to 66 without 12 and 42", files.r35sha === ON.C35_SHA256 && files.r36sha === C.R36_SHA256 && C.R36_SHA256.startsWith("ae38b3337844") && C.KS.length === 64 && C.KS.at(-1) === 66 && !C.KS.includes(12) && !C.KS.includes(42));
    const all = new Set(), lessons = new Set(mixedLives(1200000000, 1500)); let n = 0; for (const k of C.KS) for (const x of C.livesOf(k)) { all.add(x); n++; }
    ok("!! *** EACH DRAW HAS 8,000 LIVES OF ITS OWN ***: mixed, base 1,100,000,000 + 10,000 k, no life in two draws and none in the lessons", C.livesOf(5).length === 8000 && J(C.livesOf(5)) === J(mixedLives(1100050000, 8000)) && n === 512000 && all.size === 512000 && [...lessons].every((x) => !all.has(x)) && lessons.size === 1500 && ON.LIVES.every((x) => !C.livesOf(1).includes(x)));
    ok("!! the teaching: 1,500 lives, 8 times through, 256 a batch, from 0.003, seed 30,000 more; the delay 2 ticks", J(C.TEACH) === J({ base: 1200000000, lives: 1500, epochs: 8, batch: 256, lr: 0.003, seed: 30000 }) && C.DELAY === 2);
    ok("!! nine ways, and what is weighed against what", J(C.WAYS) === J(["MODEL", "CAP", "BEFORE", "LONGER", "FINER", "COPY", "DELAYED", "DCOPY", "DTRAINED"]) && J(C.ASKED) === J({ Q1: ["COPY", "MODEL"], Q2: ["COPY", "FINER"], Q3: ["DCOPY", "MODEL"], Q4: ["DTRAINED", "MODEL"], Q5: ["DCOPY", "DTRAINED"], R1: ["LONGER", "BEFORE"], R2: ["FINER", "BEFORE"], R3: ["LONGER", "MODEL"], R4: ["FINER", "MODEL"] }));
    const tri = (a, than, t) => [`${a} BETTER THAN ${than}`, `${a} WORSE THAN ${than}`, t], a1 = "SHOWN THE JUMP, THE CIRCUIT AS IT IS", a3 = "WITH THE MODEL'S DELAY AND SHOWN THE JUMP, THE CIRCUIT", a4 = "WITH THE MODEL'S DELAY AND TRAINED ON, THE CIRCUIT", a5 = "WITH THE DELAY, BEING SHOWN THE JUMP", cannot = " CANNOT BE TOLD APART FROM ";
    ok("!! the words: above, below, cannot; round 36's own for the four asked again, with the words it had; alpha 0.01", C.ALPHA === 0.01 && J(C.WORDS) === J({ Q1: tri(a1 + " ESCAPES", "THE MODEL", a1 + cannot + "THE MODEL"), Q2: tri(a1 + " ESCAPES", "TRAINED ON IN FINER STEPS", a1 + cannot + "TRAINED ON IN FINER STEPS"), Q3: tri(a3 + " ESCAPES", "THE MODEL", a3 + cannot + "THE MODEL"), Q4: tri(a4 + " ESCAPES", "THE MODEL", a4 + cannot + "THE MODEL"), Q5: [a5 + " GIVES A BETTER FLY THAN TRAINING ON", a5 + " GIVES A WORSE FLY THAN TRAINING ON", a5 + cannot + "TRAINING ON"] })
        && J(C.REPEATS) === J({ R1: ON.WORDS.Q1, R2: ON.WORDS.Q2, R3: ON.WORDS.Q3, R4: ON.WORDS.Q4 }) && J(["R1", "R2", "R3", "R4"].map((r) => ON.reading(files.r36, files_36()).tests["Q" + r[1]].word)) === J(["R1", "R2", "R3", "R4"].map((r) => C.REPEATS[r][C.WAS[r]])));
    const note = src("brain/FLY_ESCAPE_COPY_WIP.md").replace(/\s+/g, " ");
    ok("the registration says the same: the lives, the delay, the teaching, the last point kept, the words, the expectations", /mixedLives\(1,100,000,000 \+ 10,000 k, 8,000\)/.test(note) && /reach it \*\*two ticks late\*\*/.test(note) && /1,500 lives \(mixed, base 1,200,000,000\)/.test(note) && /Adam \(0\.9, 0\.999\) from 0\.003 to 0 on a cosine, 256 ticks a batch, 8 times through, shuffled from the fly's seed \+ 30,000\. \*\*The last point is kept; nothing is chosen\*\*/.test(note) && /round 36's FINER to the letter/.test(note)
        && ["Q1", "Q3", "Q4"].every((q) => note.includes(C.WORDS[q][0])) && note.includes(C.WORDS.Q2[0]) && note.includes(C.WORDS.Q5[0]) && /Q1 WORSE 98, CANNOT 2\. Q2 BETTER 93, CANNOT 6, WORSE 1\. Q3 WORSE 85, CANNOT 14, BETTER 1\. Q4 WORSE 97, CANNOT 3\. Q5 BETTER 96, CANNOT 3, WORSE 1/.test(note) && /R1 HELD 55, R2 HELD 96, R3 HELD 98, R4 HELD 97/.test(note) && /the luck of those lives is in all 64 at once/.test(note) && /Nine tests at 0\.01 each, no correction across them/.test(note));
});
function files_36() { return ON.filesOf((p) => fs.readFileSync(path.join(ENG, p)), (b) => createHash("sha256").update(b).digest("hex")); }

console.log("\n2. THE DELAY");
section(() => {
    const ob = (t, size, loom, there = 1) => { const o = new Float32Array(14); o[0] = there; o[1] = size; o[2] = loom; o[3] = 0.3; o[10] = t / 160; o[13] = 0.7; return o; }, late = new C.Late(2), two = (o) => [o[1], o[2]].map((x) => +x.toFixed(4));
    const run = [ob(0, 0, 0, 0), ob(1, 0.1, 0.01), ob(2, 0.2, 0.02), ob(3, 0.3, 0.03), ob(4, 0.4, 0.04), ob(5, 0, 0, 0), ob(6, 0.6, 0.06), ob(7, 0.7, 0.07), ob(8, 0.8, 0.08), ob(0, 0.9, 0.09), ob(1, 0.95, 0.1), ob(2, 1, 0.2)].map((o) => two(late.see(o)));
    ok("!! *** TWO TICKS LATE ***: 0 until there are two, then the size and the rate of two ticks ago; a mover gone and a new life each start again at 0", J(run) === J([[0, 0], [0, 0], [0, 0], [0.1, 0.01], [0.2, 0.02], [0, 0], [0, 0], [0, 0], [0.6, 0.06], [0, 0], [0, 0], [0.9, 0.09]]), J(run));
    const o = ob(4, 0.5, 0.05), l2 = new C.Late(2), seen = l2.see(o), l0 = new C.Late(0), now = l0.see(o);
    ok("!! nothing else is late and the fly's own copy is what changes: the other twelve numbers as they are, the scene's untouched; a delay of 0 changes nothing; a part of a tick is refused", [...seen].every((x, i) => i === 1 || i === 2 ? x === 0 : x === o[i]) && o[1] === 0.5 && J([...now]) === J([...o]) && throws(() => new C.Late(1.5)) && throws(() => new C.Late(-1)));
    const from = ON.startOf(3, files.r35), w = unpackWeights(from.weights), D = new C.DelayedPolicy(netOf(from.s, w)), bare = netOf(from.s, w), by = new C.Late(2), env = new EscapeEnv({ maxSteps: 160, takeoff: true, near: true }); let same = 0, ticks = 0, differs = 0;
    for (const seed of FEW.slice(0, 20)) { let x = env.reset(seed), done = false; while (!done) { const a = D.act(x)[0], b = bare.act(by.see(x))[0]; ticks++; if (a === b) same++; if (a !== bare.act(x)[0]) differs++; const r = env.step([-1]); x = r.obs; done = r.done; } }
    ok("!! the delayed fly is the same circuit behind the delay, with the circuit's own weights in and out", same === ticks && ticks > 1000 && differs > 50 && D.paramCount() === 454 && hashWeights(D.getParams()) === from.weightsHash && hashWeights(D.setParams(w.map((v) => v + 1)).getParams()) === hashWeights(w.map((v) => v + 1)), J([ticks, differs]));
});

console.log("\n3. SHOWN THE JUMP (small lessons of other lives; no fly is taught as registered)");
const SOME = FEW.slice(0, 24), LES = { COPY: C.lessonsOf(0, SOME), DCOPY: C.lessonsOf(2, SOME) }, SMALL = { ...C.TEACH, epochs: 3, batch: 64 };
section(() => {
    const X0 = [], X2 = [], Y = []; { const env = new EscapeEnv({ maxSteps: 160, takeoff: true, near: true }), by = new C.Late(2), model = gfFly(1.2, 0.01); for (const seed of SOME) { let o = env.reset(seed), done = false; while (!done) { X0.push([o[1], o[2]]); const l = by.see(o); X2.push([l[1], l[2]]); Y.push(model(o)[0] > 0 ? 1 : 0); const r = env.step([-1]); o = r.obs; done = r.done; } } }
    const jumps = Y.reduce((a, b) => a + b, 0);
    ok("!! *** THE LESSONS ARE THE MODEL'S WORDS ***: every tick of a fly that never jumps, the model told the scene as it is, the pupil its own two numbers, late for DCOPY only", J(LES.COPY.X) === J(X0) && J(LES.DCOPY.X) === J(X2) && J(X0) !== J(X2) && J(LES.COPY.Y) === J(Y) && J(LES.DCOPY.Y) === J(Y) && jumps > 10 && jumps < Y.length / 10, J([Y.length, jumps]));
    const from = ON.startOf(3, files.r35), w = unpackWeights(from.weights), net = netOf(from.s, w), th = Float64Array.from(w), o14 = (x) => { const o = new Float32Array(14); o[0] = 1; o[1] = x[0]; o[2] = x[1]; return o; }, L = LES.DCOPY, at = L.Y.map((y, i) => i).filter((i) => L.Y[i] === 1 || (L.X[i][0] > 0.2 && i % 7 === 0));
    ok("!! the read-out before its tanh is the circuit's own answer", at.length > 40 && at.every((i) => near(Math.tanh(C.passOf(net, th, L.X[i])), net.act(o14(L.X[i]))[0], 1e-5)), String(at.length));
    const G = new Float64Array(454), x = L.X[at.find((i) => L.X[i][0] > 0.6 && L.X[i][0] < 1)]; C.passOf(net, th, x, G, () => 1); let worst = 0, live = 0;
    for (let i = 0; i < 454; i++) { const h = 1e-6, v = th[i]; th[i] = v + h; const a = C.passOf(net, th, x); th[i] = v - h; const b = C.passOf(net, th, x); th[i] = v; worst = Math.max(worst, Math.abs((a - b) / (2 * h) - G[i])); if (G[i] !== 0) live++; }
    ok("!! *** ITS GRADIENT IS THE ONE FOUND BY DIFFERENCES *** on all 454 weights", worst < 1e-5 && live > 60, J([worst, live]));
    // the whole teaching worked here a second way: a full batch, so that no shuffle matters, the loss written out and its gradient by differences
    const few = { X: at.slice(0, 40).map((i) => L.X[i]), Y: at.slice(0, 40).map((i) => L.Y[i]) }, n1 = few.Y.reduce((a, b) => a + b, 0), wt = [40 / (2 * (40 - n1)), 40 / (2 * n1)], loss = (t) => few.X.reduce((a, q, i) => { const p = 1 / (1 + Math.exp(-C.passOf(net, t, q))); return a - wt[few.Y[i]] * Math.log(few.Y[i] ? p : 1 - p); }, 0) / 40;
    const t = Float64Array.from(w), m = new Float64Array(454), v = new Float64Array(454); for (let s = 1; s <= 3; s++) { const g = Float64Array.from(t, (z, i) => { t[i] = z + 1e-6; const a = loss(t); t[i] = z - 1e-6; const b = loss(t); t[i] = z; return (a - b) / 2e-6; }), rate = 0.003 * (1 + Math.cos(Math.PI * s / 3)) / 2; for (let i = 0; i < 454; i++) { m[i] = 0.9 * m[i] + 0.1 * g[i]; v[i] = 0.999 * v[i] + 0.001 * g[i] ** 2; if (Math.abs(g[i]) > 1e-7 || m[i] !== 0) t[i] -= rate * (m[i] / (1 - 0.9 ** s)) / (Math.sqrt(v[i] / (1 - 0.999 ** s)) + 1e-8); } }
    const got = C.learn(net, few, 1, { epochs: 3, batch: 64, lr: 0.003 }); let far = 0, moved = 0; got.forEach((z, i) => { far = Math.max(far, Math.abs(z - t[i])); if (Math.abs(z - w[i]) > 1e-4) moved++; });
    ok("!! *** THE TEACHING IS THE REGISTERED ONE ***: the logistic loss with the two words weighing the same, Adam, the rate on its cosine to 0, the last point: worked out here a second way", far < 2e-4 && moved > 60 && n1 > 5 && n1 < 35, J([far, moved, n1]));
    const a = C.learn(net, L, 7, SMALL), b = C.learn(net, L, 7, SMALL), c = C.learn(net, L, 8, SMALL), long = C.learn(net, L, 7, { ...SMALL, epochs: 4 });
    ok("!! the same seed gives the same weights and another shuffles otherwise; the net itself is not touched; lessons of one word are refused, and a circuit told more", hashWeights(a) === hashWeights(b) && hashWeights(a) !== hashWeights(c) && hashWeights(a) !== hashWeights(long) && hashWeights(net.getParams()) === from.weightsHash && a.length === 454 && throws(() => C.learn(net, { X: L.X, Y: L.Y.map(() => 0) }, 1, SMALL)) && throws(() => { const n = netOf(from.s, w); n.inObs = Array.from(n.inObs, (q, i) => (i ? q : 13)); C.learn(n, L, 1, SMALL); }));
    const cost = (u, l) => { const p = Float64Array.from(u), n = l.Y.reduce((q, z) => q + z, 0), N = l.Y.length, wq = [N / (2 * (N - n)), N / (2 * n)]; return l.X.reduce((q, z, i) => { const o = C.passOf(net, p, z); return q + wq[l.Y[i]] * Math.log1p(Math.exp(l.Y[i] ? -o : o)); }, 0) / N; }, own = C.learn(net, LES.COPY, 7, SMALL);
    ok("!! the pupil moves towards the teacher: its loss on the lessons falls, by more than a third on the late numbers and by less on its own, where the two words cannot be told apart from the wall on", cost(a, L) < 0.67 * cost(w, L) && cost(own, LES.COPY) < cost(w, LES.COPY) && cost(own, LES.COPY) > 2 * cost(a, L), J([[w, L], [a, L], [w, LES.COPY], [own, LES.COPY]].map(([u, l]) => +cost(u, l).toFixed(4))));
});

console.log("\n4. THE FLIGHTS (round 36's lives and a look's, not the round's)");
section(() => {
    const k = 5, from = ON.startOf(k, files.r35), w = unpackWeights(from.weights), d = C.drawJob(k, files, { teach: SMALL, lives: ON.LIVES, lessons: LES }), L = fly36("LONGER", k), F = fly36("FINER", k), mdl = files.r36.find((r) => r.kind === "model");
    ok("!! *** THE FLIES ARE ROUND 36'S ***: on round 36's lives BEFORE, LONGER, FINER and the model fly to the bit as committed there", J(d.flights.BEFORE) === J(pick(L.before)) && J(d.flights.LONGER) === J(pick(L.after)) && J(d.flights.FINER) === J(pick(F.after)) && J(d.flights.MODEL) === J(pick(mdl)) && d.from === from.weightsHash && d.longer === L.weightsHash && d.finer === F.weightsHash && d.s === from.s, J([d.flights.BEFORE.score, d.flights.FINER.score]));
    const t = (way, l) => C.learn(netOf(from.s, w), l, 30000 + from.s, SMALL), c = t("COPY", LES.COPY), dc = t("DCOPY", LES.DCOPY), e = C.drawJob(k, files, { teach: SMALL, lives: FEW, lessons: LES }), fl = (act) => J(pick(flightOf(act, FEW, { near: true }))), late = (u) => { const n = netOf(from.s, u), l = new C.Late(2); return (o) => n.act(l.see(o)); }, plain = (u) => { const n = netOf(from.s, u); return (o) => n.act(o); };
    ok("!! COPY is the fly taught on its own numbers and flies on them; DCOPY is taught and flies on the late ones; DELAYED is the fly before, late; seed 30,000 more than the try's", e.taught.COPY.weightsHash === hashWeights(c) && e.taught.DCOPY.weightsHash === hashWeights(dc) && hashWeights(c) !== hashWeights(dc) && J(e.flights.COPY) === fl(plain(c)) && J(e.flights.DCOPY) === fl(late(dc)) && J(e.flights.DELAYED) === fl(late(w)) && new Set(["BEFORE", "COPY", "DELAYED", "DCOPY"].map((x) => J(e.flights[x]))).size === 4 && hashWeights(unpackWeights(e.taught.COPY.weights)) === hashWeights(c));
    const cap = flightOf((o) => [o[0] > 0 && o[1] >= 1 ? 1 : -1], FEW, { near: true });
    ok("!! CAP jumps on the first tick the size reads 1: about 2.1 cells out, at every strike and at no pass, no life lost", J(e.flights.CAP) === J(pick(cap)) && cap.dist > 1.9 && cap.dist < 2.3 && cap.caught === 0 && cap.jumps.pass === 0 && C.HAND({ 0: 1, 1: 0.999 })[0] < 0 && C.HAND({ 0: 0, 1: 1 })[0] < 0, String(cap.dist));
    // the wall itself, as the registration says it: from the first tick the size reads 1 the circuit's two numbers never change again while the strike lasts
    { const env = new EscapeEnv({ maxSteps: 160, takeoff: true, near: true }); let ticks = 0, changed = 0, passes = 0; for (const seed of FEW) { let o = env.reset(seed), done = false, on = null; while (!done) { const mv = env.mover; if (mv !== on) on = mv; if (mv && o[0] && o[1] >= 1) { if (mv.kind !== "strike") passes++; mv.seen = (mv.seen || 0) + 1; if (mv.seen > 1) { ticks++; if (o[1] !== 1 || o[2] !== 1) changed++; } else if (o[2] !== 1) changed++; } const r = env.step([-1]); o = r.obs; done = r.done; } }
        ok("!! *** THE WALL ***: from the first tick a strike's size reads 1 both of the circuit's numbers stay 1 to the end, and no pass gets there", ticks > 60 && changed === 0 && passes === 0, J([ticks, changed, passes])); }
    const TINY = { maxSteps: 160, iters: 3, pop: 6, sigma: 0.14, lr: 0.05, trainEps: 2, fresh: true, battery: 12 }, mk = (o = {}) => new EscapeEnv({ maxSteps: 160, report: "return", takeoff: true, near: true, ...o });
    const tr = [["harmed", { ...TINY, sigma: 0.5, lr: 2 }], ["calm", { ...TINY, sigma: 0.03, lr: 0.002, iters: 4, pop: 8 }]].flatMap(([n, rec]) => (n === "calm" ? [2, 6, 7, 17] : [3]).map((q) => { const f = ON.startOf(q, files.r35), u = unpackWeights(f.weights), fly = () => { const p = netOf(f.s, u), l = new C.Late(2); return { act: (o) => p.act(l.see(o)), getParams: () => p.getParams(), setParams: (z) => p.setParams(z), paramCount: () => 454 }; }, dims = { obsDim: R35.OBS_DIM, actDim: 1, maxSteps: 160, policyFactory: fly };
        const walk = trainDockES({ envFactory: mk, ...dims, iters: rec.iters, pop: rec.pop, sigma: rec.sigma, lr: rec.lr, trainEps: rec.trainEps, seed: 20000 + f.s, freshEpisodes: true, batteryEps: rec.battery }), own = evaluate(u, { envFactory: mk, ...dims, episodes: rec.battery }).avgReturn, wins = walk.best.avgReturn > own + 1e-9, r = C.trainJob(q, files, { recipe: rec, lives: FEW }), end = wins ? walk.params : u;
        const p = netOf(f.s, end), l = new C.Late(2); return { n, q, wins, right: r.itself === !wins && r.own.itself === own && r.own.best === walk.best.avgReturn && r.weightsHash === hashWeights(end) && r.from === f.weightsHash && J(r.flight) === J(pick(flightOf((o) => p.act(l.see(o)), FEW, { near: true }))) && r.delay === 2 }; }));
    ok("!! *** DTRAINED IS ROUND 36'S TRAINING BEHIND THE DELAY ***: trained, chosen and flown on the late numbers, seed 20,000 more; the fly itself kept when nothing beats it: worked out here a second way", tr.length === 5 && tr.every((q) => q.right) && tr.filter((q) => q.wins).length >= 2 && tr.filter((q) => !q.wins).length >= 2, J(tr));
    ok("!! left to itself it is round 36's finer recipe", /recipe = ON\.RECIPES\.FINER, lives = livesOf\(k\)/.test(src("tools/ship/flyEscapeCopy.mjs")) && ON.RECIPES.FINER.battery === 1000 && ON.RECIPES.FINER.sigma === 0.07 && ON.RECIPES.FINER.lr === 0.0125);
});

console.log("\n5. THE RECORDS (made here, on the committed flies)");
/** Good records: the model at 0.9577 on every draw, a way's score less the model's f(way, i). */
function planted(f) {
    const fl = (score, dist = 2) => ({ score, caught: 0, dist, strikes: 1.9, jumps: { strike: 1.8, pass: 0, none: 0 }, lives: 8000 }), pk = (w) => ({ weightCount: w.length, weights: packWeights(w), weightsHash: hashWeights(w) }), out = [], D = { MODEL: 1.42, CAP: 2.08, BEFORE: 2.8 };
    C.KS.forEach((k, i) => {
        const from = ON.startOf(k, files.r35), w = unpackWeights(from.weights), s = (way) => 0.9577 + (way === "MODEL" ? 0 : f(way, i)), id = { k, s: from.s, from: from.weightsHash }; w[0] += 0.5;
        out.push({ kind: "draw", ...id, longer: fly36("LONGER", k).weightsHash, finer: fly36("FINER", k).weightsHash, teach: { ...C.TEACH }, lessons: { ticks: 110651, jumps: 2508 }, taught: { COPY: pk(w), DCOPY: pk(w) }, flights: Object.fromEntries(C.DRAW_WAYS.map((way) => [way, fl(s(way), (D[way] ?? 2) + 0.001 * i)])) });
        out.push({ kind: "train", ...id, delay: 2, recipe: { ...ON.RECIPES.FINER }, own: { itself: 0.95, best: 0.951 }, itself: false, ...pk(w), history: [{ it: 0, ret: 0.95 }], flight: fl(s("DTRAINED"), 2.2) });
    });
    return [...out, { ...out[0], kind: "redraw" }, { ...out[1], kind: "retrain" }];
}
section(() => {
    const rd = (f) => C.reading(planted(f), files), wordsOf = (R) => Object.keys(C.ASKED).map((q) => R.tests[q].i).join(""), some = { CAP: -0.0009, BEFORE: -0.002, LONGER: -0.0019, FINER: -0.0015, COPY: -0.001, DELAYED: -0.003, DCOPY: -0.0001, DTRAINED: -0.0008 };
    const as = rd((w) => some[w]), turned = rd((w) => -some[w]), even = rd((w, i) => (i % 2 ? 1 : -1) * 0.0001 * (1 + C.WAYS.indexOf(w))), all = (R) => Object.entries(C.ASKED).every(([q]) => R.tests[q].word === (C.WORDS[q] || C.REPEATS[q])[R.tests[q].i]);
    ok("!! as expected: Q WORSE, BETTER, WORSE, WORSE, BETTER and R as it was; every sign turned, every word turned; half and half, CANNOT nine times", wordsOf(as) === "101100011" && wordsOf(turned) === "010011100" && wordsOf(even) === "222222222" && [as, turned, even].every((R) => R.checks.length === 0 && all(R)), J([as, turned, even].map(wordsOf)) + J(as.checks.slice(0, 2)));
    // every question reads its own two ways: one way at a time put above all the others
    const own = C.WAYS.filter((w) => w !== "MODEL" && w !== "CAP" && w !== "DELAYED").every((way) => { const R = rd((w) => (w === way ? 0.001 : 0)); return Object.entries(C.ASKED).every(([q, [a, b]]) => R.tests[q].i === (a === way ? 0 : b === way ? 1 : 2) && (a === way || b === way || R.tests[q].ties === 64)); });
    ok("!! *** EACH QUESTION READS ITS OWN TWO WAYS ***: one way at a time put above the rest turns the questions it is in and no other; equal is a tie and is left out", own && as.tests.Q1.below === 64 && near(as.tests.Q1.p * 2 ** 63, 1));
    const edge = (n) => rd((w, i) => (w === "COPY" ? (i < n ? 0.001 : -0.001) : 0)).tests.Q1;
    ok("!! alpha 0.01, two-sided: 43 of 64 above is told (p 0.00815), 42 is not (0.017); 21 and 22 the same below", edge(43).i === 0 && edge(42).i === 2 && edge(21).i === 1 && edge(22).i === 2 && near(edge(43).p, 0.0081469, 1e-6) && edge(42).p > 0.01, J([edge(43).p, edge(42).p]));
    ok("!! HELD where a word of round 36's is had again, and not where it is not", ["R1", "R2", "R3", "R4"].every((q) => as.tests[q].held === true && turned.tests[q].held === false && even.tests[q].held === false) && !("held" in as.tests.Q1));
    const wob = rd((w, i) => some[w] + (w === "COPY" ? 0.0002 * (i % 2 ? 1 : -1) : 0)), x = wob.ways.COPY, se = 0.0002 * Math.sqrt(64 / 63) / 8;
    ok("!! described: the mean difference from the model with 99% over draws, the part of BEFORE's gap closed, the jump's distance, nearest and farthest", near(x.less, -0.001) && near(x.lo, -0.001 - 2.6561 * se) && near(x.hi, -0.001 + 2.6561 * se) && near(x.closed, 0.5) && near(wob.gap, 0.002) && near(wob.ways.MODEL.closed, 1) && near(wob.ways.DELAYED.closed, -0.5) && near(wob.ways.CAP.dist, 2.08 + 0.001 * 31.5) && near(wob.ways.MODEL.nearest, 1.42) && near(wob.ways.BEFORE.farthest, 2.863) && x.caught === 0 && wob.itself === 0, J(x));
    const good = planted((w) => some[w]), on = (kind, k, f) => good.map((r) => (r.kind === kind && r.k === k ? f(r) : r)), fly = (r, way, y) => ({ ...r, flights: { ...r.flights, [way]: { ...r.flights[way], ...y } } }), bent = (r) => { const w = unpackWeights(r.weights).slice(1); return { ...r, weights: packWeights(w), weightCount: w.length, weightsHash: hashWeights(w) }; };
    const broke = [["a draw missing", good.filter((r) => !(r.kind === "draw" && r.k === 5))], ["a training missing", good.filter((r) => !(r.kind === "train" && r.k === 5))], ["a draw twice", [...good, good[4]]], ["a training twice", [...good, good[5]]], ["a draw not registered", [...good, { ...good[4], k: 12 }]], ["a training not registered", [...good, { ...good[5], k: 67 }]], ["another kind", [...good, { kind: "fly", k: 1 }]],
        ["another start", on("draw", 5, (r) => ({ ...r, from: "x" }))], ["another try", on("draw", 5, (r) => ({ ...r, s: 4205 }))], ["another LONGER", on("draw", 5, (r) => ({ ...r, longer: r.finer }))], ["another FINER", on("draw", 5, (r) => ({ ...r, finer: r.longer }))], ["taught longer", on("draw", 5, (r) => ({ ...r, teach: { ...r.teach, epochs: 9 } }))], ["other lessons", on("draw", 5, (r) => ({ ...r, lessons: { ticks: 110651, jumps: 2509 } }))], ["no lessons", good.map((r) => (r.kind.endsWith("draw") ? { ...r, lessons: { ticks: 9, jumps: 0 } } : r))],
        ["COPY's weights do not hash", on("draw", 5, (r) => ({ ...r, taught: { ...r.taught, COPY: { ...r.taught.COPY, weightsHash: "x" } } }))], ["DCOPY a weight short", on("draw", 5, (r) => ({ ...r, taught: { ...r.taught, DCOPY: bent(r.taught.DCOPY) } }))], ["a way missing", on("draw", 5, (r) => { const f = { ...r.flights }; delete f.CAP; return { ...r, flights: f }; })], ["4,000 lives", on("draw", 5, (r) => fly(r, "DCOPY", { lives: 4000 }))], ["no score", on("draw", 5, (r) => fly(r, "MODEL", { score: null }))], ["a score of 2", on("draw", 5, (r) => fly(r, "COPY", { score: 2 }))],
        ["a training from another fly", on("train", 5, (r) => ({ ...r, from: "x" }))], ["a training of another try", on("train", 5, (r) => ({ ...r, s: 4205 }))], ["another recipe", on("train", 5, (r) => ({ ...r, recipe: { ...ON.RECIPES.LONGER } }))], ["another delay", on("train", 5, (r) => ({ ...r, delay: 1 }))], ["a training's weights do not hash", on("train", 5, (r) => ({ ...r, weightsHash: "x" }))], ["a training a weight short", on("train", 5, bent)], ["kept against its own returns", on("train", 5, (r) => ({ ...r, itself: true }))], ["unchanged with new weights", on("train", 5, (r) => ({ ...r, itself: true, own: { itself: 0.95, best: 0.94 } }))], ["a training on 4,000 lives", on("train", 5, (r) => ({ ...r, flight: { ...r.flight, lives: 4000 } }))],
        ["no second draw", good.filter((r) => r.kind !== "redraw")], ["no second training", good.filter((r) => r.kind !== "retrain")], ["the second draw another", good.map((r) => (r.kind === "redraw" ? fly(r, "DCOPY", { score: 0.95 }) : r))], ["the second training another", good.map((r) => (r.kind === "retrain" ? { ...r, own: { itself: 0.95, best: 0.9510001 } } : r))], ["the second draw twice", [...good, good.at(-2)]]];
    const bad = broke.filter(([, L]) => { const q = C.reading(L, files); return !(q.checks.length > 0 && q.tests === null); }).map(([n]) => n);
    ok(`!! checkRecords passes the planted good set, and each of ${broke.length} broken sets is refused with nothing weighed`, C.checkRecords(good, files).length === 0 && bad.length === 0, bad.join("; "));
    ok("!! another round 35 file, another round 36 file or none is refused", [{ ...files, r35sha: "0" }, { ...files, r36sha: "0" }, null].every((f) => { const q = C.reading(good, f); return q.checks.length === 1 && q.tests === null; }));
    const L = C.readingLines(as), F = C.readingLines(C.reading(broke[0][1], files));
    ok("readingLines prints the checks, nine questions and their words, then the nine ways; a failed check is the first line", L.length === 1 + 18 + 1 + 9 + 1 && Object.keys(C.ASKED).every((q, i) => L[1 + 2 * i].startsWith(q + ", ") && L[2 + 2 * i].trim() === as.tests[q].word) && C.WAYS.every((w, i) => L[20 + i].trim().startsWith(w + " ")) && /HELD$/.test(L[11]) && !/NOT HOLD/.test(L.join()) && C.readingLines(turned).filter((l) => /DID NOT HOLD$/.test(l)).length === 4 && /^A CHECK FAILED/.test(F[0]) && F.length > 1);
});

console.log("\n6. THE COMMAND");
section(() => {
    ok("!! the command's words: run (with --jobs N), read, draw K, train K, redraw, retrain -- and others are not words", J(C.parseArgs(["run"])) === J({ cmd: "run", jobs: 4 }) && J(C.parseArgs(["run", "--jobs", "2"])) === J({ cmd: "run", jobs: 2 }) && J(C.parseArgs(["draw", "66"])) === J({ cmd: "draw", k: 66 }) && J(C.parseArgs(["train", "1"])) === J({ cmd: "train", k: 1 }) && J(C.parseArgs(["read"])) === J({ cmd: "read" }) && J(C.parseArgs(["redraw"])) === J({ cmd: "redraw" }) && J(C.parseArgs(["retrain"])) === J({ cmd: "retrain" })
        && [["draw", "12"], ["train", "67"], ["draw"], ["redraw", "1"], ["bogus"], [], ["read", "x"], ["run", "--jobs", "0"], null].every((a) => C.parseArgs(a) === null));
    const c = src("tools/ship/takeFlyEscapeCopy.mjs");
    ok("!! the command is this round's: every draw and every training, both again for the first draw, the two files as committed, no score or return printed", /import \* as EC from "\.\/flyEscapeCopy\.mjs"/.test(c) && /print\(EC\.drawJob\(args\.k, files\(\)\)\)/.test(c) && /print\(EC\.trainJob\(args\.k, files\(\)\)\)/.test(c) && /print\(\{ \.\.\.EC\.drawJob\(EC\.KS\[0\], files\(\)\), kind: "redraw" \}\)/.test(c) && /print\(\{ \.\.\.EC\.trainJob\(EC\.KS\[0\], files\(\)\), kind: "retrain" \}\)/.test(c)
        && /for \(const again of \["redraw", "retrain"\]\)/.test(c) && /for \(const k of EC\.KS\) for \(const kind of \["draw", "train"\]\)/.test(c) && /f\.r35sha !== EC\.ON\.C35_SHA256 \|\| f\.r36sha !== EC\.R36_SHA256\) throw/.test(c) && !/console\.log\([^\n]*(score|flight|own\.|history|\brecs\b)/.test(c.replace("; no score or return is printed`", "`")));
    const me = src("tools/ship/flyEscapeCopy-selfcheck.mjs").split("// ==" + "= THE VERDICT")[0].replace(/\/\/.*$/gm, ""), jobs = [...me.matchAll(/C\.(?:drawJob|trainJob)\((?:k|q), files([^)]*)\)/g)].map((m) => m[1]);
    ok("!! BEFORE THE VERDICT THIS GATE TEACHES AND TRAINS NO FLY AS REGISTERED, FLIES NONE ON THE ROUND'S LIVES, READS NO RECORD OF THE ROUND, and starts no process", jobs.length === 3 && jobs.every((x) => /lives: (FEW|ON\.LIVES)/.test(x) && /(teach: SMALL|recipe: rec)/.test(x)) && !/flightOf\([^\n]*livesOf|C\.lessonsOf\(\d\)|ENG, C\.RESULTS/.test(me.split("const me = ")[0]) && !/node:child_process/.test(me.split("const me = ")[0]));
});

console.log(`\nflyEscapeCopy-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails ? 1 : 0);
