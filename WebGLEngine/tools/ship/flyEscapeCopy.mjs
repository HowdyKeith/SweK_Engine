// WebGLEngine/tools/ship/flyEscapeCopy.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ESCAPE ROUND 37 OF THIS SERIES (registered in brain/FLY_ESCAPE_COPY_WIP.md before this file existed). Round 36's 64 flies are shown the published Giant Fiber model's jump: as they are (COPY), and with
// their two numbers of a mover reaching them two ticks late, the model's own delay (DCOPY). DTRAINED has the delay and round 36's finer training instead. Each draw has 8,000 lives of its own, on which
// nine ways are flown; five questions against the model and between the ways, and round 36's four again; exact sign tests over the 64 draws at alpha 0.01. The command is
// tools/ship/takeFlyEscapeCopy.mjs; the gate tools/ship/flyEscapeCopy-selfcheck.mjs.
//
//   ON (round 36's library), R36_SHA256, KS, WAYS, DELAY, TEACH, LIVES_EACH, RESULTS, ALPHA, WORDS, REPEATS, WAS
//   livesOf(k, n?)                       draw k's own lives
//   Late(n)                              see(obs) -> obs with the size and the looming rate of n ticks ago (0 until there are such); forgets at an episode's first tick and when no mover is there
//   DelayedPolicy(policy, n)             the same circuit behind a Late: act, getParams, setParams, paramCount
//   HAND                                 the hand rule: jump when the size reads 1
//   lessonsOf(delay, seeds)              { X: [size, looming][] as the pupil is told them, Y: the model's word (1 jump) }, a tick each, from a fly that never jumps
//   passOf(net, th, x, G, d)             the read-out before its tanh; with G, adds its gradient times d(read-out)
//   lifeMark(lives), lessonMark(lessons)  what a record says it was made with: how many, and a number every one of them is in
//   registeredLessons()                  the marks of the registered lessons, COPY's and DCOPY's
//   learn(net, lessons, seed, teach?)    the taught weights (Float32Array): the last point, nothing chosen
//   filesOf(read, sha), drawJob(k, files, o?), trainJob(k, files, o?), checkRecords(lines, files), reading(lines, files), readingLines(R), parseArgs(argv)
"use strict";
import * as ON from "./flyEscapeOn.mjs";
import { flightOf } from "./flyEscapeModelJump.mjs";
import { gfFly } from "./flyEscapeGfModel.mjs";
import { hashWeights, packWeights, unpackWeights } from "./paintingFly.mjs";
import { mulberry32, REC_STEPS } from "../../brain/rl/paintCircuitPolicy.mjs";
import { EscapeEnv } from "../../brain/rl/escapeEnv.mjs";
import { mixedLives } from "../../brain/rl/mixedLives.mjs";

export { ON };
const C35 = ON.C35, ROUND = C35.ROUND, WEIGHT = C35.WEIGHT, SCENE = Object.freeze({ near: true }), J = JSON.stringify, meanOf = (v) => v.reduce((a, b) => a + b, 0) / v.length;
export const R36_SHA256 = "ae38b3337844e13eb8b102d8705d249e13b80921d3e87d01ef5ab4bba5836185", RESULTS = "brain/flyEscapeCopyRound.jsonl", KS = ON.KS, ALPHA = 0.01, DELAY = 2, SIZE = 1, LOOM = 2;
export const WAYS = Object.freeze(["MODEL", "CAP", "BEFORE", "LONGER", "FINER", "COPY", "DELAYED", "DCOPY", "DTRAINED"]), DRAW_WAYS = Object.freeze(WAYS.slice(0, 8));
export const LIVES_EACH = 8000, LIVES_BASE = 1100000000, LIVES_STEP = 10000, livesOf = (k, n = LIVES_EACH) => mixedLives(LIVES_BASE + LIVES_STEP * k, n);
export const TEACH = Object.freeze({ base: 1200000000, lives: 1500, epochs: 8, batch: 256, lr: 0.003, seed: 30000 });
const against = (lead, than, tail) => Object.freeze([`${lead} BETTER THAN ${than}`, `${lead} WORSE THAN ${than}`, tail]);
export const WORDS = Object.freeze({
    Q1: against("SHOWN THE JUMP, THE CIRCUIT AS IT IS ESCAPES", "THE MODEL", "SHOWN THE JUMP, THE CIRCUIT AS IT IS CANNOT BE TOLD APART FROM THE MODEL"),
    Q2: against("SHOWN THE JUMP, THE CIRCUIT AS IT IS ESCAPES", "TRAINED ON IN FINER STEPS", "SHOWN THE JUMP, THE CIRCUIT AS IT IS CANNOT BE TOLD APART FROM TRAINED ON IN FINER STEPS"),
    Q3: against("WITH THE MODEL'S DELAY AND SHOWN THE JUMP, THE CIRCUIT ESCAPES", "THE MODEL", "WITH THE MODEL'S DELAY AND SHOWN THE JUMP, THE CIRCUIT CANNOT BE TOLD APART FROM THE MODEL"),
    Q4: against("WITH THE MODEL'S DELAY AND TRAINED ON, THE CIRCUIT ESCAPES", "THE MODEL", "WITH THE MODEL'S DELAY AND TRAINED ON, THE CIRCUIT CANNOT BE TOLD APART FROM THE MODEL"),
    Q5: Object.freeze(["WITH THE DELAY, BEING SHOWN THE JUMP GIVES A BETTER FLY THAN TRAINING ON", "WITH THE DELAY, BEING SHOWN THE JUMP GIVES A WORSE FLY THAN TRAINING ON", "WITH THE DELAY, BEING SHOWN THE JUMP CANNOT BE TOLD APART FROM TRAINING ON"]),
});
/** What is weighed against what: this round's five, then round 36's four again with the word each had. */
export const ASKED = Object.freeze({ Q1: ["COPY", "MODEL"], Q2: ["COPY", "FINER"], Q3: ["DCOPY", "MODEL"], Q4: ["DTRAINED", "MODEL"], Q5: ["DCOPY", "DTRAINED"], R1: ["LONGER", "BEFORE"], R2: ["FINER", "BEFORE"], R3: ["LONGER", "MODEL"], R4: ["FINER", "MODEL"] });
export const REPEATS = Object.freeze({ R1: ON.WORDS.Q1, R2: ON.WORDS.Q2, R3: ON.WORDS.Q3, R4: ON.WORDS.Q4 }), WAS = Object.freeze({ R1: 0, R2: 0, R3: 1, R4: 1 });

/** See the header. */
export class Late {
    constructor(n) { if (!Number.isInteger(n) || n < 0) throw new Error(`flyEscapeCopy.Late: a whole number of ticks from 0 (got ${n})`); this.n = n; this.h = []; }
    see(obs) {
        if (obs[10] === 0) this.h = [];                       // an episode's first tick
        if (obs[0] === 0) { this.h = []; return obs; }        // no mover: the last one is gone, and both numbers read 0 as they are
        this.h.push([obs[SIZE], obs[LOOM]]); if (this.h.length > this.n + 1) this.h.shift();
        const then = this.h.length > this.n ? this.h[0] : [0, 0], o = Float32Array.from(obs); o[SIZE] = then[0]; o[LOOM] = then[1]; return o;
    }
}
export class DelayedPolicy {
    constructor(policy, n = DELAY) { this.net = policy; this.late = new Late(n); }
    act(obs) { return this.net.act(this.late.see(obs)); }
    getParams() { return this.net.getParams(); }
    setParams(w) { this.net.setParams(w); return this; }
    paramCount() { return this.net.paramCount(); }
}
export const HAND = (o) => [o[0] > 0 && o[SIZE] >= 1 ? 1 : -1];

/** See the header. The model is told the scene as it always is; the pupil's two numbers are `delay` ticks late. */
export function lessonsOf(delay, seeds = mixedLives(TEACH.base, TEACH.lives), { scene = SCENE, model = ON.MODEL } = {}) {   // 2026-12-25 (escape round 38): another scene and the model's settings in it; without them nothing changes
    const env = new EscapeEnv({ maxSteps: C35.RECIPE.maxSteps, takeoff: true, ...scene }), X = [], Y = [];
    for (const seed of seeds) {
        const word = gfFly(model.volts, model.tick), late = new Late(delay); let o = env.reset(seed), done = false;
        while (!done) { const told = late.see(o); X.push([told[SIZE], told[LOOM]]); Y.push(word(o)[0] > 0 ? 1 : 0); const r = env.step([-1]); o = r.obs; done = r.done; }
    }
    return { X, Y };
}
/** See the header: a record carries these, so that which lives and which lessons it was made with is read from it and not taken on trust. */
export const lifeMark = (lives) => ({ n: lives.length, key: lives.reduce((a, x) => (Math.imul(a, 31) + x) >>> 0, 7) });
export const lessonMark = ({ X, Y }) => ({ ticks: Y.length, jumps: Y.reduce((a, b) => a + b, 0), hash: hashWeights(Float32Array.from([...X.flat(), ...Y])) });
let marks = null; const own = new Map(), ownLives = (k) => { if (!own.has(k)) own.set(k, J(lifeMark(livesOf(k)))); return own.get(k); };
export const registeredLessons = () => (marks ??= { COPY: lessonMark(lessonsOf(0)), DCOPY: lessonMark(lessonsOf(DELAY)) });
/** See the header. `net` is a MaskedCircuitPolicy told the size and the looming rate alone; th its weights in its own order, in doubles; x = [size, looming]. */
export function passOf(net, th, x, G = null, of = null) {
    const nI = net.Win.length, U = net.units, nE = net.Wrec.length, nO = net.out.length, at = { b: nI, e: nI + U, o: nI + U + nE, b2: nI + U + nE + nO }, H = [new Float64Array(U)], live = (h) => { for (let u = 0; u < U; u++) if (!(h[u] > 0)) h[u] = 0; };
    for (let u = 0; u < U; u++) H[0][u] = th[at.b + u];
    for (let i = 0; i < nI; i++) H[0][net.inUnit[i]] += th[i] * x[net.inObs[i] - SIZE];
    live(H[0]);
    for (let s = 0; s < REC_STEPS; s++) { const a = H[s], g = Float64Array.from(a); for (let e = 0; e < nE; e++) g[net.to[e]] += th[at.e + e] * a[net.from[e]]; live(g); H.push(g); }
    const top = H[REC_STEPS]; let out = th[at.b2]; for (let k = 0; k < nO; k++) out += th[at.o + k] * top[net.out[k]];
    if (!G) return out;
    const d = of(out); G[at.b2] += d; let back = new Float64Array(U);
    for (let k = 0; k < nO; k++) { G[at.o + k] += d * top[net.out[k]]; back[net.out[k]] += d * th[at.o + k]; }
    for (let s = REC_STEPS; s >= 1; s--) {
        for (let u = 0; u < U; u++) if (!(H[s][u] > 0)) back[u] = 0;
        const a = H[s - 1], down = Float64Array.from(back);
        for (let e = 0; e < nE; e++) { const b = back[net.to[e]]; if (b !== 0) { G[at.e + e] += b * a[net.from[e]]; down[net.from[e]] += b * th[at.e + e]; } }
        back = down;
    }
    for (let u = 0; u < U; u++) if (!(H[0][u] > 0)) back[u] = 0;
    for (let u = 0; u < U; u++) G[at.b + u] += back[u];
    for (let i = 0; i < nI; i++) G[i] += back[net.inUnit[i]] * x[net.inObs[i] - SIZE];
    return out;
}
/** See the header. The logistic loss, the two words of the same total weight; Adam with its rate on a cosine to 0. */
export function learn(net, { X, Y }, seed, { epochs, batch, lr } = TEACH) {
    if (![...net.inObs].every((o) => o === SIZE || o === LOOM)) throw new Error("flyEscapeCopy.learn: this circuit is told more than the size and the looming rate");
    const th = Float64Array.from(net.getParams()), n = th.length, N = Y.length, jumps = Y.reduce((a, b) => a + b, 0); if (!jumps || jumps === N) throw new Error("flyEscapeCopy.learn: the lessons hold one word only");
    const weight = [N / (2 * (N - jumps)), N / (2 * jumps)], m = new Float64Array(n), v = new Float64Array(n), G = new Float64Array(n), order = Array.from({ length: N }, (_, i) => i), r = mulberry32(seed), total = epochs * Math.ceil(N / batch); let t = 0;
    for (let ep = 0; ep < epochs; ep++) {
        for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
        for (let q = 0; q < N; q += batch) {
            const end = Math.min(N, q + batch); G.fill(0);
            for (let z = q; z < end; z++) { const i = order[z]; passOf(net, th, X[i], G, (out) => weight[Y[i]] * (1 / (1 + Math.exp(-out)) - Y[i])); }
            t++; const rate = lr * 0.5 * (1 + Math.cos(Math.PI * t / total)), c1 = 1 - 0.9 ** t, c2 = 1 - 0.999 ** t;
            for (let i = 0; i < n; i++) { const g = G[i] / (end - q); m[i] = 0.9 * m[i] + 0.1 * g; v[i] = 0.999 * v[i] + 0.001 * g * g; th[i] -= rate * (m[i] / c1) / (Math.sqrt(v[i] / c2) + 1e-8); }
        }
    }
    return Float32Array.from(th);
}

/** The committed files the round stands on: round 35's, round 36's. read(path) gives bytes, sha(bytes) their sha256. */
export function filesOf(read, sha) { const f = (p) => { const b = read(p); return [b.toString("utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), sha(b)]; }, [r35, r35sha] = f(C35.RESULTS), [r36, r36sha] = f(ON.RESULTS); return { r35, r35sha, r36, r36sha }; }
const netOf = (s, w) => { const p = ROUND.policyOf("NOSTART", s); p.setParams(w); return p; }, plain = (s, w) => { const p = netOf(s, w); return (o) => p.act(o); }, behind = (s, w) => { const p = new DelayedPolicy(netOf(s, w)); return (o) => p.act(o); };
const flown = (act, lives) => { const f = flightOf(act, lives, SCENE); return { score: f.score, caught: f.caught, dist: f.dist, strikes: f.strikes, jumps: f.jumps, lives: f.lives }; };
const on36 = (arm, k, files) => { const r = files.r36.find((x) => x.kind === "fly" && x.arm === arm && x.k === k); if (!r) throw new Error(`flyEscapeCopy: round 36 has no ${arm} fly of draw ${k}`); return r; };
const packed = (w) => ({ weightCount: w.length, weights: packWeights(w), weightsHash: hashWeights(w) });
/** A draw's record: its fly taught both ways, and the eight ways that need no long training flown on its lives. o = { teach, lives, lessons } is a gate's. */
export function drawJob(k, files, { teach = TEACH, lives = livesOf(k), lessons = null } = {}) {
    const from = ON.startOf(k, files.r35), w = unpackWeights(from.weights), s = from.s, L = on36("LONGER", k, files), F = on36("FINER", k, files), told = lessons || { COPY: lessonsOf(0), DCOPY: lessonsOf(DELAY) };
    const taught = Object.fromEntries(["COPY", "DCOPY"].map((way) => [way, learn(netOf(s, w), told[way], teach.seed + s, teach)]));
    const acts = { MODEL: gfFly(ON.MODEL.volts, ON.MODEL.tick), CAP: HAND, BEFORE: plain(s, w), LONGER: plain(s, unpackWeights(L.weights)), FINER: plain(s, unpackWeights(F.weights)), COPY: plain(s, taught.COPY), DELAYED: behind(s, w), DCOPY: behind(s, taught.DCOPY) };
    return { kind: "draw", k, s, from: from.weightsHash, longer: L.weightsHash, finer: F.weightsHash, teach: { ...teach }, lessons: { COPY: lessonMark(told.COPY), DCOPY: lessonMark(told.DCOPY) }, lives: lifeMark(lives), taught: { COPY: packed(taught.COPY), DCOPY: packed(taught.DCOPY) }, flights: Object.fromEntries(DRAW_WAYS.map((way) => [way, flown(acts[way], lives)])) };
}
/** A draw's DTRAINED record: round 36's finer training behind the delay, flown on the draw's lives. */
export function trainJob(k, files, { recipe = ON.RECIPES.FINER, lives = livesOf(k) } = {}) {
    const from = ON.startOf(k, files.r35), w = unpackWeights(from.weights), res = ON.carryOn(() => new DelayedPolicy(netOf(from.s, w)), recipe, ON.SEED_ON + from.s), itself = !ON.isAbove(res.own.best, res.own.itself), u = itself ? w : res.params;
    return { kind: "train", k, s: from.s, from: from.weightsHash, delay: DELAY, recipe: { ...recipe }, own: res.own, itself, ...packed(u), history: res.history, lives: lifeMark(lives), flight: flown(behind(from.s, u), lives) };
}

const flightOk = (f) => !!f && Number.isFinite(f.score) && f.score >= 0 && f.score <= 1 && Number.isInteger(f.caught) && f.caught >= 0 && f.lives === LIVES_EACH && (f.dist === null || Number.isFinite(f.dist)) && Number.isFinite(f.jumps?.pass);
const weightsOk = (r) => { let w = null; try { w = unpackWeights(r.weights); } catch { /* false below */ } return !!w && w.length === WEIGHT && r.weightCount === WEIGHT && w.every(Number.isFinite) && hashWeights(w) === r.weightsHash; };
/** [] when both committed files are the ones registered, every draw is there once, taught and trained as registered from its committed fly, and draw 1 done again is the same. */
export function checkRecords(lines, files) {
    if (!files || files.r35sha !== ON.C35_SHA256) return [`round 35's results file is not the one committed (sha256 ${ON.C35_SHA256.slice(0, 16)}...)`];
    if (files.r36sha !== R36_SHA256) return [`round 36's results file is not the one committed (sha256 ${R36_SHA256.slice(0, 16)}...)`];
    const bad = []; for (const r of lines) if (!r || !["draw", "train", "redraw", "retrain"].includes(r.kind)) bad.push("a record of no registered kind");
    const of = (kind) => lines.filter((r) => r && r.kind === kind);
    for (const kind of ["draw", "train"]) { for (const k of KS) { const c = of(kind).filter((r) => r.k === k).length; if (c !== 1) bad.push(`${kind} ${k} is there ${c} times (once is registered)`); } for (const r of of(kind)) if (!KS.includes(r.k)) bad.push(`${kind} ${r.k} is not a registered draw`); }
    for (const r of of("draw").filter((x) => KS.includes(x.k))) {
        const id = `draw ${r.k}`, from = ON.startOf(r.k, files.r35);
        if (r.s !== from.s || r.from !== from.weightsHash || r.longer !== on36("LONGER", r.k, files).weightsHash || r.finer !== on36("FINER", r.k, files).weightsHash) bad.push(`${id} is not of its committed flies`);
        if (J(r.teach) !== J(TEACH)) bad.push(`${id} was taught another way`);
        if (J(r.lessons) !== J(registeredLessons())) bad.push(`${id} had other lessons`);
        if (J(r.lives) !== ownLives(r.k)) bad.push(`${id} is not flown on its own lives`);
        for (const way of ["COPY", "DCOPY"]) if (!r.taught?.[way] || !weightsOk(r.taught[way])) bad.push(`${id}: ${way}'s weights are not ${WEIGHT} finite numbers with their hash`);
        if (J(Object.keys(r.flights || {})) !== J(DRAW_WAYS) || !DRAW_WAYS.every((way) => flightOk(r.flights[way]))) bad.push(`${id} is not flown ${DRAW_WAYS.length} ways on ${LIVES_EACH} lives`);
    }
    for (const r of of("train").filter((x) => KS.includes(x.k))) {
        const id = `train ${r.k}`, from = ON.startOf(r.k, files.r35);
        if (r.s !== from.s || r.from !== from.weightsHash) bad.push(`${id} does not start from its committed fly`);
        if (J(r.recipe) !== J(ON.RECIPES.FINER) || r.delay !== DELAY) bad.push(`${id} was trained another way`);
        if (!weightsOk(r)) bad.push(`${id}'s weights are not ${WEIGHT} finite numbers with their hash`);
        if (!r.own || !Number.isFinite(r.own.itself) || !Number.isFinite(r.own.best) || r.itself !== !ON.isAbove(r.own.best, r.own.itself) || (r.itself && r.weightsHash !== r.from)) bad.push(`${id} did not keep the fly its own returns choose`);
        if (J(r.lives) !== ownLives(r.k)) bad.push(`${id} is not flown on its own lives`);
        if (!flightOk(r.flight)) bad.push(`${id} is not flown on ${LIVES_EACH} lives`);
    }
    for (const [again, kind] of [["redraw", "draw"], ["retrain", "train"]]) { const a = of(again), first = of(kind).find((r) => r.k === KS[0]); if (a.length !== 1 || !first || J({ ...a[0], kind }) !== J(first)) bad.push(`${kind} ${KS[0]} done a second time is not there once, the same`); }
    return bad;
}
/** 99% of Student's t with 63 degrees of freedom, two-sided. */
export const T63 = 2.6561;
/** See the header. A failed check leaves the tests null. */
export function reading(lines, files) {
    const checks = checkRecords(lines, files); if (checks.length) return { checks, tests: null };
    const one = (kind, k) => lines.find((r) => r.kind === kind && r.k === k), F = Object.fromEntries(WAYS.map((way) => [way, KS.map((k) => (way === "DTRAINED" ? one("train", k).flight : one("draw", k).flights[way]))])), S = Object.fromEntries(WAYS.map((way) => [way, F[way].map((f) => f.score)])), less = (a, b) => S[a].map((x, i) => x - S[b][i]);
    const tests = Object.fromEntries(Object.entries(ASKED).map(([q, [a, b]]) => { const t = ON.signOf(less(a, b), 0), W = WORDS[q] || REPEATS[q], word = t.p <= ALPHA && t.above > t.below ? 0 : t.p <= ALPHA && t.below > t.above ? 1 : 2; return [q, { ...t, i: word, word: W[word], ...(q in WAS ? { held: word === WAS[q] } : {}) }]; }));
    const gap = meanOf(less("MODEL", "BEFORE")), ways = Object.fromEntries(WAYS.map((way) => { const d = less(way, "MODEL"), m = meanOf(d), se = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / (d.length - 1) / d.length), D = F[way].map((f) => f.dist).filter((x) => x !== null), far = [...D].sort((a, b) => a - b);
        return [way, { mean: meanOf(S[way]), less: m, lo: m - T63 * se, hi: m + T63 * se, closed: meanOf(less(way, "BEFORE")) / gap, dist: D.length ? meanOf(D) : null, nearest: far[0] ?? null, farthest: far.at(-1) ?? null, caught: F[way].reduce((a, f) => a + f.caught, 0), pass: meanOf(F[way].map((f) => f.jumps.pass)) }]; }));
    return { checks, tests, ways, gap, itself: KS.filter((k) => one("train", k).itself).length };
}
export function readingLines(R) {
    if (R.checks.length) return ["A CHECK FAILED, AND THE READING IS NOT WEIGHED:", ...R.checks.map((c) => "  " + c)];
    const out = [`the checks hold: rounds 35's and 36's files as committed; ${KS.length} draws taught, trained and flown once each from their committed flies, each on ${LIVES_EACH} lives of its own; draw ${KS[0]} done twice the same`], g = (x) => (x >= 0 ? "+" : "") + x.toFixed(5), d = (x) => (x === null ? "none" : x.toFixed(2));
    for (const [q, [a, b]] of Object.entries(ASKED)) { const t = R.tests[q]; out.push(`${q}, ${a} against ${b}: ${t.above} above, ${t.below} below, ${t.ties} equal; exact two-sided p ${t.p.toExponential(3)}${"held" in t ? (t.held ? " -- HELD" : " -- DID NOT HOLD") : ""}`, `  ${t.word}`); }
    out.push("described: mean; less the model with 99% over draws; the gap closed; jumps at how many cells (nearest and farthest fly); lives lost; jumps at passes a life");
    for (const way of WAYS) { const x = R.ways[way]; out.push(`  ${way.padEnd(8)} ${x.mean.toFixed(5)}; ${g(x.less)} [${g(x.lo)}, ${g(x.hi)}]; ${(100 * x.closed).toFixed(1)}%; ${d(x.dist)} (${d(x.nearest)} to ${d(x.farthest)}); ${x.caught}; ${x.pass.toFixed(4)}`); }
    out.push(`  DTRAINED came back unchanged on ${R.itself} draws`);
    return out;
}
export function parseArgs(argv) {
    if (!Array.isArray(argv)) return null;
    const [cmd, ...rest] = argv, n = (x) => (/^[1-9]\d*$/.test(x) ? Number(x) : null);
    if (cmd === "read" && rest.length === 0) return { cmd };
    if (cmd === "run" && rest.length === 0) return { cmd, jobs: 4 };
    if (cmd === "run" && rest.length === 2 && rest[0] === "--jobs" && n(rest[1])) return { cmd, jobs: n(rest[1]) };
    if ((cmd === "draw" || cmd === "train") && rest.length === 1 && KS.includes(n(rest[0]))) return { cmd, k: n(rest[0]) };
    if ((cmd === "redraw" || cmd === "retrain") && rest.length === 0) return { cmd };
    return null;
}
