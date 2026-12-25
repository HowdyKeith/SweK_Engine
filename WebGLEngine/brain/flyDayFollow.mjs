// WebGLEngine/brain/flyDayFollow.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyDayFollow-selfcheck.mjs (pure) and tools/ship/flyDayRun-selfcheck.mjs (the page).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 28 (committed at eb894d193, before this file existed).
//
// A DAY IN THE LIFE, STAGE 15b: THE WALK IT LEARNED, IN THE DAY AND ON THE PAGE (28.2).
//   * THE CONSTANTS (DAY_FOLLOW, ARMS): 28.2's choices, 28.3's rows and bounds, 28.4's forecasts, the four records the rows are held to.
//   * THE ACT IS 15a's WALK, UNCHANGED (brain/flyDayLearnedPlume.mjs, imported as it stands): the same two sources at +-34 pixels, the same wrapper plume, the same gate (a sniff gets through when the
//     fly's read-out of that source's smell is above 0), the same 3-minute cut. Day k's walk is 15a's LEARNED walk 5k at END -- the first of that day's five, at the time after the whole forage act.
//   * THE ONE THING THAT CARRIES (28.2). Section 12 said nothing carries between the acts but the clock and the record. This is the first act for which that is no longer true, and it is the point of it:
//     the fly the forage act taught is handed on, and its connections gate the sniffs. Nothing flows the other way -- the walk never teaches, never drifts and never touches the forage act's record.
//   * THE DAY'S CLOCK (actsOf, clockWithFollow, clockOkActs): the follow act goes between forage and the threat and takes ceil(20 n / 3) ticks of 10 ms, by 11b's own ticksOf (a sample is 1/15 s). The
//     five-act clock (flyDayWhole.clockOk) and the six-act one (flyDayPlume.clockOk6) are not changed; a day can carry neither walk, either, or both.
//   * THE WORDS (STRIP, stripLine): the honesty strip's line for the act, with 27.8's verdict quoted.
//   * THE ROWS (sameAs15a, sameWalk, drawOf, rowsOf, claimOf, brierOf): 28.3, pure. FILES is the reader's (tools/flyDayStage15bAgg.mjs).
// The memory gates the smell by a rule chosen in 27.2, not through neurons: nothing wires the mushroom body's output to upwind walking (28.6). Pure: no node import, no DOM, no Math.random.
"use strict";
import * as D from "./flyDayLearnedPlume.mjs";
import * as P from "./flyPlume.mjs";
import { ticksOf } from "./flyDayPlume.mjs";
import { spanOf } from "./flyDayWhole.mjs";

const range = (a, n) => Object.freeze(Array.from({ length: n }, (_, k) => a + k));
const X15a = D.LEARNED_PLUME;
/** Section 28's fixed choices (28.2), rows and bounds (28.3) and forecasts (28.4). */
export const DAY_FOLLOW = Object.freeze({
    registration: Object.freeze({ note: "brain/FLY_DAY_DEMO_WIP.md", section: 28, registeredAt: "eb894d193", integrity: Object.freeze(["FILES"]),
        weighed: Object.freeze(["SAME-15a", "WALKS", "DAY", "MEMORY", "D3-FOLLOW"]), claim: "IN-DAY-15b" }),
    forecasts: Object.freeze({ FILES: 0.96, "SAME-15a": 0.90, WALKS: 0.90, DAY: 0.88, MEMORY: 0.92, "D3-FOLLOW": 0.92, "IN-DAY-15b": 0.67 }),
    round: "fly-day-stage15b", stage: "15b",
    act: "follow", after: "forage",                                  // the seventh act and the act it follows (28.2)
    nodeDays: X15a.days, days: range(0, 10), kept: range(0, 2),      // node's 100 days; the page's ten days; the days a page file keeps every sample of, for the day's own fly
    tryDays: range(0, 2), tryout: X15a.tryDays,                      // --tryout: stage 3's try-out days 0 and 1, of its 20
    arm: "LEARNED",                                                  // the day's own fly, and the page act's default
    bounds: Object.freeze({ median: 6.67, p95: 13.3, tol: 1e-9 }),   // 20.3's bounds, unchanged; DAY's 1e-9 (16.8)
    held: Object.freeze({
        node15a: Object.freeze({ file: "brain/flyDay-stage15a.node.json", commit: "245d47320", sha256: "c92ccd2343d4be64bb85e019db79e8b34124ef5ad7c503a543946c930baed6c7" }),
        node11b: Object.freeze({ file: "brain/flyDay-stage11b.node.json", commit: "bef80ff38", sha256: "85922dbafe38958f1278a46f33ca2fc855deaf87fb545392c64fb0fb5abba511" }),
        node8: Object.freeze({ file: "brain/flyDay-stage8.node.json", commit: "81a3fee28", sha256: "78fb939449f55fb81a041b782ca2d870c97188c38c2e9eddf421994a059f9fec" }),
        stage3: X15a.held.stage3 }),
    files: Object.freeze({ node: "brain/flyDay-stage15b.node.json", page: "brain/flyDay-stage15b-page.json" }),
});
/** 28.3's six rows, in the note's order (the Brier score's terms, with the claim). */
export const ROWS = Object.freeze(["FILES", "SAME-15a", "WALKS", "DAY", "MEMORY", "D3-FOLLOW"]);
/** The act's five arms (28.2): 15a's, in 15a's order, the day's own fly first. */
export const ARMS = D.ARMS;
export const ARM_NAMES = D.ARM_NAMES;
const Y = DAY_FOLLOW;

// ---- the day's walk ---------------------------------------------------------------------------------------------------------------------------------------
/** Day k's walk, in 15a's numbering: the first of its five, 5k. */
export function walkOfDay(k, { days = Y.nodeDays } = {}) { return D.walksOfDay(k, { days })[0]; }
/** Day k's follow walk (28.2): { k, j, seed, sniffSeed, arm }, at 15a's END. A try-out day is one of stage 3's 20 try-out lives, on 15a's try-out seeds. */
export function dayWalk(k, { arm = Y.arm, tryout = false } = {}) {
    const j = walkOfDay(k, { days: tryout ? Y.tryout : Y.nodeDays });
    return { k, j, arm, seed: D.walkSeed(j, tryout), sniffSeed: D.sniffSeed(j, tryout) };
}
/** The runs' walks (28.2). Node's: days 0 to 99 by the day's own fly, and days 0 to 9 by each of the other four arms. */
export function runWalks(tryout = false) {
    const days = tryout ? Y.tryDays : range(0, Y.nodeDays), out = days.map((k) => dayWalk(k, { tryout }));
    for (const k of tryout ? Y.tryDays : Y.days) for (const a of ARM_NAMES) if (a !== Y.arm) out.push(dayWalk(k, { arm: a, tryout }));
    return out;
}
/** The same, as the page runs them (28.2): ten days, five arms each; the day's own fly's shown, the other four computed only; days 0 and 1 of the day's own fly with every sample. */
export function pageWalks(tryout = false) {
    const days = tryout ? Y.tryDays : Y.days, kept = tryout ? Y.tryDays : Y.kept, out = [];
    for (const k of days) for (const a of ARM_NAMES) out.push({ ...dayWalk(k, { arm: a, tryout }), show: a === Y.arm, every: a === Y.arm && kept.includes(k) });
    return out;
}
/** A walk's columns, in the order its sha256 takes them (15a's, then the turns and the sniff bytes). */
export const COLUMNS = D.COLUMNS;
/** The bytes a walk's sha256 is over: 15a's six columns' float64s (little-endian, as every machine this runs on has them), then its turns, then its sniff bytes. */
export function partsOf(walk) {
    if (!walk || !walk.trace || !walk.sniff) throw new Error("flyDayFollow.partsOf: the walk was not kept whole (no trace or no sniff bytes)");
    const parts = [...COLUMNS, "turn"].map((f) => { const a = walk.trace[f]; return new Uint8Array(a.buffer, a.byteOffset, a.byteLength); });
    parts.push(new Uint8Array(walk.sniff.buffer, walk.sniff.byteOffset, walk.sniff.byteLength));
    return parts;
}
/** What a run's file keeps of a walk (28.2): 15a's record of it, with the day, the arm and the sha256 over every sample. */
export const recordOf = (walk, { k, j, arm, good, sha256 }) => ({ k, arm, ...D.recordOf(walk, j, good), sha256 });
/** The five whole numbers 15a's committed record keeps of a walk, which SAME-15a holds this one to (28.3). */
export const SAME_FIELDS = Object.freeze(["n", "who", "found", "sniffs", "through"]);
/** SAME-15a: a walk here is 15a's committed walk. `a` is this run's record, `b` 15a's. The seeds and the day's food must agree too, or the two are not the same walk at all. */
export const sameAs15a = (a, b) => !!a && !!b && a.j === b.j && a.seed === b.seed && a.sniffSeed === b.sniffSeed && a.good === b.good
    && SAME_FIELDS.every((f) => a[f] !== undefined && a[f] === b[f]);
/** WALKS: two records are the same walk, bit for bit -- the day, the arm, the walk, its outcome, its sniffs and its sha256 over every sample. */
export const sameWalk = (a, b) => !!a && !!b && ["k", "arm", "j", "seed", "sniffSeed", "good", ...SAME_FIELDS, "sha256"].every((f) => a[f] !== undefined && a[f] === b[f]);

// ---- the day's clock --------------------------------------------------------------------------------------------------------------------------------------
/** The acts of a day with either walk, both, or neither (28.2), in the day's order. */
export function actsOf({ walk = false, follow = false } = {}) {
    const acts = ["morning"];
    if (walk) acts.push("walk");
    acts.push("forage");
    if (follow) acts.push(Y.act);
    return Object.freeze([...acts, "threat", "chase", "evening"]);
}
/** The seven-act day: the morning, the walk upwind, forage, the walk it learned, the threat, the chase, the evening. */
export const ACTS7 = actsOf({ walk: true, follow: true });
/** The six-act day: the same without the walk upwind, which is a switch of its own and off by every module's default. */
export const ACTS6 = actsOf({ follow: true });
/** The clock of a day with the follow act: the clock without it, with the act after forage and every later act as many ticks later. */
export function clockWithFollow(clock, ticks) {
    const i = clock.findIndex((s) => s.act === Y.after);
    if (i < 0) throw new Error(`flyDayFollow.clockWithFollow: no ${Y.after} act in the clock (${clock.map((s) => s.act).join(", ")})`);
    const before = clock.slice(0, i + 1).map((s) => ({ ...s }));
    return [...before, spanOf(Y.act, before[i].to + 1, ticks), ...clock.slice(i + 1).map((s) => ({ ...s, from: s.from + ticks, to: s.to + ticks }))];
}
/** A clock is whole for the acts given: those acts in that order, contiguous from tick 0. */
export function clockOkActs(clock, acts = ACTS7) {
    if (!Array.isArray(clock) || !Array.isArray(acts) || clock.length !== acts.length) return false;
    let at = 0;
    for (let i = 0; i < clock.length; i++) { const s = clock[i]; if (!s || s.act !== acts[i] || s.from !== at || s.ticks !== s.to - s.from + 1 || s.ticks < 0 || (s.absent && s.ticks !== 0)) return false; at += s.ticks; }
    return true;
}
/** The ticks of the day's clock a follow walk took: its own, or, stopped early, those of the samples shown (11b's ticksOf). */
export const walkTicks = (w) => (w.early ? ticksOf(w.shown) : ticksOf(w.n));

// ---- the words --------------------------------------------------------------------------------------------------------------------------------------------
/** The honesty strip's line for the follow act (28.2). The gate holds every quote to the note. */
export const STRIP = Object.freeze({
    text: "The memory gates which smell reaches the walker by a rule chosen in 27.2, not through neurons: nothing wires the mushroom body to walking. The two sources are one recording twice, 900 frames "
        + "(60 s) apart, and the east source is reached more often than the west. The walker is a published model fitted to walking flies' behaviour (Alvarez-Salvado et al. 2018). This is the one act "
        + "that is handed anything by another: the fly the forage act taught, whose connections gate the sniffs.",
    verdicts: Object.freeze([Object.freeze({ section: "27.8", quote: "FOLLOWS SUPPORTED" }),
        Object.freeze({ section: "27.8", quote: "the day's fly walked to the source carrying the food on 0.855 of the walks that arrived at one" })]),
});
export const stripLine = () => `${STRIP.text} Registered, for the walks in node: ${STRIP.verdicts.map((v) => `${v.quote} (section ${v.section})`).join("; ")}.`;
/** A walk in a few words: 15a's, with the day and the arm it was walked by. */
export function walkWords(w) {
    const arm = D.armOf(w.arm), who = `day ${w.k}, ${arm.name === Y.arm ? "the day's own fly" : arm.label}`;
    if (w.early) return `${who}: ${D.walkWords({ ...w, n: w.shown, left: null }, null).replace(/^walk /, "walk ")} -- stopped before its end`;
    return `${who}: ${D.walkWords(w, w.good)}`;
}

// ---- the rows (28.3), pure --------------------------------------------------------------------------------------------------------------------------------
/** D3-FOLLOW's times: a shown walk's samples, each its drawing and its share of the walk's computing (ms). */
export const drawOf = (w) => w.draw.map((d) => d + w.computeMs / w.n);
const isNum = (v) => typeof v === "number" && Number.isFinite(v);
/** 28.3's rows from the reader's counts: { files; same, sameOf (walks held to 15a, and asked); walks, walksOf (the page's walks that are node's, and asked); days, daysOf; memory, memoryOf (days whose
 *  forage record is identical with the act on and off, and whose sniffs used the fly's own read-out); median, p95 (ms a shown sample) }. */
export function rowsOf({ files, same, sameOf, walks, walksOf, days, daysOf, memory, memoryOf, median, p95 }) {
    const B = Y.bounds, nw = Y.days.length * ARM_NAMES.length, ns = runWalks().length + nw, nd = Y.days.length;
    return {
        FILES: files === true,
        "SAME-15a": sameOf === ns && same === ns,
        WALKS: walksOf === nw && walks === nw,
        DAY: daysOf === nd && days === nd,
        MEMORY: memoryOf === nd && memory === nd,
        "D3-FOLLOW": isNum(median) && isNum(p95) && median <= B.median && p95 <= B.p95,
    };
}
/** The claim (28.3): NOT WEIGHED if FILES misses; else IN-DAY-15b by the other five. */
export function claimOf(rows) {
    const name = Y.registration.claim;
    if (Y.registration.integrity.some((r) => rows[r] !== true)) return { weighed: false, [name]: "NOT WEIGHED" };
    return { weighed: true, [name]: Y.registration.weighed.every((r) => rows[r] === true) ? "SUPPORTED" : "NOT SUPPORTED" };
}
/** 28.3's Brier score: over the six rows and the claim (7 terms); if FILES misses, over FILES alone. { terms, score, each }. */
export function brierOf(rows, claim) {
    const F = Y.forecasts, name = Y.registration.claim, keys = claim.weighed ? [...ROWS, name] : [...Y.registration.integrity];
    const came = (k) => (k === name ? claim[name] === "SUPPORTED" : rows[k] === true), each = Object.fromEntries(keys.map((k) => [k, (F[k] - (came(k) ? 1 : 0)) ** 2]));
    return { terms: keys.length, score: keys.reduce((s, k) => s + each[k], 0) / keys.length, each };
}
/** The walker for one day and arm (28.2): the arm's own fresh fly with the memory put into it, so that nothing the walk does can reach the fly the forage act taught. */
export function walkerFor(arm, kit, memory) { return D.walkerOf(D.armOf(arm), kit, memory); }
/** 15a's own two-source walk, for the day and the page alike. */
export const walkOf = D.walkOf;
/** Which source carries the food at the end of a day's forage act. */
export const goodOf = (bad) => D.goodAt("END", bad);
/** The plume's frames, as 11a reads them (the act's own world is 15a's wrapper). */
export const FRAMES = P.PLUME.frame.loop;
