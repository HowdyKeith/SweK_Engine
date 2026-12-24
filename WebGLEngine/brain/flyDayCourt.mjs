// WebGLEngine/brain/flyDayCourt.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayCourt-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 25
// (committed before this file existed).
//
// A DAY IN THE LIFE, STAGE 13a: THE COURTSHIP (25.2). The day's fly is a male. The chase's circuit (stage 4a's fly:medial, 3 ticks) turns him after a walking female, the chase's passer, and he
// sings 12b's pips on the ticks she is within 1 cm. She hears him with 12b's stand-in ear on her own heading, through the male CNS's ear circuit run by Shiu et al.'s rule (brain/flyDaySong.Ear),
// and she slows by a stand-in rule: her step v_t = 0.02 cm x (1 - 0.5 H_t), H_t the number of ticks before t on which a cell of her song relay spiked, over 6000.
//   * CourtLife: flyDayChase.ChaseLife's tick, operation for operation (it extends ChaseLife, so its start and its meander are the chase's draws), with her step v_t in the passer's step and
//     6000 ticks; it also takes her bearing of him at the tick's start and the courtship's tallies. With v = 0.02 cm on every tick its first 800 ticks are the chase's (CHASE-SAME).
//   * circuitBOf(ear, twoStep, joOut): 25.2's circuit (b), from the three files as parsed: 12a's cells and edges, then every GF input with input from a JO cell and not in 12a's circuit (by
//     bodyId), the JO cells' edges onto them (jo-outputs.json's order), and their rows onto a GF (gf-two-step.json's order). It throws where the files break 25.1's facts.
//   * runCourtship(model or null, ...): one courtship one way. With a model (flyDaySong.modelOf of circuit (a) or (b)) the ear hears every tick; with null no model runs and she keeps 0.02 cm.
//   * rowsOf, claimsOf, brierOf: 25.3's rows from the reader's facts, the two claims, 25.4's Brier score.
// Pure: no node import, no device, no DOM, no Math.random.
"use strict";
import * as C from "./flyDayChase.mjs";
import * as SG from "./flyDaySong.mjs";

export const COURT = Object.freeze({
    registration: Object.freeze({ note: "brain/FLY_DAY_DEMO_WIP.md", section: 25, registeredAt: "138b2592b",
        integrity: Object.freeze(["NET", "CHASE-SAME"]), weighed: Object.freeze(["FOLLOW", "HEARD", "SLOWS", "STAYS"]),
        predicted: Object.freeze(["SINGS", "GF-12A", "TWO-LESS", "SAME-PATH", "SAD109", "PC1-QUIET"]),
        claims: Object.freeze({ COURTED: Object.freeze(["FOLLOW", "HEARD", "SLOWS"]), UNDISTURBED: Object.freeze(["STAYS"]) }) }),
    forecasts: Object.freeze({ NET: 0.97, "CHASE-SAME": 0.95, FOLLOW: 0.75, HEARD: 0.92, SLOWS: 0.60, STAYS: 0.10, SINGS: 0.90, "GF-12A": 0.95, "TWO-LESS": 0.85, "SAME-PATH": 0.90,
        SAD109: 0.65, "PC1-QUIET": 0.90, COURTED: 0.45 }),
    ticks: 6000, scoredFrom: 200, windowTicks: 1000, lateFrom: 5000, chaseTicks: 800,   // 60 s; the scored ticks 200..5999; 10 s windows; SLOWS's ticks 5000..5999; CHASE-SAME's 800
    singCm: 1, gain: 0.5, hWindow: 6000,                                                // he sings when r_t <= 1 cm; v_t = 0.02 cm x (1 - 0.5 H_t), H_t = heard ticks before t / 6000
    wiring: "fly:medial", delay: 3,
    courtships: 100, full: Object.freeze([0, 1]), tryouts: 20,
    seeds: Object.freeze({ court: 1600000001, tryout: 1700000001, stride: 7919 }),
    bounds: Object.freeze({ follow: 0.85, heard: 95, slows: 0.019, stays: 95, sings: 0.5, gf12a: 95, sad109: 95, pc1Quiet: 95 }),
    circuits: Object.freeze({
        a: Object.freeze({ file: SG.SONG.circuit.file, sha256: SG.SONG.circuit.sha256 }),
        twoStep: Object.freeze({ file: "vendor/male-cns/gf-two-step.json", sha256: "fd1e6813c88e94749e332b7ace96e840e554d206276e803ec36905f142816460" }),
        joOut: Object.freeze({ file: "vendor/male-cns/jo-outputs.json", sha256: "b2237f203b556202571f85ac33f14a331f863e433491d042edff39b3d236a413" }) }),
    counts: Object.freeze({ a: Object.freeze({ cells: 865, edges: 10483 }), b: Object.freeze({ cells: 1182, edges: 17532 }), added: 317 }),   // 25.1's counts, which NET holds the networks to
    sad109: "SAD109",
    files: Object.freeze({ node: "brain/flyDay-stage13a.node.json" }),
});
/** 25.3's twelve rows, in the note's order (the Brier score's terms, with COURTED). */
export const ROWS = Object.freeze(["NET", "CHASE-SAME", "FOLLOW", "HEARD", "SLOWS", "STAYS", "SINGS", "GF-12A", "TWO-LESS", "SAME-PATH", "SAD109", "PC1-QUIET"]);
/** The three ways a courtship is run (25.2): without the song, with the song on circuit (a), with it on circuit (b). */
export const WAYS = Object.freeze(["off", "a", "b"]);
/** The sides a recorded group's cells are counted by (flyDaySong's). */
export const SIDE_KEYS = Object.freeze(["L", "R", "none"]);
const sq = (x) => x * x;

/** A courtship's LIF seed (25.2): courtship k (DAY_CHASE.lives[k]) 1600000001 + 7919 k; the try-out k (DAY_CHASE.tryout[k]) 1700000001 + 7919 k. Any other life: a throw. */
export function courtSeedOf(chaseSeed) {
    const k = C.DAY_CHASE.lives.indexOf(chaseSeed);
    if (k >= 0 && k < COURT.courtships) return COURT.seeds.court + COURT.seeds.stride * k;
    const j = C.DAY_CHASE.tryout.indexOf(chaseSeed);
    if (j >= 0 && j < COURT.tryouts) return COURT.seeds.tryout + COURT.seeds.stride * j;
    throw new Error(`flyDayCourt.courtSeedOf: ${chaseSeed} is neither one of the 100 courtships' lives nor a try-out life`);
}
/** Her step on a tick (25.2), from the ticks before it on which her relay spiked: 0.02 cm x (1 - 0.5 heard / 6000). */
export const stepOf = (heard) => C.DAY_CHASE.passerStepCm * (1 - COURT.gain * (heard / COURT.hWindow));

// ---- the life ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** One courtship, a tick at a time (25.2). reset(seed) is the chase's (the passer's start from the life's stream); advance(S, v) runs one tick with the read-out S and her step v (cm): 11.2's steps
 *  1 to 5 as flyDayChase.ChaseLife writes them, her step v in place of 0.02 cm. It returns the chase's record { t, e, seen, c, th, walk, x, y, px, py, r } with her heading after the tick (ph), her
 *  bearing of him at the tick's start (eh = wrap(atan2(y - py, x - px) - phi_t), positive to her left), v, and whether he sang (r_t <= 1 cm). */
export class CourtLife extends C.ChaseLife {
    constructor({ delay = COURT.delay, ticks = COURT.ticks } = {}) {
        super({ delay });
        if (!(Number.isInteger(ticks) && ticks > 0)) throw new Error(`flyDayCourt.CourtLife: ticks, a whole number above 0 (got ${ticks})`);
        this.T = ticks;
    }
    reset(seed) {
        super.reset(seed);
        const W = Math.ceil(this.T / COURT.windowTicks);
        Object.assign(this, { sung: 0, sungScored: 0, stepSum: 0, lateSum: 0, late: 0, win: Array.from({ length: W }, () => ({ ticks: 0, inFront: 0, sung: 0, stepSum: 0 })) });
        return this;
    }
    advance(S, v) {
        if (this.done) throw new Error("flyDayCourt.CourtLife: the courtship is over");
        if (!(typeof v === "number" && Number.isFinite(v) && v >= 0)) throw new Error(`flyDayCourt.CourtLife: her step is a number of cm, 0 or more (got ${v})`);
        const D = C.DAY_CHASE, t = this.tick, dx = this.px - this.x, dy = this.py - this.y, r = Math.sqrt(dx * dx + dy * dy), e = C.wrap(Math.atan2(dy, dx) - this.th), ae = Math.abs(e);
        const eh = C.wrap(Math.atan2(this.y - this.py, this.x - this.px) - this.ph);
        this.hist.push(e);
        if (this.first < 0 && ae <= D.overlap) this.first = t;
        if (t >= COURT.scoredFrom) { this.scored++; if (ae <= D.overlap) this.inFront++; this.sumAbsE += ae; if (r < this.least) this.least = r; }
        const seen = t >= this.delay ? this.hist[t - this.delay] : null, c = seen === null ? 0 : Math.tanh(D.gain * S(seen));
        this.th += D.turnPerTick * c;
        const walk = r > D.stopCm;
        if (walk) { this.x += D.stepCm * Math.cos(this.th); this.y += D.stepCm * Math.sin(this.th); } else this.stood++;
        this.ph += D.meander * (2 * this.rng() - 1); this.px += v * Math.cos(this.ph); this.py += v * Math.sin(this.ph);
        // the courtship's tallies: the song, her steps, the 10 s windows
        const sings = r <= COURT.singCm, w = this.win[Math.floor(t / COURT.windowTicks)];
        w.ticks++; if (ae <= D.overlap) w.inFront++; if (sings) w.sung++; w.stepSum += v;
        if (sings) { this.sung++; if (t >= COURT.scoredFrom) this.sungScored++; }
        this.stepSum += v; if (t >= COURT.lateFrom) { this.lateSum += v; this.late++; }
        this.tick = t + 1; if (this.tick >= this.T) this.done = true;
        return (this.last = { t, e, seen, c, th: this.th, walk, x: this.x, y: this.y, px: this.px, py: this.py, r, ph: this.ph, eh, v, sings });
    }
}
/** A courtship's scores (11.3's, over its scored ticks 200..5999): in-front ticks, scored ticks, the share, the sum of |e| (radians), the first in-front tick (the courtship's length if none),
 *  ticks standing, the least distance; with the ticks he sang (all, and scored). */
export function courtScoresOf(life) {
    return { seed: life.seed, inFront: life.inFront, scored: life.scored, share: life.scored ? life.inFront / life.scored : null, sumAbsE: life.sumAbsE,
        first: life.first < 0 ? life.T : life.first, never: life.first < 0, stood: life.stood, least: life.least, sung: life.sung, sungScored: life.sungScored };
}
/** The columns a courtship's trace keeps: the chase's C1 fields, then hers, then the ear's (with the song). */
export const COURT_FIELDS = Object.freeze([...C.TRACE_FIELDS, "r", "ph", "eh", "v", "sings"]);
export const EAR_FIELDS = Object.freeze(["sL", "sR", "relay", "gfL", "gfR"]);

// ---- circuit (b) ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** 25.2's circuit (b) from the three files as parsed: { neurons, edges, added (the added cells' bodyIds, in order), counts }. Throws if a JO cell of jo-outputs.json is not in 12a's circuit, if an
 *  edge there is not from one of its JO cells, if a GF of gf-two-step.json is not in 12a's circuit, if a row there is not onto one of its GFs, or if an added cell is a JO cell, a GF or of a recorded
 *  group's type (25.1 found none of these). */
export function circuitBOf(ear, two, jo) {
    const isArr = (x) => Array.isArray(x);
    if (!ear || !isArr(ear.neurons) || !isArr(ear.edges)) throw new Error("flyDayCourt.circuitBOf: 12a's circuit { neurons, edges }");
    if (!two || !isArr(two.gfs) || !isArr(two.rows) || !isArr(two.inputs)) throw new Error("flyDayCourt.circuitBOf: the two-step file { gfs, rows, inputs }");
    if (!jo || !isArr(jo.cells) || !isArr(jo.edges)) throw new Error("flyDayCourt.circuitBOf: the JO outputs { cells, edges }");
    const inA = new Set(ear.neurons.map((n) => n.bodyId)), joIds = new Set(jo.cells.map((c) => c.bodyId)), gfIds = new Set(two.gfs.map((g) => g.bodyId));
    for (const id of joIds) if (!inA.has(id)) throw new Error(`flyDayCourt.circuitBOf: JO cell ${id} is not in 12a's circuit`);
    for (const id of gfIds) if (!inA.has(id)) throw new Error(`flyDayCourt.circuitBOf: GF ${id} is not in 12a's circuit`);
    const fromJo = new Set();
    for (const [a, b] of jo.edges) { if (!joIds.has(a)) throw new Error(`flyDayCourt.circuitBOf: an edge of the JO outputs is from ${a}, not a JO cell`); fromJo.add(b); }
    for (const [, b] of two.rows) if (!gfIds.has(b)) throw new Error(`flyDayCourt.circuitBOf: a row of the two-step file is onto ${b}, not a GF`);
    const added = two.inputs.filter((x) => fromJo.has(x.bodyId) && !inA.has(x.bodyId))
        .map((x) => ({ bodyId: x.bodyId, type: x.type, instance: x.instance, somaSide: x.somaSide, rootSide: x.rootSide, nt: x.nt }))
        .sort((p, q) => p.bodyId - q.bodyId);
    for (const x of added) {
        const g = SG.groupOf(x.type);
        if (g !== null) throw new Error(`flyDayCourt.circuitBOf: added cell ${x.bodyId} is of type ${x.type} (group ${g})`);
    }
    const A = new Set(added.map((x) => x.bodyId));
    const e1 = jo.edges.filter((e) => A.has(e[1])).map((e) => [e[0], e[1], e[2]]), e2 = two.rows.filter((r) => A.has(r[0])).map((r) => [r[0], r[1], r[2]]);
    return { neurons: [...ear.neurons, ...added], edges: [...ear.edges, ...e1, ...e2], added: added.map((x) => x.bodyId),
        counts: { cells: ear.neurons.length + added.length, edges: ear.edges.length + e1.length + e2.length, added: added.length, joEdges: e1.length, gfRows: e2.length } };
}

// ---- the courtship -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const groupsOf = () => Object.fromEntries(SG.SONG.recorded.map((g) => [g, { L: 0, R: 0, none: 0 }]));
const firstsOf = () => Object.fromEntries(SG.SONG.recorded.map((g) => [g, { L: null, R: null, none: null }]));
/** One courtship one way (25.2). Each tick: her step v_t from the ticks before t on which her relay spiked; the life's tick (CourtLife); then, with a model, the ear hears the tick at r_t if he sang
 *  and at Infinity (silence) if not, at her bearing of him. Returns { scores, windows, her, relay, groups, first, counts (the cells from `countsFrom` on, with a model), trace (columns, with `trace`) }.
 *  Without a model: no ear, so no tick is heard and her step is stepOf(0), 0.02 cm, on every tick; no ear fields. */
export function runCourtship(model, { seed, lifSeed = null, S, delay = COURT.delay, ticks = COURT.ticks, trace = false, countsFrom = null }) {
    if (typeof S !== "function") throw new Error("flyDayCourt.runCourtship: S, the chase's read-out");
    const life = new CourtLife({ delay, ticks }).reset(seed), ear = model ? new SG.Ear(model, { seed: lifSeed, ticks, samples: false }) : null;
    const cols = trace ? Object.fromEntries([...COURT_FIELDS, ...(ear ? EAR_FIELDS : [])].map((f) => [f, []])) : null;
    const relayTicks = [], groups = ear ? groupsOf() : null, first = ear ? firstsOf() : null;
    let heard = 0, stepsOff = 0;
    while (!life.done) {
        const v = stepOf(heard), k = life.advance(S, v);   // without the ear, heard stays 0: 0.02 cm
        if (v !== C.DAY_CHASE.passerStepCm) stepsOff++;
        let x = null, relay = 0, gfL = 0, gfR = 0;
        if (ear) {
            x = ear.tick(k.sings ? k.r : Infinity, k.eh);
            for (const [g, s, step] of x.spikes) {
                groups[g][s]++;
                if (first[g][s] === null) first[g][s] = { tick: k.t, step, r: k.r, eh: k.eh, sings: k.sings };
                if (g === "relay") relay++;
                else if (g === "gf") { if (s === "L") gfL++; else if (s === "R") gfR++; }
            }
            if (relay > 0) { heard++; relayTicks.push(k.t); }
        }
        if (cols) {
            for (const f of COURT_FIELDS) cols[f].push(k[f]);
            if (ear) { cols.sL.push(x.sL); cols.sR.push(x.sR); cols.relay.push(relay); cols.gfL.push(gfL); cols.gfR.push(gfR); }
        }
    }
    const windows = life.win.map((w) => ({ ticks: w.ticks, inFront: w.inFront, sung: w.sung, stepSum: w.stepSum }));
    const her = { stepSum: life.stepSum, lateSum: life.lateSum, late: life.late, stepsOff, heard, H: heard / COURT.hWindow };
    const counts = ear && Number.isInteger(countsFrom) ? Array.from(ear.st.counts.subarray(countsFrom)) : null;
    return { scores: courtScoresOf(life), windows, her, relay: { ticks: relayTicks.length, list: relayTicks }, groups, first, counts, trace: cols, ticks: life.tick };
}

// ---- the rows, the claims, the score -------------------------------------------------------------------------------------------------------------------------------------------------------------
const spikesOf = (g) => g.L + g.R + g.none;
/** 25.3's twelve rows from the reader's integrity results and the courtships' records ({ a, b } a courtship, each runCourtship's record without its trace, b's with `sad109`, the SAD109 cells'
 *  spikes): { rows, counts }. */
export function rowsOf({ net, chaseSame, courtships }) {
    const B = COURT.bounds, a = courtships.map((c) => c.a), b = courtships.map((c) => c.b), n = courtships.length;
    const sum = (xs, f) => xs.reduce((s, x) => s + f(x), 0), cnt = (xs, p) => xs.filter(p).length;
    const inFront = sum(b, (x) => x.scores.inFront), scored = sum(b, (x) => x.scores.scored), sung = sum(b, (x) => x.scores.sungScored);
    const lateSum = sum(b, (x) => x.her.lateSum), late = sum(b, (x) => x.her.late);
    const gfA = sum(a, (x) => spikesOf(x.groups.gf)), gfB = sum(b, (x) => spikesOf(x.groups.gf));
    const counts = { courtships: n, follow: scored ? inFront / scored : null, inFront, scored, heard: cnt(b, (x) => x.relay.ticks > 0), slows: late ? lateSum / late : null, lateSum, late,
        stays: cnt(b, (x) => spikesOf(x.groups.gf) === 0), sings: scored ? sung / scored : null, sung, gf12a: cnt(a, (x) => spikesOf(x.groups.gf) > 0), gfA, gfB,
        samePath: cnt(courtships, (c) => c.samePath === true), sad109: cnt(b, (x) => x.sad109 > 0), pc1Quiet: cnt(b, (x) => spikesOf(x.groups.pc1) === 0) };
    const rows = { NET: net === true, "CHASE-SAME": chaseSame === true,
        FOLLOW: counts.follow !== null && counts.follow >= B.follow, HEARD: counts.heard >= B.heard, SLOWS: counts.slows !== null && counts.slows <= B.slows, STAYS: counts.stays >= B.stays,
        SINGS: counts.sings !== null && counts.sings >= B.sings, "GF-12A": counts.gf12a >= B.gf12a, "TWO-LESS": gfB < gfA, "SAME-PATH": n > 0 && counts.samePath === n,
        SAD109: counts.sad109 >= B.sad109, "PC1-QUIET": counts.pc1Quiet >= B.pc1Quiet };
    return { rows, counts };
}
/** The two claims (25.3): NOT WEIGHED if NET or CHASE-SAME misses; else COURTED by FOLLOW, HEARD and SLOWS, UNDISTURBED by STAYS. */
export function claimsOf(rows) {
    if (!(rows.NET === true && rows["CHASE-SAME"] === true)) return { weighed: false, COURTED: "NOT WEIGHED", UNDISTURBED: "NOT WEIGHED" };
    const K = COURT.registration.claims, held = (ks) => ks.every((k) => rows[k] === true);
    return { weighed: true, COURTED: held(K.COURTED) ? "SUPPORTED" : "NOT SUPPORTED", UNDISTURBED: held(K.UNDISTURBED) ? "SUPPORTED" : "NOT SUPPORTED" };
}
/** 25.3's Brier score: over the twelve rows and COURTED (13 terms); if NET or CHASE-SAME misses, over those two alone. { terms, score, each }. */
export function brierOf(rows, claims) {
    const F = COURT.forecasts, keys = claims.weighed ? [...ROWS, "COURTED"] : [...COURT.registration.integrity];
    const came = (k) => (k === "COURTED" ? claims.COURTED === "SUPPORTED" : rows[k] === true), each = Object.fromEntries(keys.map((k) => [k, sq(F[k] - (came(k) ? 1 : 0))]));
    return { terms: keys.length, score: keys.reduce((s, k) => s + each[k], 0) / keys.length, each };
}
