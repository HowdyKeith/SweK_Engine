// WebGLEngine/brain/flyDayLearnedPlume.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDayLearnedPlume-selfcheck.mjs (pure).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 27 (committed at 19ecf90a0, before this file existed).
//
// A DAY IN THE LIFE, STAGE 15a: THE SMELL IT LEARNED CHOOSES THE PLUME IT FOLLOWS (27.2).
//   * THE CONSTANTS (LEARNED_PLUME, ARMS, TIMES): 27.2's choices, 27.3's rows and bounds, 27.4's forecasts, the record the rows are held to.
//   * THE WORLD (twoPlumeOf): two sources 34 pixels either side of the frame's midline (±2.516 cm), source 0 west carrying the life's odour 0 and source 1 east its odour 1. Source 1's plume is the
//     recording as 11a reads it; source 0's is the same recording 900 frames (60 s) later, wrapped at 3600. It is handed to 11a's runTrial as a plume, so NO 11a MODULE IS CHANGED: the wrapper answers
//     flyPlume.odourAt's one call a sample, and 11a's own arithmetic does the rest.
//   * THE SNIFF (sniffCells, driveOf): at a sample where either plume has odour above 0 at the fly, the Kenyon cells of the STRONGER plume's odour fire as the forage act draws a presentation (each cell
//     of the odour's set with P_ON, every other with P_BG, from the walk's sniff stream); the fly's own drive on them -- bias + sum_m v_m (s_m / base_m - 1), mushroomFly.act's line for line -- decides.
//     Above 0 the walker receives that plume's odour; otherwise it receives 0. NOTHING IS TAUGHT AND NOTHING DRIFTS DURING A WALK: the fly's act is never called.
//   * THE MEMORY (forageOf, goodAt): the forage act (stage 3, unchanged) run once an arm a day, its connections taken at NOON (when the 15th visit begins, the meanings about to swap) and at END (as the
//     act leaves them). At neither has the last visit's lesson been taught: the fly teaches a visit's lesson at the start of its next decision, and the act makes no further one.
//   * A WALK (walkOf, recordOf): 11a's trial from walk j's seed in the wrapper, ended at the first sample within 2 cm of either source (flyPlume's own successCm) or at 2700 (3 min).
//   * THE ROWS (countsOf, shareOf, switchesOf, rowsOf, claimOf, brierOf): 27.3, pure. FILES is the reader's (tools/flyDayStage15aAgg.mjs).
// The memory gates the smell by a rule chosen here, not through neurons: nothing wires the mushroom body's output to upwind walking (27.6). Pure: no node import, no DOM, no Math.random.
"use strict";
import * as P from "./flyPlume.mjs";
import * as F from "./flyDayForage.mjs";
import * as L from "./flyDayLesion.mjs";
import { P_ON, P_BG, SWAP_AT, stream } from "./rl/odorEnv.mjs";

const range = (a, n) => Object.freeze(Array.from({ length: n }, (_, k) => a + k));
/** Section 27's fixed choices (27.2), rows and bounds (27.3) and forecasts (27.4). */
export const LEARNED_PLUME = Object.freeze({
    registration: Object.freeze({ note: "brain/FLY_DAY_DEMO_WIP.md", section: 27, registeredAt: "19ecf90a0", integrity: Object.freeze(["FILES", "SAME-DRIVE"]),
        weighed: Object.freeze(["CHOOSES", "NOON", "CHANCE", "STUCK"]), predicted: Object.freeze(["SWITCH", "PPL1", "OPEN", "FEWER"]), claim: "FOLLOWS" }),
    forecasts: Object.freeze({ FILES: 0.96, "SAME-DRIVE": 0.92, CHOOSES: 0.92, NOON: 0.88, CHANCE: 0.90, STUCK: 0.93, SWITCH: 0.40, PPL1: 0.85, OPEN: 0.88, FEWER: 0.95, FOLLOWS: 0.68 }),
    round: "fly-day-stage15a", stage: "15a",
    days: 100, walksADay: 5, tryDays: 20,                                   // day k takes walks 5k to 5k+4; --tryout takes stage 3's 20 try-out lives
    sourcePx: 34, shiftFrames: 900, samples: P.PLUME.scoreAt,              // ±34 pixels (the nearest whole pixel to the forage act's 2.5 cm); source 0's plume 60 s later; 3 min
    walkSeed0: 1820000001, sniffSeed0: 1850000001, tryWalkSeed0: 1810000001, trySniffSeed0: 1860000001,
    kept: Object.freeze({ arm: "LEARNED", days: range(0, 2), inDay: 0 }),   // the walks a run file keeps every sample of: days 0 and 1 of the LEARNED arm, their first walk, at each time
    reported: Object.freeze({ arm: "LEARNED", days: 20 }),                  // reported, not weighed: all 12 RECOV draws on days 0 to 19
    bounds: Object.freeze({ choose: 0.70, chanceLo: 0.40, chanceHi: 0.60, stuck: 0.02 }),
    windows: F.DAY_FORAGE.windows,
    held: Object.freeze({ stage3: Object.freeze({ file: "brain/flyDay-stage3.key.json", commit: "c8bc82ac0", sha256: "2d384186e1632ce7b93c6f26e9e308c3c1d6b53a1a10cbe42c21d1d12123948d" }) }),
    files: Object.freeze({ node: "brain/flyDay-stage15a.node.json" }),
});
/** 27.3's ten rows, in the note's order (the Brier score's terms, with FOLLOWS). */
export const ROWS = Object.freeze(["FILES", "SAME-DRIVE", "CHOOSES", "NOON", "CHANCE", "STUCK", "SWITCH", "PPL1", "OPEN", "FEWER"]);
/** The two times a walk is taken (27.2): the memory at the swap, and as the forage act leaves it. */
export const TIMES = Object.freeze(["NOON", "END"]);
/** The five arms (27.2). `fly` null is OPEN: no mushroom body, every sniff through. `lesion` names a forage class silenced in its teachers (12.2's rule). */
export const ARMS = Object.freeze([
    Object.freeze({ name: "LEARNED", fly: "RECOV-9", lesion: null, label: "the day's fly: it learns and it recovers" }),
    Object.freeze({ name: "FROZEN", fly: "FROZEN-9", lesion: null, label: "the same weights, never taught" }),
    Object.freeze({ name: "RECOVOFF", fly: "RECOVOFF-9", lesion: null, label: "it learns and never recovers (p_b = 0)" }),
    Object.freeze({ name: "PPL1", fly: "RECOV-9", lesion: "PPL1", label: "the day's fly with its PPL1 dopamine neurons silenced" }),
    Object.freeze({ name: "OPEN", fly: null, lesion: null, label: "no mushroom body: every sniff gets through" }),
]);
export const ARM_NAMES = Object.freeze(ARMS.map((a) => a.name));
/** An arm by name, or a throw. */
export function armOf(name) { const a = ARMS.find((x) => x.name === name); if (!a) throw new Error(`flyDayLearnedPlume.armOf: no arm ${name} (${ARM_NAMES.join(", ")})`); return a; }
/** An arm's kit: the forage kit, with its teachers lesioned if the arm names a class (brain/flyDayLesion.teachLesioned). */
export function kitFor(arm, kit) {
    if (!arm.lesion) return kit;
    const cls = L.forageClassesOf(kit.circuit)[arm.lesion];
    if (!cls) throw new Error(`flyDayLearnedPlume.kitFor: no forage class ${arm.lesion} (${Object.keys(L.forageClassesOf(kit.circuit)).join(", ")})`);
    return { ...kit, teach: L.teachLesioned(kit.circuit, cls) };
}
/** An arm's fly, fresh, on its own teachers; null for OPEN. */
export const flyFor = (arm, kit) => (arm.fly === null ? null : F.flyOf(arm.fly, kitFor(arm, kit)));

// ---- the seeds and the lives ------------------------------------------------------------------------------------------------------------------------------
const X = LEARNED_PLUME;
/** The walks of day k, in order: 5k to 5k+4. */
export function walksOfDay(k, { days = X.days } = {}) {
    if (!Number.isInteger(k) || k < 0 || k >= days) throw new Error(`flyDayLearnedPlume.walksOfDay: a day is 0..${days - 1} (got ${k})`);
    return range(k * X.walksADay, X.walksADay);
}
/** Walk j's seed and its sniff stream's seed (27.2); the try-out's are another family. */
export const walkSeed = (j, tryout = false) => seedAt(j, tryout ? X.tryWalkSeed0 : X.walkSeed0, "walkSeed");
export const sniffSeed = (j, tryout = false) => seedAt(j, tryout ? X.trySniffSeed0 : X.sniffSeed0, "sniffSeed");
function seedAt(j, seed0, what) {
    if (!Number.isInteger(j) || j < 0 || j >= X.days * X.walksADay) throw new Error(`flyDayLearnedPlume.${what}: a walk is 0..${X.days * X.walksADay - 1} (got ${j})`);
    return seed0 + j;
}
/** Day k's forage life: the day's own (12.2's DAY_FORAGE.lives[k]), or stage 3's try-out life. */
export function lifeSeed(k, tryout = false) {
    const lives = tryout ? F.DAY_FORAGE.tryout : F.DAY_FORAGE.lives;
    if (!Number.isInteger(k) || k < 0 || k >= (tryout ? X.tryDays : X.days)) throw new Error(`flyDayLearnedPlume.lifeSeed: a day is 0..${(tryout ? X.tryDays : X.days) - 1} (got ${k})`);
    return lives[k];
}
/** Which source carries the food at a time (27.2): before the swap the life's flower 1 - bad, after it the flower bad (flyDayForage.badAt's rule at visit 14 and visit 29). */
export function goodAt(time, bad) {
    if (!TIMES.includes(time)) throw new Error(`flyDayLearnedPlume.goodAt: a time is ${TIMES.join(" or ")} (got ${time})`);
    if (bad !== 0 && bad !== 1) throw new Error(`flyDayLearnedPlume.goodAt: the bad flower is 0 or 1 (got ${bad})`);
    const t = time === "NOON" ? SWAP_AT - 1 : F.DAY_FORAGE.visits - 1;
    return F.badAt(0, bad, t) ? 1 : 0;
}

// ---- the sniff --------------------------------------------------------------------------------------------------------------------------------------------
/** The cells an odour's presentation fires, ascending: each cell of the set with P_ON, every other with P_BG, drawn from `draw` in cell order (the forage act's own draw). */
export function sniffCells(odor, draw, into = []) {
    into.length = 0;
    for (let k = 0; k < odor.length; k++) if (odor[k] ? draw() < P_ON : draw() < P_BG) into.push(k);
    return into;
}
/** The fly's drive on firing cells x with its connections as they stand -- mushroomFly.act's own sum, without teaching, drift or state. */
export function driveOf(fly, x, s = new Float64Array(fly.nm)) {
    const nm = fly.nm, w = fly.w, to = fly.to, st = fly.start;
    s.fill(0);
    for (const k of x) for (let e = st[k]; e < st[k + 1]; e++) s[to[e]] += w[e];
    let drive = fly.p[nm];
    for (let m = 0; m < nm; m++) { const v = fly.p[m]; if (v !== 0 && fly.base[m] > 0) drive += v * (s[m] / fly.base[m] - 1); }
    return drive;
}
/** Whether a fly's connections can change at all: it neither teaches nor drifts (FROZEN). */
export const stillFly = (fly) => !!fly && fly.rate() === 0 && (typeof fly.recovery !== "function" || fly.recovery() === 0);

// ---- the world --------------------------------------------------------------------------------------------------------------------------------------------
/** Source j's place: 0 west at -34 pixels, 1 east at +34, both on the frame's source row. { px, cm }. */
export function sourceAt(j) {
    if (j !== 0 && j !== 1) throw new Error(`flyDayLearnedPlume.sourceAt: a source is 0 or 1 (got ${j})`);
    const px = j === 1 ? X.sourcePx : -X.sourcePx;
    return { px, cm: px * P.PLUME.frame.pxMm / 10 };
}
export const SOURCES = Object.freeze([sourceAt(0), sourceAt(1)].map(Object.freeze));
/** How far the fly at (x, y) cm is from each source, cm. */
export const farOf = (x, y) => SOURCES.map((s) => Math.sqrt((x - s.cm) ** 2 + y * y));
/** Which source the fly at (x, y) cm has reached (within flyPlume's 2 cm), or -1; source 0 first on a tie. */
export const reached = (x, y) => { const d = farOf(x, y); return d[0] <= P.PLUME.successCm ? 0 : d[1] <= P.PLUME.successCm ? 1 : -1; };
/** Source j's odour at pixel (yi, xi) of frame t, as the recording gives it: source 1 at the recording's own frame, source 0 at the frame 900 later (wrapped), each shifted 34 columns. */
export function sourceOdour(plume, j, yi, xi, t) {
    const c = xi + (j === 1 ? -X.sourcePx : X.sourcePx);
    if (c < 1 || c > P.PLUME.frame.cols) return 0;
    return P.maxM0(plume.at(yi, c, j === 1 ? t : (t - 1 + X.shiftFrames) % P.PLUME.frame.loop + 1));
}
/** The plume 11a's runTrial is handed (27.2): at the fly's pixel it answers the stronger source's odour if the fly's memory lets it through, else 0. `state` is walkOf's; `fly` null lets everything through.
 *  It answers odourAt's one call a sample, and odourAt does not call it when the fly is outside the frame (where there is no odour to smell). */
export function twoPlumeOf(plume, { fly, odors, draw, state }) {
    const s = fly ? new Float64Array(fly.nm) : null, cells = [];
    return Object.freeze({ kind: "two-source", rows: plume.rows, cols: plume.cols, frames: plume.frames, at(yi, xi, t) {
        const i = state.i + 1;                                   // onSample sets state.i at the end of each sample, so this call answers the next one
        if (state.n) return 0;                                   // the walk has ended: the fly smells nothing more
        const c0 = sourceOdour(plume, 0, yi, xi, t), c1 = sourceOdour(plume, 1, yi, xi, t);
        if (!(c0 > 0) && !(c1 > 0)) return 0;
        const j = c1 > c0 ? 1 : 0, odour = j === 1 ? c1 : c0;
        state.sniffs++;
        if (!fly) { state.through++; if (state.sniff) state.sniff[i - 1] = SNIFF.THROUGH; return odour; }
        if (driveOf(fly, sniffCells(odors[j], draw, cells), s) > 0) { state.through++; if (state.sniff) state.sniff[i - 1] = SNIFF.THROUGH; return odour; }
        if (state.sniff) state.sniff[i - 1] = SNIFF.BLOCKED;
        return 0;
    } });
}
/** What a kept walk's sniff byte says of a sample: nothing to smell, sniffed and blocked, sniffed and through. */
export const SNIFF = Object.freeze({ NONE: 0, BLOCKED: 1, THROUGH: 2 });

// ---- a walk -----------------------------------------------------------------------------------------------------------------------------------------------
/** A walk's columns, in the order a kept walk keeps them. */
export const COLUMNS = Object.freeze(["x", "y", "heading", "odour", "on", "off"]);
/** One walk (27.2): 11a's trial from `seed` in the two-source plume, ended at the first sample within 2 cm of a source. fly null is OPEN.
 *  Returns { seed, sniffSeed, n, who (the source reached, or -1), found, sniffs, through, left (the distances from the two sources at its last sample), trace?, sniff? }. */
export function walkOf(plume, { fly, odors, seed, sniffSeed: ss, samples = X.samples, trace = false }) {
    if (!Array.isArray(odors) || odors.length !== 2) throw new Error("flyDayLearnedPlume.walkOf: odors are the life's two Kenyon-cell sets");
    if (!Number.isInteger(samples) || samples < 1) throw new Error(`flyDayLearnedPlume.walkOf: samples is a whole number from 1 (got ${samples})`);
    const state = { i: 0, n: 0, who: -1, sniffs: 0, through: 0, sniff: trace ? new Uint8Array(samples) : null };
    const two = twoPlumeOf(plume, { fly, odors, draw: stream(ss), state });
    let last = [0, 0];
    const r = P.runTrial(seed, { plume: two, samples, trace, onSample: (i, x, y) => {
        state.i = i;
        if (state.n) return;
        last = [x, y];
        const who = reached(x, y);
        if (who >= 0) { state.n = i; state.who = who; }
    } });
    const n = state.n || samples, out = { seed, sniffSeed: ss, n, who: state.who, found: state.who >= 0, sniffs: state.sniffs, through: state.through, left: farOf(last[0], last[1]) };
    if (trace) { out.trace = Object.fromEntries([...COLUMNS, "turn"].map((f) => [f, r.trace[f].slice(0, n)])); out.sniff = state.sniff.slice(0, n); }
    return out;
}
/** What a run's file keeps of a walk (27.2): { j, seed, sniffSeed, n, who, good (the source carrying the food at its time), found, sniffs, through }. */
export const recordOf = (walk, j, good) => ({ j, seed: walk.seed, sniffSeed: walk.sniffSeed, n: walk.n, who: walk.who, good, found: walk.found, sniffs: walk.sniffs, through: walk.through });

// ---- the memory -------------------------------------------------------------------------------------------------------------------------------------------
/** The forage act for one arm on one life (stage 3, unchanged), with the memory taken at the two times and the read-out checked against the fly's own act (27.3's SAME-DRIVE).
 *  Returns { seed, bad, odors, day, memory: { NOON, END }, drive: { visits, equal, worst }, still }. OPEN runs no forage act, and its memories are null. */
export function forageOf({ seed, fly, nk, checkEvery = null }) {
    const life = new F.ForageLife({ order: "alt", nk }).reset(seed);
    // OPEN has no mushroom body, so it has no forage act: the life is reset for its two odours and its bad flower, which are drawn before any visit, and no visit is taken
    if (!fly) return { seed, bad: life.bad, odors: life.odors, day: null, memory: { NOON: null, END: null }, drive: { visits: 0, equal: 0, worst: 0 }, still: false };
    const still = stillFly(fly), every = checkEvery === null ? still : checkEvery, s = new Float64Array(fly.nm);
    const drive = { visits: 0, equal: 0, worst: 0 };
    let memNoon = null;
    while (!life.done) {
        const v = life.advance(fly);
        // the read-out on the cells that just fired. At visit 0 nothing has been taught and no drift has moved a weight (w was set to w0 and drawn back toward it), and a still fly never changes at all
        if (v && v.tick === life.tick && (every || v.t === 0)) {
            const d = driveOf(fly, life.lastX, s), off = Math.abs(d - v.drive);
            drive.visits++; if (Object.is(d, v.drive)) drive.equal++; if (off > drive.worst) drive.worst = off;
        }
        if (memNoon === null && life.t === SWAP_AT) memNoon = Float64Array.from(fly.w);
    }
    if (memNoon === null) throw new Error(`flyDayLearnedPlume.forageOf: life ${seed} never reached visit ${SWAP_AT}`);
    return { seed, bad: life.bad, odors: life.odors, day: F.dayOf(life), memory: { NOON: memNoon, END: Float64Array.from(fly.w) }, drive, still };
}
/** A fly with a memory put back into it, for the walks: the arm's fresh fly, its connections set. */
export function walkerOf(arm, kit, memory) {
    const fly = flyFor(arm, kit);
    if (fly && memory) { if (memory.length !== fly.w.length) throw new Error(`flyDayLearnedPlume.walkerOf: ${memory.length} connections for ${fly.w.length}`); fly.w.set(memory); }
    return fly;
}

// ---- the rows (27.3), pure --------------------------------------------------------------------------------------------------------------------------------
/** The walks of one arm at one time, counted: { walks, food, other, none }. Each record says which source carried the food on its day. */
export function countsOf(walks, good = (w) => w.good) {
    const c = { walks: 0, food: 0, other: 0, none: 0 };
    for (const w of walks) { c.walks++; if (w.who < 0) c.none++; else if (w.who === good(w)) c.food++; else c.other++; }
    return c;
}
/** The share of the walks that ended at a source which ended at the food's, or null if none did. */
export const shareOf = (c) => (c && c.food + c.other > 0 ? c.food / (c.food + c.other) : null);
/** SWITCH's pairs: over an arm's walks, the pairs whose NOON and END walk both ended at a source, and those of them that ended at different sources. */
export function switchesOf(noon, end) {
    if (noon.length !== end.length) throw new Error(`flyDayLearnedPlume.switchesOf: ${noon.length} NOON walks and ${end.length} END walks`);
    let both = 0, differed = 0;
    noon.forEach((a, i) => { const b = end[i]; if (a.j !== b.j) throw new Error(`flyDayLearnedPlume.switchesOf: walk ${a.j} against ${b.j}`); if (a.who >= 0 && b.who >= 0) { both++; if (a.who !== b.who) differed++; } });
    return { both, differed };
}
const within = (v, lo, hi) => typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi;
/** 27.3's rows from the counts: `counts[arm][time]` (countsOf's), `switches` (switchesOf's for LEARNED), `drive` ({ visits, equal, worst } summed), `want` (the visits SAME-DRIVE asks for), `files`. */
export function rowsOf({ files, counts, switches, drive, want }) {
    const B = X.bounds, at = (a, t) => shareOf(counts[a] && counts[a][t]), arrived = (a) => TIMES.reduce((s, t) => s + (counts[a] && counts[a][t] ? counts[a][t].food + counts[a][t].other : 0), 0);
    const walks = (a) => TIMES.reduce((s, t) => s + (counts[a] && counts[a][t] ? counts[a][t].walks : 0), 0);
    return {
        FILES: files === true,
        "SAME-DRIVE": !!drive && drive.visits === want && drive.equal === want && drive.worst === 0,
        CHOOSES: typeof at("LEARNED", "END") === "number" && at("LEARNED", "END") >= B.choose,
        NOON: typeof at("LEARNED", "NOON") === "number" && at("LEARNED", "NOON") >= B.choose,
        CHANCE: within(at("FROZEN", "END"), B.chanceLo, B.chanceHi),
        STUCK: !!counts.RECOVOFF && counts.RECOVOFF.END.walks > 0 && counts.RECOVOFF.END.food + counts.RECOVOFF.END.other <= B.stuck * counts.RECOVOFF.END.walks,
        SWITCH: !!switches && switches.both > 0 && 2 * switches.differed > switches.both,
        PPL1: within(at("PPL1", "END"), B.chanceLo, B.chanceHi),
        OPEN: TIMES.every((t) => within(at("OPEN", t), B.chanceLo, B.chanceHi)),
        FEWER: walks("LEARNED") > 0 && walks("OPEN") > 0 && arrived("LEARNED") < arrived("OPEN"),
    };
}
/** The claim (27.3): NOT WEIGHED if FILES or SAME-DRIVE misses; else FOLLOWS by CHOOSES, NOON, CHANCE and STUCK. */
export function claimOf(rows) {
    if (X.registration.integrity.some((r) => rows[r] !== true)) return { weighed: false, FOLLOWS: "NOT WEIGHED" };
    return { weighed: true, FOLLOWS: X.registration.weighed.every((r) => rows[r] === true) ? "SUPPORTED" : "NOT SUPPORTED" };
}
/** 27.3's Brier score: over the ten rows and FOLLOWS (11 terms); if an integrity row misses, over those two alone. { terms, score, each }. */
export function brierOf(rows, claim) {
    const F2 = X.forecasts, keys = claim.weighed ? [...ROWS, "FOLLOWS"] : [...X.registration.integrity];
    const came = (k) => (k === "FOLLOWS" ? claim.FOLLOWS === "SUPPORTED" : rows[k] === true), each = Object.fromEntries(keys.map((k) => [k, (F2[k] - (came(k) ? 1 : 0)) ** 2]));
    return { terms: keys.length, score: keys.reduce((s, k) => s + each[k], 0) / keys.length, each };
}
/** A walk in a few words. */
export function walkWords(w, good = null) {
    const who = `walk ${w.j ?? "-"} (seed ${w.seed}, sniffs ${w.sniffSeed})`, secs = (w.n / P.PLUME.hz).toFixed(1);
    if (w.who < 0) return `${who}: it reached neither source in ${secs} s of the fly's time; it ended ${w.left ? w.left.map((d) => d.toFixed(1)).join(" and ") : "-"} cm from them`;
    const which = w.who === 0 ? "west" : "east";
    return `${who}: it reached the ${which} source in ${secs} s of the fly's time` + (good === null ? "" : `, which carried ${w.who === good ? "the food" : "the other smell"}`);
}
