// WebGLEngine/brain/flyDayForage.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyDayForage-selfcheck.mjs (pure) and tools/ship/flyDayRun-selfcheck.mjs (the page).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 10 (committed before this file existed).
//
// A DAY IN THE LIFE, STAGE 3: FORAGE. The mushroom round's life (brain/rl/odorEnv.mjs, task REV, unchanged: its draws, its swap, its reward), lived as visits to two flowers on the ground:
//   * THE WORLD. Flower 0 stands at (-2.5, 2) cm and flower 1 at (2.5, 2) cm from the door (the life's frame, stage 2's: x east, y north), each with an odour radius of 0.75 cm; flower i carries the life's
//     odour i. The fly walks 0.02 cm a tick straight at its target (adds, multiplies, divides and square roots only, so node and a browser make the same ticks). On the first tick it is within the radius of
//     the flower it walks to, the Kenyon cells fire as odorEnv draws a presentation of that flower's odour and the fly decides, once a visit (its act). Above 0 it walks to the centre and lands: fed, it stays
//     50 ticks; punished, it leaves at once. Otherwise it turns at once. Then it walks to the next flower. The day ends after the 30th visit.
//   * THE ORDER. "alt" (the world): the first flower is the one odorEnv presents first, then always the other one. "coin": each visit's flower is that visit's coin, as odorEnv presents it (the abstract
//     life; row S1 needs its decisions to equal odorEnv's bit for bit).
//   * THE DRAWS. The life's seed's own stream, used exactly as odorEnv uses it: the two odours, the bad one, then for each visit a coin (drawn when the fly sets off for it) and the nk firing draws (drawn
//     on the tick it smells). So both orders share every draw with odorEnv's life on the same seed, and differ only in which flower each later visit is at.
//   * THE FLIES, all as committed: RECOV-s (brain/flyMushroomRecoverRound.jsonl, REV draws, brain/rl/mushroomRecoverFly.mjs), RECOVOFF-s (the same weights with p_b 0), PLASTIC-s and FROZEN-s
//     (brain/flyMushroomRound.jsonl, REV draws, brain/rl/mushroomFly.mjs), HAND (the mushroom round's hand rule) and HAND_B (the recovery round's, with a recovery of 0.1). The circuit is read from
//     vendor/male-cns/mushroom-body-circuit.json by circuitOf, which the gate checks against tools/ship/flyMushroom.mjs's CIRCUIT; no circuit module is edited.
// The arbiter (where the fly walks, how long it stays) is plain rules, a stand-in and not a fly circuit. Pure: no node import, no device, no DOM, no Math.random. The page half is brain/flyDayForagePage.mjs.
"use strict";
import { OdorEnv, stream, TRIALS, SWAP_AT, P_ODOR, P_ON, P_BG } from "./rl/odorEnv.mjs";
import { MushroomFly } from "./rl/mushroomFly.mjs";
import { MushroomRecoverFly, B_SCALE } from "./rl/mushroomRecoverFly.mjs";

const DRAWS = Object.freeze(Array.from({ length: 12 }, (_, k) => k + 1));
/** Section 10.2's fixed choices and 10.3's bounds. */
export const DAY_FORAGE = Object.freeze({
    note: "brain/FLY_DAY_DEMO_WIP.md", section: 10,
    stepCm: 0.02, tickMs: 10, flowers: Object.freeze([Object.freeze([-2.5, 2]), Object.freeze([2.5, 2])]), radius: 0.75, feedTicks: 50,
    visits: TRIALS, swapAt: SWAP_AT, orders: Object.freeze(["alt", "coin"]),
    lives: Object.freeze(Array.from({ length: 200 }, (_, k) => 530000001 + 7919 * k)),
    tryout: Object.freeze(Array.from({ length: 20 }, (_, k) => 630000001 + 7919 * k)),
    windows: Object.freeze({ E1: Object.freeze([0, 4]), PRE: Object.freeze([5, 14]), E2: Object.freeze([15, 19]), POST: Object.freeze([20, 29]) }),
    draws: DRAWS,
    bounds: Object.freeze({ learn: 0.5, relearn: 0.25, undo: 0.2, p0Pre: 0.5, p0Post: 0.1, w: 0.02, nPost: 0.1, nCount: 10, f0: 0.05, hPre: 0.5, hPost: 0.1, hbPost: 0.25 }),
    card: Object.freeze({ lives: Object.freeze([0, 1]), fly: "RECOV-9" }),
    files: Object.freeze({ recover: "brain/flyMushroomRecoverRound.jsonl", mushroom: "brain/flyMushroomRound.jsonl", circuit: "vendor/male-cns/mushroom-body-circuit.json" }),
    sha256: Object.freeze({ recover: "f49dca61697f1407d5018cafc6835624fd832d0a761bcb51f037d10faea08eba", mushroom: "b4d8db8d8139598765767921a7e43d97ec3e183889a929f4df60653f75e9cc31",
        circuit: "24b7da49e9c74e9fd505b57012144bc512286776f93dda888e409f775b679327" }),
});
export const REGISTRATION = Object.freeze({ note: DAY_FORAGE.note, section: 10, rows: Object.freeze(["S1", "LEARN", "RELEARN", "C1", "UNDO", "P0", "W", "N", "F0", "H"]) });

// ---- the circuit (tools/ship/flyMushroom.mjs's, read without node) --------------------------------------------------------------------------------------
/** tools/ship/flyMushroom.mjs's CIRCUIT from the vendored file's parsed JSON: { nk, nm, nd, types, edges [k, m, n], dm [d, m, n], fam (1 PPL1, 2 PAM, 0 another) }. */
export function circuitOf(d) {
    const C = d.cells;
    const of = (g) => C.map((c, i) => i).filter((i) => C[i].group === g), kc = of("KC"), dan = of("DAN"), kpos = new Map(kc.map((i, p) => [i, p])), dpos = new Map(dan.map((i, p) => [i, p]));
    const fed = new Set(); for (const [i, j] of d.edges) if (kpos.has(i) && C[j].group === "MBON") fed.add(j);
    const mbon = of("MBON").filter((j) => fed.has(j)), mpos = new Map(mbon.map((i, p) => [i, p])), km = new Map(), dm = new Map();
    for (const [i, j, n] of d.edges) {
        if (kpos.has(i) && mpos.has(j)) { const k = kpos.get(i) * 1000 + mpos.get(j); km.set(k, (km.get(k) || 0) + n); }
        else if (dpos.has(i) && mpos.has(j)) { const k = dpos.get(i) * 1000 + mpos.get(j); dm.set(k, (dm.get(k) || 0) + n); }
    }
    const list = (M) => Object.freeze([...M].sort((a, b) => a[0] - b[0]).map(([k, n]) => Object.freeze([Math.floor(k / 1000), k % 1000, n])));
    const fam = Object.freeze(dan.map((i) => (C[i].type.startsWith("PPL1") ? 1 : C[i].type.startsWith("PAM") ? 2 : 0)));
    return Object.freeze({ nk: kc.length, nm: mbon.length, nd: dan.length, types: Object.freeze(mbon.map((i) => C[i].type)), edges: list(km), dm: list(dm), fam });
}
/** The real teachers: each output neuron's [share of its dopamine synapses from PPL1, from PAM] ([0, 0] with none), as flyMushroom.teachOf(CIRCUIT.dm). */
export function teachOf(circuit) {
    const T = Array.from({ length: circuit.nm }, () => [0, 0, 0]); for (const [dd, m, n] of circuit.dm) T[m][circuit.fam[dd]] += n;
    return Object.freeze(T.map((t) => { const s = t[0] + t[1] + t[2]; return Object.freeze(s ? [t[1] / s, t[2] / s] : [0, 0]); }));
}
/** The mushroom round's hand rule: v +1/n for each PPL1-taught neuron, -1/n for each PAM-taught one, bias 0.1, p_a 2. */
export function handOf(circuit, teach = teachOf(circuit)) {
    const sg = teach.map(([p, f]) => (p > f ? 1 : f > p ? -1 : 0)), n = sg.filter((x) => x !== 0).length, w = new Float32Array(circuit.nm + 2);
    sg.forEach((x, m) => (w[m] = x / n)); w[circuit.nm] = 0.1; w[circuit.nm + 1] = 2; return Object.freeze(Array.from(w));
}
/** The recovery round's hand rule: the mushroom round's with a recovery of 0.1. */
export const handBOf = (hand) => Object.freeze([...hand, 0.1 / B_SCALE]);
/** Each output neuron's teacher family: 1 PPL1 (punishment) above PAM, 2 PAM (feeding) above PPL1, 0 neither. Pictures only. */
export const familiesOf = (teach) => teach.map(([p, f]) => (p > f ? 1 : f > p ? 2 : 0));

// ---- the committed weights ------------------------------------------------------------------------------------------------------------------------------
/** A committed record's base64 float32 weights (as tools/ship/paintingFly.unpackWeights reads them), without node's Buffer. */
export function decodeWeights(b64) {
    const bin = atob(b64); if (bin.length % 4) throw new Error("flyDayForage.decodeWeights: not a whole number of float32s");
    const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new Float32Array(u.buffer);
}
const linesOf = (text) => text.split("\n").filter(Boolean).map((l) => JSON.parse(l));
/** The committed REV draws: { "RECOV-s": nm + 3 weights, "PLASTIC-s": nm + 2, "FROZEN-s": nm + 1 } for s 1..12, or a throw. */
export function weightsOf(recoverText, mushroomText, nm) {
    const rec = linesOf(recoverText), mus = linesOf(mushroomText), out = {};
    const one = (lines, arm, s, n) => {
        const r = lines.filter((x) => x.kind === "draw" && x.task === "REV" && x.arm === arm && x.s === s);
        if (r.length !== 1) throw new Error(`flyDayForage.weightsOf: ${r.length} REV records of ${arm} draw ${s}, not 1`);
        const w = decodeWeights(r[0].weights); if (w.length !== n || r[0].weightCount !== n) throw new Error(`flyDayForage.weightsOf: ${arm} draw ${s} has ${w.length} weights, not ${n}`);
        return w;
    };
    for (const s of DRAWS) { out[`RECOV-${s}`] = one(rec, "RECOV", s, nm + 3); out[`PLASTIC-${s}`] = one(mus, "PLASTIC", s, nm + 2); out[`FROZEN-${s}`] = one(mus, "FROZEN", s, nm + 1); }
    return out;
}
/** Everything the flies need, from the three files' contents and their sha256s (each must be 10.2's): { circuit, teach, hand, handB, weights }. */
export function kitOf({ circuitJson, recoverText, mushroomText, sha }) {
    for (const k of ["recover", "mushroom", "circuit"]) if (!sha || sha[k] !== DAY_FORAGE.sha256[k]) throw new Error(`flyDayForage.kitOf: ${DAY_FORAGE.files[k]} is not the committed file (sha256 ${String(sha && sha[k]).slice(0, 16)}...)`);
    const circuit = circuitOf(circuitJson), teach = teachOf(circuit), hand = handOf(circuit, teach);
    return { circuit, teach, hand, handB: handBOf(hand), weights: weightsOf(recoverText, mushroomText, circuit.nm) };
}

// ---- the flies ------------------------------------------------------------------------------------------------------------------------------------------
/** The registered flies (10.2): the recovery round's 12 REV draws, the same with recovery off, the mushroom round's PLASTIC and FROZEN REV draws, and the two hand rules. */
export const FLIES = Object.freeze([...DRAWS.map((s) => `RECOV-${s}`), ...DRAWS.map((s) => `RECOVOFF-${s}`), ...DRAWS.map((s) => `PLASTIC-${s}`), ...DRAWS.map((s) => `FROZEN-${s}`), "HAND", "HAND_B"]);
export const ARMS = Object.freeze(["RECOV", "RECOVOFF", "PLASTIC", "FROZEN", "HAND", "HAND_B"]);
export const armOf = (name) => name.replace(/-\d+$/, "");
/** A fresh fly by name, on the real teachers, with its committed weights from kit (kitOf's). */
export function flyOf(name, kit) {
    const c = kit.circuit, base = { nk: c.nk, nm: c.nm, edges: c.edges, teach: kit.teach };
    const w = (n) => { const x = kit.weights && kit.weights[n]; if (!x) throw new Error(`flyDayForage.flyOf: no committed weights for ${n}`); return x; };
    const off = /^RECOVOFF-(\d+)$/.exec(name);
    if (/^RECOV-\d+$/.test(name)) return new MushroomRecoverFly(base).setParams(w(name));
    if (off) { const x = Float32Array.from(w(`RECOV-${off[1]}`)); x[c.nm + 2] = 0; return new MushroomRecoverFly(base).setParams(x); }
    if (/^PLASTIC-\d+$/.test(name)) return new MushroomFly({ ...base, plastic: true }).setParams(w(name));
    if (/^FROZEN-\d+$/.test(name)) return new MushroomFly({ ...base, plastic: false }).setParams(w(name));
    if (name === "HAND") return new MushroomFly({ ...base, plastic: true }).setParams(Float32Array.from(kit.hand));
    if (name === "HAND_B") return new MushroomRecoverFly(base).setParams(Float32Array.from(kit.handB));
    throw new Error(`flyDayForage.flyOf: no fly ${name} (${FLIES.join(", ")})`);
}

// ---- the world ------------------------------------------------------------------------------------------------------------------------------------------
const STEP = DAY_FORAGE.stepCm, STEP2 = STEP * STEP, R2 = DAY_FORAGE.radius * DAY_FORAGE.radius, FEED = DAY_FORAGE.feedTicks, FLOWERS = DAY_FORAGE.flowers, MAX_TICKS = 1000000;
export const PHASE = Object.freeze({ WALK: "walk", IN: "in", FEED: "feed", DONE: "done" });
/** Whether flower f is bad at visit t, the bad flower being `bad` before the swap (odorEnv's REV: the meanings swap from visit SWAP_AT on). */
export const badAt = (f, bad, t) => (t >= SWAP_AT ? f !== bad : f === bad);

/** One day. reset(seed) draws as odorEnv does; advance(fly) is one tick and returns the visit when the fly smelled (decided) or landed this tick, else null. */
export class ForageLife {
    constructor({ order = "alt", nk } = {}) {
        if (!DAY_FORAGE.orders.includes(order)) throw new Error(`flyDayForage.ForageLife: the order is alt or coin (got ${order})`);
        if (!Number.isInteger(nk) || nk < 1) throw new Error(`flyDayForage.ForageLife: nk is the number of Kenyon cells (got ${nk})`);
        this.order = order; this.nk = nk;
    }
    reset(seed) {
        const r = (this.r = stream(seed)), nk = this.nk;
        this.odors = [0, 1].map(() => { const s = new Uint8Array(nk); for (let k = 0; k < nk; k++) if (r() < P_ODOR) s[k] = 1; return s; });
        this.bad = r() < 0.5 ? 0 : 1;
        this.flower = r() < 0.5 ? 0 : 1;   // the first visit's coin: odorEnv's first presentation, in both orders
        this.seed = seed; this.x = 0; this.y = 0; this.hx = 0; this.hy = 1; this.tick = 0; this.t = 0; this.us = 0; this.ret = 0;
        this.phase = PHASE.WALK; this.feedLeft = 0; this.visits = []; this.cur = null; this.lastX = null; this.done = false;
        return this;
    }
    advance(fly) {
        if (this.done) throw new Error("flyDayForage.ForageLife.advance: the day is over");
        if (++this.tick > MAX_TICKS) throw new Error("flyDayForage.ForageLife.advance: the day never ended");
        const c = FLOWERS[this.flower];
        if (this.phase === PHASE.WALK) { this._move(c); const dx = this.x - c[0], dy = this.y - c[1]; return dx * dx + dy * dy <= R2 ? this._smell(fly) : null; }
        if (this.phase === PHASE.IN) { this._move(c); return this.x === c[0] && this.y === c[1] ? this._land() : null; }
        if (--this.feedLeft <= 0) this._next();   // PHASE.FEED
        return null;
    }
    _move(c) {
        const dx = c[0] - this.x, dy = c[1] - this.y, d2 = dx * dx + dy * dy;
        if (d2 === 0) return;
        const d = Math.sqrt(d2); this.hx = dx / d; this.hy = dy / d;
        if (d2 <= STEP2) { this.x = c[0]; this.y = c[1]; } else { this.x += this.hx * STEP; this.y += this.hy * STEP; }
    }
    _smell(fly) {
        const r = this.r, od = this.odors[this.flower], x = [];
        for (let k = 0; k < this.nk; k++) if (od[k] ? r() < P_ON : r() < P_BG) x.push(k);
        const t = this.t, drive = fly.act({ t, x, us: this.us })[0], go = drive > 0, v = { t, flower: this.flower, bad: badAt(this.flower, this.bad, t), tick: this.tick, drive, go, us: 0 };
        this.visits.push(v); this.cur = v; this.lastX = x;
        if (go) this.phase = PHASE.IN; else { this.us = 0; this.ret += 0; this._next(); }
        return v;
    }
    _land() {
        const v = this.cur; v.us = v.bad ? -1 : 1; v.landTick = this.tick; this.us = v.us; this.ret += (v.bad ? -1 : 1) / (TRIALS / 2);
        if (v.bad) this._next(); else { this.phase = PHASE.FEED; this.feedLeft = FEED; }
        return v;
    }
    _next() {
        this.t++;
        if (this.t >= TRIALS) { this.done = true; this.phase = PHASE.DONE; return; }
        const coin = this.r() < 0.5 ? 0 : 1;   // drawn in both orders, as odorEnv draws it; the alternating order does not use it
        this.flower = this.order === "coin" ? coin : 1 - this.flower;
        this.phase = PHASE.WALK;
    }
}
/** A finished day as data: { seed, order, bad, visits [{ t, flower, bad, tick, drive, go, us, landTick? }], ret, ticks }. */
export const dayOf = (life) => ({ seed: life.seed, order: life.order, bad: life.bad, visits: life.visits.map((v) => ({ ...v })), ret: life.ret, ticks: life.tick });
/** A whole day in the world (or the coin order). onTick(life, visitOrNull) after every tick. */
export function runDay({ seed, fly, order = "alt", nk, onTick = null }) {
    const life = new ForageLife({ order, nk }).reset(seed);
    while (!life.done) { const ev = life.advance(fly); if (onTick) onTick(life, ev); }
    return dayOf(life);
}
/** odorEnv's own life (task REV) as the same data, without ticks: the reference for S1. */
export function runOdorEnv({ seed, fly, nk }) {
    const env = new OdorEnv({ task: "REV", nk }), visits = []; let o = env.reset(seed), done = false;
    while (!done) { const t = env.t, flower = env.o, bad = env.isBad(), drive = fly.act(o)[0], go = drive > 0, r = env.step([drive]); visits.push({ t, flower, bad, drive, go, us: env.us }); o = r.obs; done = r.done; }
    return { seed, order: "odorEnv", bad: env.bad, visits, ret: env.ret, ticks: null };
}

// ---- the scores -----------------------------------------------------------------------------------------------------------------------------------------
export const bits = (xs) => xs.map((x) => (x ? "1" : "0")).join("");
export const flowersOf = (day) => day.visits.map((v) => v.flower).join("");
export const goOf = (day) => bits(day.visits.map((v) => v.go));
/** [approaches on good visits, good visits, approaches on bad visits, bad visits] over visits a..b of one day, from its flowers and decisions as strings and its bad flower. */
export function countsOf(flowers, go, bad, [a, b]) {
    const c = [0, 0, 0, 0];
    for (let t = a; t <= b; t++) { const g = go[t] === "1" ? 1 : 0; if (badAt(flowers[t] === "1" ? 1 : 0, bad, t)) { c[2] += g; c[3]++; } else { c[0] += g; c[1]++; } }
    return c;
}
export const addCounts = (a, b) => a.map((x, i) => x + b[i]);
/** D from pooled counts: the approach rate on good visits less the approach rate on bad ones. */
export const dOfCounts = (c) => c[0] / c[1] - c[2] / c[3];

// ---- pictures only --------------------------------------------------------------------------------------------------------------------------------------
/** The output neurons' responses to firing cells x, as the fly's connections now stand (mushroomFly's sum over BASE). Pictures only: the fly's own act is what decides. */
export function responsesOf(fly, x) {
    const s = new Float64Array(fly.nm), w = fly.w, to = fly.to, st = fly.start;
    for (const k of x) for (let e = st[k]; e < st[k + 1]; e++) s[to[e]] += w[e];
    for (let m = 0; m < fly.nm; m++) s[m] = fly.base[m] > 0 ? s[m] / fly.base[m] : 0;
    return s;
}
