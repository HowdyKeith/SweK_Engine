// WebGLEngine/tools/ship/headToHead181.mjs -- Round H181 of brain/HEAD_TO_HEAD.md (registered 2026-12-22)
// ---------------------------------------------------------------------------------------------------------------
// WHAT H179 DID NOT TIME: the lab's cloth with self-contact switched off (every sheet at 5, 10 and 20 iterations), and with it on at the
// iteration counts set by hand. H179's loops and arms: LT the lab's per-iteration path, GT the device step (H177's arm GT with self-contact,
// its arm DT, direct dispatch and no pairs, without), both on H176's tiled network.
// Opens no device: the command (headToHead181Cmd.mjs) hands the arms' parts in.
// ---------------------------------------------------------------------------------------------------------------
import * as H35 from "./headToHead135.mjs";
import * as H179 from "./headToHead179.mjs";
import { adapterIsHardware } from "./headToHead139.mjs";
import { LAB_AUTO_ITERS } from "../../physics/learned/nedoLabScene.mjs";

export const COUNTS = Object.freeze([5, 10, 20]), STEPS_ON = 300, STEPS_OFF = 150, OVER_SHARE = 0.02, OWN_MOVES = 10, OWN_MOVES_BIG = 2;
const cell = (sheet, iterations, contact) => Object.freeze({ key: `${sheet} ${iterations} ${contact ? "on" : "off"}`, sheet, iterations, contact, auto: LAB_AUTO_ITERS[sheet] === iterations, steps: contact ? STEPS_ON : STEPS_OFF });
/** 12 cells without self-contact, then the 8 with it that H179 did not time. */
export const CELLS = Object.freeze([false, true].flatMap((on) => H179.SHEETS.flatMap((s) => COUNTS.map((k) => cell(s, k, on)))).filter((c) => !c.contact || !c.auto));
const OFF = CELLS.filter((c) => !c.contact), ON = CELLS.filter((c) => c.contact), touching = (c) => c.contact && H179.TOUCHING.includes(c.sheet);

/** One cell: both arms timed on their own trajectories, then GT taking each of LT's steps. */
export async function runCell(c, parts, { steps = c.steps, now } = {}) {
    const S = { ...H35.sceneFor(c.sheet), iterations: c.iterations }, o = { S, steps, contact: c.contact, device: c.contact ? "GT" : "DT" };
    return { timed: await H179.runSheet(c.sheet, parts, { ...o, ...(now ? { now } : {}) }), paired: await H179.runPaired(c.sheet, parts, o) };
}

// reading: { adapter, cells: { KEY: { timed, paired } } }
const pos = (v) => Number.isFinite(v) && v > 0, at = (r, c) => (r.cells || {})[c.key];
export function checks(r) {
    const have = CELLS.filter((c) => at(r, c)), ran = have.filter((c) => ["LT", "GT"].every((a) => { const x = at(r, c).timed.arms[a]; return x && x.steps === c.steps && x.finite && x.pins && pos(at(r, c).timed.times.all[a]); }));
    const seen = CELLS.filter(touching).filter((c) => at(r, c) && at(r, c).timed.times.contact.steps >= H179.MIN_CONTACT && at(r, c).timed.times.free.steps >= H179.MIN_FREE), took = have.filter((c) => at(r, c).paired.steps === c.steps && at(r, c).paired.finite);
    return [
        { id: 1, pass: adapterIsHardware(r.adapter), what: `adapter ${r.adapter}` },
        { id: 2, pass: ran.length === CELLS.length, what: `${ran.length} of ${CELLS.length} cells ran both arms to the end, finite, on their pins` },
        { id: 3, pass: seen.length === CELLS.filter(touching).length, what: `${seen.length} of ${CELLS.filter(touching).length} cells of DRAPE and FOLD in contact have both arms on pairs for ${H179.MIN_CONTACT} steps and neither for ${H179.MIN_FREE}` },
        { id: 4, pass: took.length === CELLS.length, what: `${took.length} of ${CELLS.length} paired runs complete and finite` },
    ];
}
const under = (t, bar) => pos(t.LT) && pos(t.GT) && t.GT <= bar * t.LT;
// As amended before Greener ran: a step over the bar is the sheet's own touchiness where the lab's own step, nudged by 1e-9 m, moves at least a tenth as far as GT is off,
// and at least half as far once that is over H179's cap; however many there are. The rule as first registered counted them, and is still read out.
const touchy = (e) => Number.isFinite(e.gap) && Number.isFinite(e.lab) && e.gap <= (e.gap > H179.MAX_GAP ? OWN_MOVES_BIG : OWN_MOVES) * e.lab;
const listed = (p) => p.worst <= H179.PAIRED_TOL || p.overs.length > 0;
const agrees = (p) => listed(p) && p.overs.every(touchy);
const agreedFirst = (p, steps) => listed(p) && p.overs.length <= OVER_SHARE * steps && p.overs.every(H179.explained);
/** The sheets worth moving with self-contact off (0.8 x LT at the lab's own count, no slower at any count); the cells with it on where GT is slower;
    the cells where GT takes another step than LT (differsFirst: by the rule as first registered), or crosses on more steps than LT does. */
export function partsOf(r) {
    const t = (c) => at(r, c).timed.times, x = (c) => at(r, c).timed.arms, keys = (l) => l.map((c) => c.key);
    return { worth: H179.SHEETS.filter((s) => OFF.filter((c) => c.sheet === s).every((c) => under(t(c).all, c.auto ? H179.WORTH : H179.NOT_SLOWER))),
             slower: keys(ON.filter((c) => !(touching(c) ? under(t(c).contact, H179.NOT_SLOWER) && under(t(c).free, H179.NOT_SLOWER) : under(t(c).all, H179.NOT_SLOWER)))),
             differs: keys(CELLS.filter((c) => !agrees(at(r, c).paired))), differsFirst: keys(CELLS.filter((c) => !agreedFirst(at(r, c).paired, c.steps))), crossed: keys(ON.filter((c) => x(c).GT.crossingSteps > x(c).LT.crossingSteps)) };
}
/** What the lab changes: the sheets that go to the device step with self-contact off, and the cells with it on that go back. */
export function movesOf(r) {
    if (checks(r).some((c) => !c.pass)) return { off: [], back: [] };
    const p = partsOf(r);
    return { off: p.worth.filter((s) => !OFF.some((c) => c.sheet === s && p.differs.includes(c.key))), back: ON.map((c) => c.key).filter((k) => [p.slower, p.differs, p.crossed].some((l) => l.includes(k))) };
}
const same = (l) => (l.length ? `DIFFERS (${l.join(", ")})` : "AGREES");
export function verdictOf(r) {
    const bad = checks(r).filter((c) => !c.pass).map((c) => c.id);
    if (!CELLS.every((c) => at(r, c))) return `NOT WEIGHED (${bad.join(", ")})`;
    const p = partsOf(r), t = `CONTACT OFF: ${p.worth.length ? `WORTH IT (${p.worth.join(", ")})` : "NOT WORTH IT"}; BY HAND: ${p.slower.length ? `SLOWER (${p.slower.join(", ")})` : "NOT SLOWER"}; SAME STEP: ${same(p.differs)}; ${p.crossed.length ? `CROSSES MORE (${p.crossed.join(", ")})` : "CLEAN"}`;
    return bad.length ? `NOT WEIGHED (${bad.join(", ")}; unweighed: ${t})` : t;
}
export function report(r) {
    if (!r.cells) return [`ADAPTER ${r.adapter || "none"}`, `NOT RUN: ${r.notRun || "not a hardware adapter (H103's rule); --allow-software for a smoke"}`];
    const f = (t) => (t.steps ? `${t.LT.toFixed(2)} / ${t.GT.toFixed(2)} (${(t.GT / t.LT).toFixed(2)} x, ${t.steps})` : "none"), m = movesOf(r);
    // the steps over the bar: how many, and the three furthest past the lab's own move
    const overs = (p) => (p.overs.length ? `, ${p.overs.length} over ${H179.PAIRED_TOL}, the furthest past the lab's own moves: ${[...p.overs].sort((a, b) => b.gap / b.lab - a.gap / a.lab).slice(0, 3).map((e) => `step ${e.step}, ${Number(e.gap).toExponential(1)} to its ${Number(e.lab).toExponential(1)}`).join("; ")}` : "");
    return [`ADAPTER ${r.adapter}`, "ms per step, LT / GT (ratio, steps)",
        ...CELLS.filter((c) => at(r, c)).map((c) => { const { timed: { times: t, arms: a }, paired: p } = at(r, c); return `${c.key}${c.auto ? " (auto)" : ""}: all ${f(t.all)}${c.contact ? `; in contact ${f(t.contact)}; free ${f(t.free)}` : ""}; steps with a visible crossing ${a.LT.crossingSteps} / ${a.GT.crossingSteps}; paired worst ${p.worst.toExponential(2)} m at step ${p.worstStep}${overs(p)}`; }),
        ...(CELLS.every((c) => at(r, c)) ? [`SAME STEP by the rule as first registered (at most ${100 * OVER_SHARE}% of a cell's steps over the bar): ${same(partsOf(r).differsFirst)}`] : []),
        ...checks(r).map((c) => `${c.pass ? "ok  " : "FAIL"} ${c.id} ${c.what}`), `MOVES self-contact off to the device step: ${m.off.join(", ") || "none"}; back to the per-iteration path: ${m.back.join(", ") || "none"}`, `VERDICT ${verdictOf(r)}${r.smoke ? " (SMOKE ON A SOFTWARE ADAPTER: NOT THE ROUND)" : ""}`];
}
