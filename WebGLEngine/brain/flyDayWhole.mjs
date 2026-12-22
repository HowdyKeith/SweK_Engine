// WebGLEngine/brain/flyDayWhole.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyDayWhole-selfcheck.mjs (pure) and tools/ship/flyDayRun-selfcheck.mjs (the page).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 12 (committed before this file existed).
//
// A DAY IN THE LIFE, STAGE 4b: THE DAY, ITS PORTRAIT AND ITS HONESTY STRIP.
//   * THE DAY (12.2). Day k: the morning (stage 2's orient life DAY_ORIENT.lives[k], PLASTIC draw 1, the FAR landmarks, its ticks 0..999, up to homeEnv's HOME_AT); forage (stage 3's day
//     DAY_FORAGE.lives[k], RECOV draw 9, the alternating order); the threat (a LOOM at seed 11 + k mod 10 with stage 1b's sky lead-in, ON THE PAGE ONLY: node has no chain, and node's record says
//     so); the chase (stage 4a's life DAY_CHASE.lives[k], fly:medial at 30 ms); the evening (the orient life's ticks 1000..1499). One clock of 10 ms ticks runs through the acts in order; each act
//     starts on the tick after the last one ended. NOTHING CARRIES BETWEEN THE ACTS BUT THE CLOCK AND THE RECORD: each act is its own world with its own seed, and the orient life is held at HOME_AT
//     while the middle acts run and resumes unchanged. The order is a script, a stand-in and not a fly circuit. dayInNode is node's day (the key path); brain/flyDayWholePage.mjs is the page's.
//   * THE LESIONS a day can carry: { chase: cells silenced (brain/flyDayLesion.mjs), forage: dopamine neurons silenced, gfCut: the Giant Fiber's output cut (the page's threat only) }.
//   * THE PORTRAIT (12.2: flyPortrait's rule generalised; flyPortrait itself draws the 34-unit record of a 6-DOF duel and is not used). Five bands from the centre outward, one an act in the day's
//     order (radius 0.08 to 0.46 of the canvas in five equal bands). In a band, the act's recorded cells, one spoke each, evenly spaced from -90 degrees: the morning and the evening, the 46 compass
//     neurons' bump exp(3 (cos(angle_k - phi) - 1)) after each tick; forage, the 91 output neurons' responses at each visit's decision (as stage 3's page draws them: flyDayForage.responsesOf just
//     after the fly's act), 0 on other ticks; the threat, the 57 LPLC2 units' 0/1 a frame and the Giant Fiber (1 on a frame with a spike); the chase, the 281 cells' activities at the seen bearing
//     (0 before the delay), on the day's own circuit (lesions included). Time runs outward within the band, at most 120 points a spoke (one every m = ceil(ticks / 120) ticks, carrying the largest
//     activity over its m ticks). Activity is the swing of the line's wave: up to 1.25 places either side at the act's largest activity, as the square root of the share, one swing every 9 points.
//     Brushes (fx/procBrush.mjs, flyPortrait's BRUSH_OPTS): the morning and the evening ribbon, forage fur, the threat sketchy, the chase shaded; a colour an act. The hash is FNV-1a over the
//     segments' float32s (flyPortrait.hashFloats, copied: flyPortrait's imports are not page-cheap; the gate holds the copy to it). A rule chosen by a person, not the fly expressing itself.
//   * THE HONESTY STRIP: a line an act (and the order, and the portrait): what drives it, and the verdicts this note registered for it, quoted; the gate holds every quote to the note.
//   * STAGE 10 (section 18): dayInNode also takes a TWO-EYED threat (threat2, brain/flyDayEscape.dayThreat2's record: both sides' units a frame, each fiber's spike frames, the call), checked by threatOk2
//     against the day's side (threatSide); the portrait's threat ring then draws the right's units and fiber, then the left's. The one-eyed day is unchanged.
// Pure: no node import, no device, no DOM, no Math.random.
"use strict";
import * as W from "./flyDayCompass.mjs";
import * as F from "./flyDayForage.mjs";
import * as C from "./flyDayChase.mjs";
import * as L from "./flyDayLesion.mjs";
import { HOME_AT } from "./rl/homeEnv.mjs";
import { LIFE_STEPS } from "./rl/compassEnv.mjs";
import { ANGLE, BUMP, NE } from "./rl/compassFly.mjs";
import { strokeSegments } from "../fx/procBrush.mjs";

/** Section 12.2's fixed choices for the day and the portrait. */
export const DAY_WHOLE = Object.freeze({
    note: "brain/FLY_DAY_DEMO_WIP.md", section: 12,
    days: 100, acts: Object.freeze(["morning", "forage", "threat", "chase", "evening"]), homeAt: HOME_AT,
    orient: Object.freeze({ fly: "PLASTIC-1", draw: 1, arm: "far" }), forage: Object.freeze({ fly: "RECOV-9", order: "alt" }),
    threat: Object.freeze({ kind: "loom", lead: "sky", seed0: 11, seeds: 10 }), chase: Object.freeze({ wiring: "fly:medial", delay: 3 }),
    card: Object.freeze({ days: Object.freeze([0, 1]) }),
    portrait: Object.freeze({ size: 720, inner: 0.08, outer: 0.46, points: 120, swing: 1.25, wave: 9, tStep: 16,
        brushes: Object.freeze({ morning: "ribbon", forage: "fur", threat: "sketchy", chase: "shaded", evening: "ribbon" }),
        colours: Object.freeze({ morning: "#ffd166", forage: "#3fe0b0", threat: "#ef6f8f", chase: "#8fd0ff", evening: "#f4a261" }) }),
    brushOpts: Object.freeze({ radius: 24, maxLinks: 6, alpha: 0.22, width: 1, maxWidth: 3 }),   // flyPortrait.BRUSH_OPTS (the gate holds them equal)
});
export const REGISTRATION = Object.freeze({ note: DAY_WHOLE.note, section: 12, rows: Object.freeze(["DAY", "CARD", "EYE", "PPL1", "REPLAY", "FRONT", "BACK", "AOTU", "DNA", "PAM", "PORTRAIT", "T"]) });

/** Day k's seeds: { orient, forage, threat (the LOOM's seed), chase }. */
export function daySeeds(k) {
    if (!Number.isInteger(k) || k < 0 || k >= DAY_WHOLE.days) throw new Error(`flyDayWhole.daySeeds: a day is 0..${DAY_WHOLE.days - 1} (got ${k})`);
    return { orient: W.DAY_ORIENT.lives[k], forage: F.DAY_FORAGE.lives[k], threat: DAY_WHOLE.threat.seed0 + (k % DAY_WHOLE.threat.seeds), chase: C.DAY_CHASE.lives[k] };
}
/** A day's lesions, checked: { chase: cells ascending, forage: dopamine neurons ascending, gfCut }. */
export function lesionOf(les = {}) {
    const o = les || {}, extra = Object.keys(o).filter((x) => !["chase", "forage", "gfCut"].includes(x));
    if (extra.length) throw new Error(`flyDayWhole.lesionOf: a lesion names chase, forage and gfCut only (got ${extra.join(", ")})`);
    const list = (a) => { const s = Array.from(a || []); if (!s.every((x) => Number.isInteger(x) && x >= 0)) throw new Error("flyDayWhole.lesionOf: a lesion's cells are whole numbers"); const u = [...new Set(s)].sort((x, y) => x - y); if (u.length !== s.length) throw new Error("flyDayWhole.lesionOf: a cell is named twice"); return u; };
    return { chase: list(o.chase), forage: list(o.forage), gfCut: !!o.gfCut };
}
/** One act's place on the day's clock: { act, from, to, ticks, absent }. */
export const spanOf = (act, from, ticks, absent = false) => ({ act, from, to: from + ticks - 1, ticks, absent });
/** The day's clock is whole: the acts in order, contiguous from tick 0. */
export function clockOk(clock) {
    if (!Array.isArray(clock) || clock.length !== DAY_WHOLE.acts.length) return false;
    let at = 0;
    for (let i = 0; i < clock.length; i++) { const s = clock[i]; if (s.act !== DAY_WHOLE.acts[i] || s.from !== at || s.ticks !== s.to - s.from + 1 || s.ticks < 0 || (s.absent && s.ticks !== 0)) return false; at += s.ticks; }
    return true;
}

// ---- the acts, as the day runs them (node's and the page's pure acts) ----------------------------------------------------------------------------------
/** The forage act: stage 3's day with the day's teachers (lesioned if asked). rec: the portrait's record, filled. Returns { day, teach }. */
export function forageAct(seed, kit, off = [], rec = null, onTick = null) {
    const teach = off.length ? L.teachLesioned(kit.circuit, off) : kit.teach, k2 = off.length ? { ...kit, teach } : kit, fly = F.flyOf(DAY_WHOLE.forage.fly, k2), events = rec ? [] : null;
    const day = F.runDay({ seed, fly, order: DAY_WHOLE.forage.order, nk: kit.circuit.nk, onTick: (life, ev) => {
        if (events && ev && ev.landTick !== life.tick) events.push({ tick: life.tick, resp: Array.from(F.responsesOf(fly, life.lastX)) });
        if (onTick) onTick(life, ev, fly);
    } });
    if (rec) rec.forage = { ticks: day.ticks, events };
    return { day, teach };
}
/** The chase act: stage 4a's life on the day's circuit (lesioned if asked). rec: the portrait's record, filled. Returns { ticks, scores, lib, trace } (trace: every tick as flyDayChase.columnsOf's columns,
 *  with keepTrace; else null). */
export function chaseAct(seed, off = [], rec = null, keepTrace = false) {
    const lib = L.chaseLibOf(off), r = C.runChase(seed, lib.S, { delay: DAY_WHOLE.chase.delay, trace: !!rec || keepTrace });
    if (rec) rec.chase = { ticks: C.DAY_CHASE.ticks, seen: r.trace.map((x) => x.seen), off: lib.off.slice() };
    const { trace, ...scores } = r;
    return { ticks: C.DAY_CHASE.ticks, scores, lib, trace: keepTrace ? C.columnsOf(trace) : null };
}

/** Node's day k (12.2), the key path: the orient life on the answer key's ring view (stage 2's FAR record's path), held at HOME_AT while forage and the chase run; node has no threat act.
 *  weights: PLASTIC draw 1's three committed weights; kit: flyDayForage's kit. With `record`, the portrait's record; with `full`, the chase's every tick too (chaseTrace). Returns { k, seeds, lesion,
 *  clock, orient, forage (the whole day, every visit), chase (the scores), record }. */
export function dayInNode(k, { weights, kit, keyView = W.keyView, lesion = {}, record = false, seeds = null, middleAt = HOME_AT, full = false, threat = null, threat2 = null, threatSide = null } = {}) {
    // seeds and middleAt: a try-out's (the gates'): other lives, and the middle acts at another tick of the orient life; the registered day is daySeeds(k) at HOME_AT
    if (!Number.isInteger(middleAt) || middleAt < 1 || middleAt >= LIFE_STEPS) throw new Error(`flyDayWhole.dayInNode: the middle acts come at a tick 1..${LIFE_STEPS - 1} of the orient life (got ${middleAt})`);
    const s = seeds ? { ...seeds } : daySeeds(k), les = lesionOf(lesion), marks = new W.OrientLife().reset(s.orient).marks, key = keyView(W.landmarksOf(marks, DAY_WHOLE.orient.arm));
    // threat: stage 8's (section 16): the day's threat act, already run on the CPU eye (brain/flyDayCpuDay.dayThreat), put in its place on the clock and in the record; absent, node has no threat act
    if (threat !== null && !threatOk(threat, s.threat, !les.gfCut)) throw new Error(`flyDayWhole.dayInNode: day ${k}'s threat is not its LOOM at seed ${s.threat} with the takeoff ${!les.gfCut ? "on" : "cut"} (flyDayCpuDay.dayThreat's record)`);
    // threat2: stage 10's (section 18): the two-eyed threat act (brain/flyDayEscape.dayThreat2's record) on the day's side, threatSide; it takes the one-eyed threat's place, and the two are not given together
    if (threat2 !== null && (threat !== null || !threatOk2(threat2, s.threat, !les.gfCut, threatSide))) throw new Error(`flyDayWhole.dayInNode: day ${k}'s two-eyed threat is not its LOOM at seed ${s.threat} on side ${threatSide} with the takeoff ${!les.gfCut ? "on" : "cut"} (or a one-eyed threat came with it)`);
    const clock = [], rec = record ? { k, seeds: s, lesion: les, morning: { phi: [] }, threat: null, evening: { phi: [] } } : null;
    let forage = null, chase = null, at = 0, evening = 0;
    const orient = W.runLife({ seed: s.orient, fly: W.flyOf(DAY_WHOLE.orient.fly, weights), view: (P) => key(P), told: false, onTick: (life, h) => {
        if (life.t <= middleAt) { if (rec) rec.morning.phi.push(h.phi); } else { evening++; if (rec) rec.evening.phi.push(h.phi); }
        if (life.t === middleAt) {
            clock.push(spanOf("morning", 0, middleAt)); at = middleAt;
            forage = forageAct(s.forage, kit, les.forage, rec); clock.push(spanOf("forage", at, forage.day.ticks)); at += forage.day.ticks;
            if (threat2) { clock.push(spanOf("threat", at, threat2.frames)); at += threat2.frames; if (rec) rec.threat = twoEyedRecordOf(threat2); }
            else if (threat) { clock.push(spanOf("threat", at, threat.frames)); at += threat.frames; if (rec) rec.threat = { frames: threat.frames, active: threat.active.slice(), spikeFrames: threat.spikeFrames.slice() }; }
            else clock.push(spanOf("threat", at, 0, true));
            chase = chaseAct(s.chase, les.chase, rec, full); clock.push(spanOf("chase", at, chase.ticks)); at += chase.ticks;
        }
    } });
    if (!forage) throw new Error(`flyDayWhole.dayInNode: day ${k}'s orient life ended before tick ${middleAt}`);
    clock.push(spanOf("evening", at, evening));
    return { k, seeds: s, lesion: les, clock, orient, forage: forage.day, chase: chase.scores, record: rec, ...(full ? { chaseTrace: chase.trace } : {}), ...(threat2 ? { threat2 } : {}), ...(threat ? { threat } : {}) };
}
/** A threat record dayInNode takes (stage 8): the LOOM at `seed` with the takeoff as asked, its frames whole, one units' string a frame, and the frames the Giant Fiber spiked on, each once and in order (a frame can hold several spikes). */
export function threatOk(t, seed, takeoff) {
    return !!t && t.seed === seed && t.takeoff === takeoff && Number.isInteger(t.frames) && t.frames > 0 && Array.isArray(t.active) && t.active.length === t.frames && t.active.every((x) => typeof x === "string" && /^[01]+$/.test(x))
        && Array.isArray(t.spikeFrames) && t.spikeFrames.every((f, i) => Number.isInteger(f) && f >= 0 && f < t.frames && (i === 0 || f > t.spikeFrames[i - 1]));
}

/** Stage 10's two-eyed threat record (section 18): the LOOM at `seed` on `side` ("R" or "L"), the takeoff as asked, its frames whole; sides R then L, each one units' string a frame (one length a side) and
 *  its fiber's spike frames, each once and in order; the call ({ call: BACKWARD, FORWARD or NONE, from, to, by }) on a takeoff, or null. */
export function threatOk2(t, seed, takeoff, side) {
    const framesOk = (list, n) => Array.isArray(list) && list.every((x, i) => Number.isInteger(x) && x >= 0 && x < n && (i === 0 || x > list[i - 1]));
    const sideOk = (x, label, n) => !!x && x.label === label && Array.isArray(x.active) && x.active.length === n && x.active.every((a) => typeof a === "string" && a.length > 0 && a.length === x.active[0].length && /^[01]+$/.test(a))
        && framesOk(x.spikeFrames, n);
    return !!t && t.eyes === "both" && t.seed === seed && t.takeoff === takeoff && (side === "R" || side === "L") && t.side === side && Number.isInteger(t.frames) && t.frames > 0
        && Array.isArray(t.sides) && t.sides.length === 2 && sideOk(t.sides[0], "R", t.frames) && sideOk(t.sides[1], "L", t.frames)
        && (t.call === null || (takeoff && !!t.call && ["BACKWARD", "FORWARD", "NONE"].includes(t.call.call)));
}
/** What the day's record keeps of a two-eyed threat: its side, frames and call, and each side's units a frame and spike frames. */
export const twoEyedRecordOf = (t) => ({ eyes: "both", side: t.side, frames: t.frames, call: t.call === null ? null : JSON.parse(JSON.stringify(t.call)),
    sides: t.sides.map((x) => ({ label: x.label, active: x.active.slice(), spikeFrames: x.spikeFrames.slice() })) });

// ---- the portrait --------------------------------------------------------------------------------------------------------------------------------------
/** flyPortrait.hashFloats, copied (a 32-bit FNV-1a fold of float32s). */
export function hashFloats(values, h = 0x811c9dc5) {
    const f = new Float32Array(1), b = new Uint8Array(f.buffer);
    for (let i = 0; i < values.length; i++) { f[0] = values[i]; for (let k = 0; k < 4; k++) { h ^= b[k]; h = Math.imul(h, 0x01000193) >>> 0; } }
    return h >>> 0;
}
const hex = (h) => (h >>> 0).toString(16).padStart(8, "0");
const bump = (phi) => { const v = new Float64Array(NE); for (let k = 0; k < NE; k++) v[k] = Math.exp(BUMP * (Math.cos(ANGLE[k] - phi) - 1)); return v; };
/** An act's activity as unit x tick: { n, T, at(t) -> Float64Array(n) }, or n 0 for an act the record does not hold. */
export function activityOf(rec, act) {
    if (act === "morning" || act === "evening") { const phi = rec[act] ? rec[act].phi : []; return { n: phi.length ? NE : 0, T: phi.length, at: (t) => bump(phi[t]) }; }
    if (act === "forage") {
        const f = rec.forage; if (!f || !f.ticks) return { n: 0, T: 0, at: null };
        const n = f.events.length ? f.events[0].resp.length : 0, byTick = new Map(f.events.map((e) => [e.tick, e.resp])), zero = new Float64Array(n);
        return { n, T: f.ticks, at: (t) => (byTick.has(t + 1) ? Float64Array.from(byTick.get(t + 1)) : zero) };   // a visit's tick is the life's tick (1..ticks)
    }
    if (act === "threat") {
        const g = rec.threat; if (!g || !g.frames) return { n: 0, T: 0, at: null };
        if (g.eyes === "both") {   // stage 10: the right's units and its fiber, then the left's units and its fiber
            const parts = g.sides.map((x) => ({ n: x.active[0].length, active: x.active, spiked: new Set(x.spikeFrames) })), m = parts.reduce((a, q) => a + q.n + 1, 0);
            return { n: m, T: g.frames, at: (t) => { const v = new Float64Array(m); let o = 0; for (const q of parts) { const a = q.active[t]; for (let i = 0; i < q.n; i++) v[o + i] = a.charCodeAt(i) === 49 ? 1 : 0; v[o + q.n] = q.spiked.has(t) ? 1 : 0; o += q.n + 1; } return v; } };
        }
        const u = g.active[0].length, sp = new Set(g.spikeFrames);
        return { n: u + 1, T: g.frames, at: (t) => { const v = new Float64Array(u + 1), s = g.active[t]; for (let i = 0; i < u; i++) v[i] = s.charCodeAt(i) === 49 ? 1 : 0; v[u] = sp.has(t) ? 1 : 0; return v; } };
    }
    if (act === "chase") {
        const c = rec.chase; if (!c || !c.ticks) return { n: 0, T: 0, at: null };
        const lib = L.chaseLibOf(c.off), zero = new Float64Array(C.CELLS.n);
        return { n: C.CELLS.n, T: c.ticks, at: (t) => (c.seen[t] === null ? zero : lib.cells(c.seen[t])) };
    }
    throw new Error(`flyDayWhole.activityOf: no act ${act}`);
}
/** The five bands: { act, n, T, m, P, values (unit-major, n x P: each point the largest activity over its m ticks), max }. */
export function bandsOf(rec) {
    const Q = DAY_WHOLE.portrait.points;
    return DAY_WHOLE.acts.map((act) => {
        const A = activityOf(rec, act), m = A.T ? Math.max(1, Math.ceil(A.T / Q)) : 1, P = A.T ? Math.ceil(A.T / m) : 0, values = new Float64Array(A.n * P);
        let max = 0;
        for (let t = 0; t < A.T; t++) { const v = A.at(t), j = Math.floor(t / m); for (let i = 0; i < A.n; i++) { const x = v[i]; if (x > values[i * P + j]) values[i * P + j] = x; if (x > max) max = x; } }
        return { act, n: A.n, T: A.T, m, P, values, max };
    });
}
/** THE RULE (12.2): one { act, unit, brush, colour, silent, points [{ x, y, t }] } a recorded cell. */
export function strokesOf(rec, { size = DAY_WHOLE.portrait.size } = {}) {
    const R = DAY_WHOLE.portrait, c = size / 2, w = (R.outer - R.inner) / DAY_WHOLE.acts.length * size, out = [];
    bandsOf(rec).forEach((b, bi) => {
        const r0 = R.inner * size + bi * w, r1 = r0 + w, place = 2 * Math.PI / Math.max(1, b.n);
        for (let i = 0; i < b.n; i++) {
            const home = -Math.PI / 2 + i * place, points = []; let silent = true;
            for (let j = 0; j < b.P; j++) {
                const a = b.values[i * b.P + j], r = r0 + (r1 - r0) * (b.P > 1 ? j / (b.P - 1) : 0), ang = home + (b.max > 0 ? R.swing * place * Math.sqrt(a / b.max) * Math.sin(2 * Math.PI * j / R.wave) : 0);
                if (a > 0) silent = false;
                points.push({ x: c + r * Math.cos(ang), y: c + r * Math.sin(ang), t: j * R.tStep });
            }
            out.push({ act: b.act, unit: i, brush: R.brushes[b.act], colour: R.colours[b.act], silent, points });
        }
    });
    return out;
}
/** The portrait: strokesOf through the brushes: { size, strokes [{ act, unit, brush, colour, silent, segments }], segments (the count), hash }. */
export function portraitOf(rec, { size = DAY_WHOLE.portrait.size } = {}) {
    let h = 0x811c9dc5, count = 0;
    const strokes = strokesOf(rec, { size }).map((s) => {
        const segments = strokeSegments(s.points, s.brush, DAY_WHOLE.brushOpts); count += segments.length;
        for (const g of segments) h = hashFloats([g.x1, g.y1, g.x2, g.y2, g.alpha, g.width], h);
        const { points, ...rest } = s; return { ...rest, segments };
    });
    return { size, strokes, segments: count, hash: hex(h) };
}
/** Two portraits side by side (12.3's PORTRAIT): { sameCount, largest (the largest float difference over the segments' six numbers), bits (segments not bit-equal), hashEqual }. */
export function portraitDiff(a, b) {
    const sameCount = a.segments === b.segments && a.strokes.length === b.strokes.length && a.strokes.every((s, i) => s.segments.length === b.strokes[i].segments.length);
    let largest = 0, bits = 0;
    if (sameCount) a.strokes.forEach((s, i) => s.segments.forEach((g, j) => { const q = b.strokes[i].segments[j]; let off = false; for (const f of ["x1", "y1", "x2", "y2", "alpha", "width"]) { const d = Math.abs(g[f] - q[f]); if (Number.isNaN(d)) largest = Infinity; else if (d > largest) largest = d; if (!Object.is(g[f], q[f])) off = true; } if (off) bits++; }));
    return { sameCount, largest: sameCount ? largest : null, bits: sameCount ? bits : null, hashEqual: a.hash === b.hash };
}
/** The rule and what the picture is not, in lines a page shows beside it. */
export function ruleLines() {
    return [
        "Five rings, the day from the centre outward: the morning, forage, the threat, the chase, the evening. Each line is one recorded cell of that act, its time running outward.",
        "A cell's activity is the swing of its line: the morning's and evening's 46 compass neurons, forage's 91 output neurons at each decision, the threat's 57 LPLC2 units and the Giant Fiber, the chase's 281 cells.",
        "A silenced cell, or one that never fires, is a straight spoke. The brush and the colour are the act's.",
        "Not the fly expressing itself: the rule from activity to ink was chosen by a person, and the same record gives the same picture.",
    ];
}

// ---- the honesty strip ---------------------------------------------------------------------------------------------------------------------------------
/** A line an act: what drives it and this note's registered verdicts for it, quoted (the gate holds each quote to its section of the note). */
export const STRIP = Object.freeze([
    Object.freeze({ act: "morning and evening", drives: "connectome-wired, learned in our rounds",
        text: "The compass: the ring neurons onto the 46 compass neurons as the connectome wires them. The ring-to-compass connections learn the scene (the compass round), and a home vector sums the believed heading (the homing round). In the engine scene the ring is read from the GPU card's cube.",
        verdicts: Object.freeze([Object.freeze({ section: "9.8", quote: "VERDICT for FAR, the demo's world: OPEN." })]) }),
    Object.freeze({ act: "forage", drives: "connectome-wired, learned in our rounds",
        text: "The mushroom body: 4,064 Kenyon cells onto 91 output neurons, taught by the PPL1 and PAM dopamine neurons in the connectome's proportions. The read-out weights are the recovery round's draw 9. Smell is a radius around each flower, a stand-in.",
        verdicts: Object.freeze([Object.freeze({ section: "10.8", quote: "VERDICT: SUPPORTED." })]) }),
    Object.freeze({ act: "threat", drives: "a published model on the connectome's positions",
        text: "The looming chain: the eye frame from the engine's scene on the GPU, EMD to LPLC2 at the lattice's 57 positions to the Giant Fiber (Zhao et al. 2023). The takeoff is the Giant Fiber's reflex, not a learned policy: training the escape did not help (FLY_ESCAPE_WIP section 11).",
        verdicts: Object.freeze([Object.freeze({ section: "6.3", quote: "Verdict: NOT SUPPORTED" }), Object.freeze({ section: "7.2", quote: "Verdict: both arms OPEN" })]) }),
    Object.freeze({ act: "chase", drives: "connectome-wired",
        text: "The tracking circuit: the 275 LC10a of both eyes onto AOTU019 and AOTU025, onto the DNa02, with the connectome's signed counts (flyTracking's circuit, read-out and gain). The passer is a path, not a fly.",
        verdicts: Object.freeze([Object.freeze({ section: "11.9", quote: "SUPPORTED, by 11.7's rule" }), Object.freeze({ section: "11.9", quote: "NOT SUPPORTED, by the rule first registered in 11.3" })]) }),
    Object.freeze({ act: "the arbiter", drives: "a stand-in",
        text: "The order of the acts is a script, not a fly circuit: the morning, forage, the threat, the chase, the evening. Nothing decides between them.",
        verdicts: Object.freeze([]) }),
    Object.freeze({ act: "the day", drives: "the acts as they are, on one clock",
        text: "Each act is its own world with its own seed; nothing carries between acts but the clock and the record. The walk, the passer's path, the odour radius and the takeoff are plain rules. Node has no threat act (no GPU): its day goes from forage to the chase.",
        verdicts: Object.freeze([Object.freeze({ section: "12.8", quote: "VERDICT: SUPPORTED." })]) }),   // stage 5's text edit (section 13.7), as 12.8 said
    Object.freeze({ act: "the night's portrait", drives: "a rule chosen by a person",
        text: "Each line is one recorded cell of one act, time running outward; its activity is the swing of its line. Not the fly expressing itself.",
        verdicts: Object.freeze([]) }),
]);
/** The strip as the lines a page shows. */
export const stripLines = () => STRIP.map((s) => `${s.act} (${s.drives}): ${s.text}${s.verdicts.length ? " Registered: " + s.verdicts.map((v) => `${v.quote.replace(/\.$/, "")} (section ${v.section})`).join("; ") + "." : ""}`);
/** The note's text of one section: from its heading ("### 9.8 ..." or "## 12. ...") to the next heading of either level. */
export function sectionText(note, section) {
    const lines = note.split("\n"), head = (l) => /^#{2,3} /.test(l), re = new RegExp(`^#{2,3} ${section.replace(".", "\\.")}[. ]`);
    const i = lines.findIndex((l) => re.test(l)); if (i < 0) return null;
    let j = i + 1; while (j < lines.length && !head(lines[j])) j++;
    return lines.slice(i, j).join("\n");
}
/** Every quote of the strip against the note: [{ act, section, quote, found }]. */
export const stripChecks = (note) => STRIP.flatMap((s) => s.verdicts.map((v) => { const t = sectionText(note, v.section); return { act: s.act, section: v.section, quote: v.quote, found: !!t && t.includes(v.quote) }; }));
