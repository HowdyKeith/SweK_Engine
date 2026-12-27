// WebGLEngine/brain/flyHard.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyHard-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 22 (committed at 7ceab6955, before this file existed).
//
// WHERE THE CALM FLY MAY STILL FAIL, and two rules that might help. The flights: a pale attacker in a strong wind, one through the leaves or from under the fly's own branch, one as the fly has just settled or just whipped round, long sits with nobody coming, and the earlier kinds again.
// LASTS gives each looming cell a short memory of how near its bar it has been: leaves flick, an attacker keeps growing. That the real cells do this is not known; the device and its numbers are this repo's, chosen on practice flights. tools/ship/flyRoamRun.mjs --round 22 runs the flights. Pure: no node import, no DOM.
"use strict";
import * as V from "./flyEngineView.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as M from "./flyEmdLplc2Gf.mjs";
import * as W from "./flyWide.mjs";
import * as R from "../world/rainGarden.mjs";
import * as S from "../world/swayTree.mjs";
import { flightRows } from "./flyRain.mjs";
import { createArmModel } from "./flyCalm.mjs";
import { createLateLevel, eyesJobs, eyesValues, EYES_RUNS } from "./flyBothEyes.mjs";
import { HUSH_RULES, HUSH_RUNS, createBright, countHushed, hushJobs, hushValues, countsFrom } from "./flyHush.mjs";
import { ROAM } from "./flyRoam.mjs";
import { ROAM_RUNS, gardenOf, filmOf, stretchScene, stretchOf, startLife, firstOf, howOf } from "./flyRoamRuns.mjs";
import { markOf } from "./flyMirror.mjs";
import { spikeFrames } from "./flySway.mjs";

const DEG = Math.PI / 180, STEP = B.STIM.step, WAS = "as it was", from = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i));

// ---- the rules -------------------------------------------------------------------------------------------------------------------------------------------------------

/** The rules of section 22.1: HUSH, the page's, and LASTS, HUSH with a memory in each cell: `hold` (s) is how fast it forgets, `share` what it must pass for the cell to count, `least` how low the bar can be that it is measured against, in the arms' own units: a flicker in a quiet view is not worth remembering. */
export const HARD_RULES = Object.freeze({ HUSH: HUSH_RULES.HUSH, LASTS: Object.freeze({ ...HUSH_RULES.HUSH, hold: 0.05, share: 0.25, least: 2000 }) });

/**
 * The memories of `n` cells under a rule: step(weakest, bright, at, active) puts in how near its bar each cell is now -- the level `at` or `least`, whichever is higher; 1 at the most, 0 where it does not pass `hush` times its own brightening, a bar too, so what passes it is measured against the others -- marks in `active` the cells whose memory passes `share`, and returns how many it added.
 * held: the memories. A rule without `hold` adds none.
 */
export function createMemory(n, { hush = 0, hold = 0, share = 1, least = 0 } = {}) {
    const held = new Float64Array(n), part = hold && STEP / hold; return { held, step(weakest, bright, at, active) {
        if (!hold) return 0; let more = 0; for (let k = 0; k < n; k++) { const x = weakest[k], own = hush * bright[k]; held[k] += part * ((x > own ? Math.min(1, x / Math.max(at, least)) : 0) - held[k]); if (held[k] > share && !active[k]) { active[k] = 1; more++; } } return more;
    } };
}
/** The looming model under LASTS, in flyHush's createHushModel's shape: step(frame) -> { nAct, active, level }. `level`: a createLateLevel to go on with; it is HUSH's own. */
export function createLastsModel({ w = B.FRAME.w, h = B.FRAME.h, units, rule = HARD_RULES.LASTS, level = createLateLevel(rule) }) {
    const m = createArmModel({ w, h, units }), b = createBright({ w, h, units: m.units }), active = new Uint8Array(m.units.length), memory = createMemory(active.length, rule);
    return { units: m.units, step(frame) { const { weakest } = m.step(frame), bright = b.step(frame), at = level.at(), { n, top } = countHushed(weakest, bright, at, rule, active), more = memory.step(weakest, bright, at, active); level.saw(top); return { nAct: n + more, active, level: at }; } };
}
/** Cell values read on one screen by each rule: { rule: [the frames of its Giant Fiber's spikes] }. turns: the fly's own turn in each frame, radians: in those over flyRoam's ROAM.turn the cells and their memories start afresh, as the page has it. pause: nothing counts in so many frames from the first (SETTLE), while the level and the memories go on. */
export function readHard({ w = B.FRAME.w, h = B.FRAME.h, map, units }, values, { turns = null, pauses = [0], rules = HARD_RULES } = {}) {
    const names = Object.keys(rules), scale = (B.FRAME.w * B.FRAME.h) / units.length, level = createLateLevel(HUSH_RULES.HUSH), active = new Uint8Array(units.length), nAct = names.map(() => []); let m, b, memories; const fresh = () => { m = createArmModel({ w, h, units }); b = createBright({ w, h, units }); memories = names.map((n) => createMemory(units.length, rules[n])); }; fresh();
    values.forEach((v, k) => { if (turns && Math.abs(turns[k]) > ROAM.turn) fresh(); const f = B.eyeFrame(map, v), { weakest } = m.step(f), bright = b.step(f), at = level.at(); let top = 0; names.forEach((name, i) => { const c = countHushed(weakest, bright, at, rules[name], active); top = c.top; nAct[i].push(c.n + memories[i].step(weakest, bright, at, active)); }); level.saw(top); });
    return pauses.map((pause) => Object.fromEntries(names.map((name, i) => [name, spikeFrames(M.gfSimulate(nAct[i].map((x, k) => (k < pause ? 0 : x * scale))).spikes)])));
}

// ---- the flights ------------------------------------------------------------------------------------------------------------------------------------------------------

/** Section 22.3's choices. */
export const HARD_RUNS = Object.freeze({
    start: 20, cover: 0.7, rays: 64, settle: 50, pause: 25,   // s into the garden's weather; the page's clouds; looks a lens; frames that do not count where there is a tree; the frames of SETTLE's pause
    wind: 10, sit: 1000, sits: Object.freeze([[10, from(1201, 6)], [5, from(1207, 2)], [15, from(1209, 2)]]), shade: from(1211, 10),   // m/s; frames of a long sit; its gardens for each wind; those of the still fly in the birch's moving shade
    pairs: from(1221, 14), ways: Object.freeze([0, 30, -30, 60, -60, 0, 90, -90, 120, -120, 0, 150, -150, 60]), els: Object.freeze([0, 30]), pale: Object.freeze([0.35, 0.2, 0.1]),   // where an attacker comes from, degrees to the right of straight ahead and up; how much of its contrast a pale one keeps
    soon: from(1235, 8), arrives: Object.freeze([35, 50]), sides: Object.freeze([60, -60, 30, -30]), hidden: from(1243, 8), under: from(1251, 10), below: Object.freeze([[0, -30], [60, -45], [0, -45], [-60, -45], [30, -60], [90, -45], [-30, -60], [-90, -45], [120, -30], [-120, -30]]),   // the frame an attacker arrives in, counted from where sight begins; ways up from below
    turn: from(1261, 12), after: Object.freeze([-6, 0, 6, 12]), quick: Object.freeze([60 * DEG, 8, 700]), draw: 96, up: 15,   // frames from the end of a quick turn to the arrival; such a turn: how far, how many frames at least, from which tick of the life on; the first frame of the flight that is drawn; degrees up
    search: Object.freeze({ azs: 150, els: 70, by: 10, looks: 48, every: 3, first: 60, wide: Object.freeze([8, 40]) }),   // HIDDEN: directions to so far round and up, so many degrees apart; looks at the predator's disc; every so many frames from that one on; the widths over which the mean is taken
    before: 1273, again: Object.freeze([-120, 0, 90]), stretch: 300,   // the first garden of the earlier kinds; the ways round they are flown from; counted frames of a walking fly's calm stretch
});
/** The predator's places when it arrives (80 degrees wide) in frame `end` and is there from the first: flightRows' own, only its last end + 1. */
export const arriving = (end, az, el) => flightRows("loom").slice(-(end + 1)).map((r) => ({ ...r, az, el }));
/** The fly on the birch's branch in the page's garden, `rows` its predator's places (null: nobody), seen from where the eye is: { rest (its pose in still air), at, rows, rain, water, G } as brain/flyWide.mjs's sceneValues takes a scene. */
export function seatScene(home, { seed, wind }, rows, q = HARD_RUNS) {
    const G = gardenOf(home, seed, { cover: q.cover, wind }), i = S.perchOf(G.tree), rest = V.makePose(S.perchFrame(S.windOn(G.tree, { speed: 0, toward: G.toward }), 0, i)), time = (k) => q.start + k * STEP, poseAt = (k) => (k === "rest" ? rest : V.makePose(S.perchFrame(G.blow, time(k), i)));
    return { ...filmOf(G, { rows, poseAt, time, facing: "rest", wind }), rest, G };
}
/** How much of a predator the birch's parts leave open to an eye, 0 to 1: looks spread evenly over its disc. */
export function openShare(parts, eye, ball, looks = HARD_RUNS.search.looks) {
    const c = [0, 1, 2].map((i) => ball.c[i] - eye[i]), D = Math.hypot(...c), u = c.map((x) => x / D), wide = Math.asin(Math.min(1, ball.r / D)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], a0 = cross(u, Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]), la = Math.hypot(...a0), a = a0.map((x) => x / la), b = cross(a, u), near = [];
    for (let o = 0; o < parts.length; o += S.PART) { const x = parts[o] - eye[0], y = parts[o + 1] - eye[1], z = parts[o + 2] - eye[2], d = Math.hypot(x, y, z), size = Math.hypot(parts[o + 3] + S.TREE.lap * parts[o + 7], parts[o + 7] + Math.abs(parts[o + 11])); if (d - size > D) continue; const w = d > size ? Math.asin(size / d) + wide : Math.PI; if ((x * u[0] + y * u[1] + z * u[2]) / d >= Math.cos(Math.min(Math.PI, w))) near.push(o); }
    let open = 0, all = 0; const h = { s: 0, ny: 0 }; for (let i = 0; i < looks; i++) {
        const k = Math.tan(Math.sqrt((i + 0.5) / looks) * wide * 0.999), th = i * Math.PI * (3 - Math.sqrt(5)), d = [0, 1, 2].map((j) => u[j] + k * (Math.cos(th) * a[j] + Math.sin(th) * b[j])), l = Math.hypot(...d), e = d.map((x) => x / l), s = R.hitBall(ball, eye, e); if (!(s > 0)) continue; all++; if (e[1] < 0 && s >= -eye[1] / e[1]) continue;
        let left = 1; for (const o of near) { const c2 = S.coverPart(parts, o, eye, e, 0.004, h); if (c2 > 0 && h.s < s) left *= 1 - c2; if (left < 1e-3) break; } open += left;
    } return all ? open / all : 0;
}
/** From where the leaves hide a predator longest from the fly on the branch: { az, el, out (degrees wide when half of it is open for good; 0: always), open (the mean share open while it is q.search.wide degrees wide) }. */
export function hiddenWay(home, job, q = HARD_RUNS) {
    const s = q.search, rows = flightRows("loom"), A = seatScene(home, job, rows.map(() => null), q), ways = [], ks = []; for (let el = 0; el <= s.els; el += s.by) for (let az = -s.azs; az <= s.azs; az += s.by) ways.push({ az, el, open: [] }); for (let k = q.settle + s.first; k < rows.length; k += s.every) ks.push(k);
    for (const k of ks) { const t = q.start + k * STEP, parts = S.poseTree(A.G.blow, t), eye = S.perchFrame(A.G.blow, t, S.perchOf(A.G.tree)).eye; for (const w of ways) w.open.push(openShare(parts, eye, V.bodyAt({ ...A.rest, eye }, w.az, w.el, rows[k].dist, B.STIM.r), s.looks)); }
    const said = ways.map((w) => { let i = w.open.length - 1; while (i >= 0 && w.open[i] >= 0.5) i--; const m = w.open.filter((_, j) => rows[ks[j]].theta >= s.wide[0] && rows[ks[j]].theta <= s.wide[1]); return { az: w.az, el: w.el, out: i < 0 ? 0 : rows[ks[i]].theta, open: m.reduce((x, y) => x + y, 0) / m.length }; }); return said.sort((a, b) => b.out - a.out || a.open - b.open)[0];
}
/** The first quick turn from tick `begin` of a life on: { k (its first tick), n (its ticks), a (how far, radians, left above 0) }, one of at least `far` in at least `least` ticks, in each of which the fly turns by more than flyRoam's ROAM.turn. turn(k): the life's tick k, how far it turned the fly. */
export function quickTurn(turn, [far, least, begin], within = ROAM_RUNS.within) { let run = null; for (let k = 0; k < within; k++) { const t = turn(k); if (Math.abs(t) > ROAM.turn) { run ||= { k, n: 0, a: 0 }; run.n++; run.a += t; } else { if (run && run.k >= begin && Math.abs(run.a) >= far && run.n >= least) return run; run = null; } } return null; }
/**
 * The scene of an attacker that arrives `after` frames after the end of a walking fly's quick turn: stretchScene's, with { quick (the turn), az }. It comes from half the turn's angle to the right of where the fly is turned afterwards (to the left after a turn to the right), so before the turn it was as far on the other side.
 * life, stretch: startLife and stretchScene, or for a gate what stands in for them.
 */
export function turnScene(kit, { seed, after }, q = HARD_RUNS, { life = startLife, stretch = stretchScene } = {}) {
    const { roamer: { S: s }, tick } = life(kit, { seed, cover: q.cover, wind: ROAM_RUNS.wind, arm: "KEEPS", steady: true }), turned = [], quick = quickTurn((k) => { tick(k); turned.push(s.turned); return s.turned; }, q.quick); if (!quick) throw new Error(`turnScene: the fly of garden ${seed} makes no such turn`);
    // the flight's last frame is `after` from the turn's last; where that is before it, the fly is not yet turned as it will be, and what is left of the turn is added
    const last = flightRows("loom").length - 1, end = quick.k + quick.n, az = 5 * Math.round(quick.a / 2 / DEG / 5), left = turned.slice(end + Math.min(0, after), end).reduce((x, y) => x + y, 0) / DEG, at = end + after - last; if (at < 0) throw new Error(`turnScene: the turn of garden ${seed} comes too early`);
    return { ...stretch(kit, { seed, at, rate: 0, az: az - left, el: q.up }, { ...ROAM_RUNS, steady: true, facing: Math.min(last, last - after) }), quick, az };
}
/** Every registered flight. The last are the earlier kinds, `was` their jobs as brain/flyHush.mjs, brain/flyBothEyes.mjs and brain/flyRoamRuns.mjs take them, a garden for each. */
export function hardJobs(q = HARD_RUNS) {
    const el = (i) => q.els[i % 2], one = [q.before], now = { seeds: one, many: one, few: one, two: one, ways: q.again }, walk = [{ set: "CALM", at: 620, rate: 0 }, { set: "CALM", at: 200, rate: ROAM_RUNS.rain }, { set: "COME", at: 620, rate: 0, az: -90, el: 0 }, { set: "COME", at: 790, rate: ROAM_RUNS.rain, az: 30, el: 30 }];
    return [...q.sits.flatMap(([wind, seeds]) => seeds.map((seed) => ({ set: "SIT", seed, wind }))), ...q.shade.map((seed) => ({ set: "SHADE", seed, was: { set: "STILL", scene: "tree", on: "ground", net: true, kind: "alone", U: q.wind, seed } })), ...q.pairs.map((seed, i) => ({ set: "PAIR", seed, wind: q.wind, az: q.ways[i], el: el(i) })),
        ...q.soon.map((seed, i) => ({ set: "SOON", seed, wind: q.wind, az: q.sides[i >> 1], el: 0, end: q.arrives[i % 2] })), ...q.hidden.map((seed) => ({ set: "HIDDEN", seed, wind: q.wind })), ...q.under.map((seed, i) => ({ set: "UNDER", seed, wind: q.wind, az: q.below[i][0], el: q.below[i][1] })), ...q.turn.map((seed, i) => ({ set: "TURN", seed, after: q.after[i % q.after.length] })),
        ...[...hushJobs({ ...HUSH_RUNS, ...now }), ...eyesJobs({ ...EYES_RUNS, ...now }).filter((j) => ["PASS", "QUIET"].includes(j.set)), ...walk].map((j, i) => ({ set: "BEFORE", seed: q.before + i, was: { ...j, seed: q.before + i } }))];
}
/** A flight's scene and what is to be drawn of it, its predator there from frame q.settle on: { A (as brain/flyWide.mjs's sceneValues takes it), only (the frames drawn, null: all), from (the frame its spikes count from), turns (the fly's own, or null), found (what was looked for in its garden) }. Not for SHADE and BEFORE, which are drawn by those who made them. turn: turnScene, or for a gate what stands in for it. */
export function hardScene(kit, job, q = HARD_RUNS, { turn = turnScene } = {}) {
    const { home } = kit, loom = (az, el) => flightRows("loom").map((r, k) => (k < q.settle ? null : { ...r, az, el })), on = (rows, more) => ({ A: seatScene(home, job, rows, q), only: null, from: q.settle, turns: null, found: {}, ...more });
    if (job.set === "SIT") return on(Array(q.sit).fill(null)); if (job.set === "PAIR" || job.set === "UNDER") return on(loom(job.az, job.el)); if (job.set === "SOON") return on(arriving(job.end, job.az, job.el), { from: 0 }); if (job.set === "HIDDEN") { const found = hiddenWay(home, job, q); return on(loom(found.az, found.el), { found }); }
    if (job.set !== "TURN") throw new Error(`hardScene: ${job.set}`); const A = turn(kit, job, q), only = [...A.rows.keys()].slice(q.draw); return { A, only, from: q.settle, turns: only.map((k) => A.turns[k]), found: { az: A.az, quick: [A.quick.k, A.quick.n, A.quick.a] } };
}
/** An earlier still flight, drawn by the section that made it: the lightning at dusk is section 15's, which hands it on to section 3's; everything else section 16 draws. */
export const earlier = (kit, job) => (job.scene === "dusk" ? eyesValues : hushValues)(kit, job);
/**
 * A flight drawn: { rows (its predator's places), from, turns, found, views: { name: the lenses' values frame by frame } }. A PAIR's garden is drawn with nobody and with a dark attacker, and a pale one keeps so much of what that changes in each lens.
 * see(A, only), was(kit, job), walk(kit, job, q): what both eyes see of a scene, of an earlier still flight and of an earlier walk, or for a gate what stands in for them.
 */
export function hardFlight(kit, job, q = HARD_RUNS, { see = (A, only) => W.sceneValues({ E: kit.E }, A, { only }), was = earlier, walk = stretchOf } = {}) {
    const old = job.was; if (old && old.at !== undefined) { const f = walk(kit, old, { ...ROAM_RUNS, steady: true, stretch: q.stretch }); return { rows: f.rows, from: ROAM_RUNS.settle, turns: f.turns, found: {}, views: { [WAS]: f.values } }; }
    if (old) { const f = was({ E: kit.E, P: kit.home, still: new Map() }, old); return { rows: f.rows, from: countsFrom(old), turns: null, found: {}, views: { [WAS]: f.values } }; }
    const { A, only, ...f } = hardScene(kit, job, q), rows = only ? only.map((k) => A.rows[k]) : A.rows; if (job.set !== "PAIR") return { ...f, rows, views: { [job.set === "SIT" ? "nobody" : "dark"]: see(A, only) } };
    const nobody = see({ ...A, at: (k) => ({ ...A.at(k), ball: null, shade: null }) }, null), there = [...rows.keys()].filter((k) => rows[k]), drawn = see(A, there), dark = nobody.slice(); there.forEach((k, i) => { dark[k] = drawn[i]; });
    return { ...f, rows, views: { nobody, dark, ...Object.fromEntries(q.pale.map((p) => ["pale " + p, nobody.map((v, k) => (rows[k] ? v.map((x, c) => x + p * (dark[k][c] - x)) : v))])) } };
}
/** A flight's line in the record: { ...job, ...what was found, n, from, mark (flyMirror's markOf of the middle frame of each view), seen: { view: { "0" or the pause: { RIGHT, LEFT: { rule: [[frame of a spike, the predator's width then]] } } } } }. */
export function hardLine(screens, job, f, q = HARD_RUNS) {
    const n = f.rows.length, width = (k) => { const r = f.rows[Math.min(k, n - 1)]; return r ? Math.round(10 * r.theta) / 10 : null; }, pauses = [0, q.pause], seen = {}, mark = {};
    for (const [name, values] of Object.entries(f.views)) { mark[name] = markOf(values[n >> 1]); seen[name] = Object.fromEntries(pauses.map((p) => [p, {}])); for (const [side, screen] of Object.entries(screens)) readHard(screen, values, { turns: f.turns, pauses }).forEach((r, i) => { seen[name][pauses[i]][side] = Object.fromEntries(Object.entries(r).map(([rule, at]) => [rule, at.map((k) => [k, width(k)])])); }); }
    return { ...job, ...f.found, n, from: f.from, mark, seen };
}
/** One flight, drawn and read. */
export const runHard = (kit, job, q = HARD_RUNS) => hardLine(kit.screens, job, hardFlight(kit, job, q), q);

// ---- what the note forecasts -----------------------------------------------------------------------------------------------------------------------------------------

/** One reading of a flight, as flyRoamRuns's firstOf and howOf take a stretch: how it was drawn, after how many frames' pause, from which frame its spikes count (null: the flight's own). */
const seenBy = (row, view, pause, from = null) => ({ from: from ?? row.from, eyes: row.seen[view][pause] });
/** How often a rule startled the fly in a flight, by the page's own count: spikes of either eye no more than 20 frames apart are one startle. */
export function startles(row, rule, view, pause = 0) { const all = Object.values(row.seen[view][pause]).flatMap((e) => e[rule].map((x) => x[0])).filter((k) => k >= row.from).sort((a, b) => a - b); return all.filter((k, i) => i === 0 || k - all[i - 1] > 20).length; }
/** Whether it startled in the first half second after sight began. */
export const startsFalsely = (row, rule, pause, view = "nobody") => { const f = firstOf(seenBy(row, view, pause, 0), rule); return !!f && f.at < HARD_RUNS.settle; };
/** How a flight with an attacker ended by a rule: "in time", "early", "late" or "missed". */
export const endedBy = (row, rule, view = "dark", pause = 0) => howOf(seenBy(row, view, pause), rule);
/** Section 22.4's lines. */
export const HARD_BOUNDS = Object.freeze({ sits: 1, shade: 1, dark: 13, faintHush: 5, faint: 8, more: 4, paler: 12, palest: 4, starts: 7, paused: 1, soon: 7, hidden: 7, limb: 1, side: 4, sideHush: 3, turned: 5, turning: 1, added: 1, fewer: 1 });
const COMES = Object.freeze(["SHADE", "SHADE LEFT", "SHADE GUSTY", "DIVE", "PERCH LOOM", "FAST", "BELOW", "PALE", "AROUND", "AGAIN", "SUN OUT", "LIGHT", "COME"]);
/** Section 22.4: { id: { held (null when a set is not whole), said } }. */
export function scoreHard(rows, q = HARD_RUNS, b = HARD_BOUNDS) {
    const all = hardJobs(q), out = {}, put = (id, test, f) => { const a = rows.filter(test), r = a.length && a.length === all.filter(test).length ? f(a) : null; out[id] = r ? { held: r[0], said: r[1] } : { held: null, said: "NOT READ" }; }, is = (set, more = () => true) => (r) => r.set === set && more(r), P = q.pause, sum = (a, f) => a.reduce((s, r) => s + f(r), 0), n = (a, f) => a.filter(f).length;
    const both = (f) => ["HUSH", "LASTS"].map(f), timely = (view, pause) => (a) => both((rule) => n(a, (r) => endedBy(r, rule, view, pause) === "in time")), said = (what, [h, l], a) => `${what}: HUSH ${h}, LASTS ${l} of ${a.length}`, sits = (wind) => is("SIT", (r) => r.wind === wind), times = (a) => both((rule) => sum(a, (r) => startles(r, rule, "nobody", P)));
    const pairs = (id, view, what, f) => put(id, is("PAIR"), (a) => { const x = timely(view, P)(a); return [f(...x), said(what, x, a)]; });
    for (const [id, k] of [["S1", 0], ["S2", 1]]) put(id, sits(q.wind), (a) => { const x = times(a); return [x[k] <= b.sits, `startles at nothing in ${a.length} sits of ten seconds at ${q.wind} m/s: HUSH ${x[0]}, LASTS ${x[1]}`]; });
    put("S3", is("SHADE"), (a) => { const x = both((rule) => n(a, (r) => startles(r, rule, WAS) > 0)); return [x[1] <= b.shade, said("nothing comes, in the birch's moving shade, false", x, a)]; });
    pairs("D1", "dark", "a dark one, in time", (h) => h >= b.dark); pairs("D2", "dark", "a dark one, in time", (h, l) => l >= b.dark);
    pairs("P1", "pale 0.2", "one of a fifth of the contrast, in time", (h) => h <= b.faintHush); pairs("P2", "pale 0.2", "one of a fifth of the contrast, in time", (h, l) => l >= b.faint); pairs("P3", "pale 0.35", "one of 0.35 of it, in time", (h, l) => l >= b.paler); pairs("P4", "pale 0.1", "one of a tenth of it, in time", (h, l) => l <= b.palest);
    const starts = (pause) => (a) => both((rule) => n(a, (r) => startsFalsely(r, rule, pause))); put("F1", is("PAIR"), (a) => { const x = starts(0)(a); return [x[0] >= b.starts, said("nobody there, a startle in the first half second", x, a)]; }); for (const [id, k] of [["F2", 0], ["F3", 1]]) put(id, is("PAIR"), (a) => { const x = starts(P)(a); return [x[k] <= b.paused, said("the same with the pause", x, a)]; });
    put("N1", is("SOON"), (a) => { const x = timely("dark", P)(a), y = timely("dark", 0)(a); return [Math.min(...x) >= b.soon, `${said("it comes as the fly has just settled, in time with the pause", x, a)}, without it ${y.join(" and ")}`]; }); put("H1", is("HIDDEN"), (a) => { const x = timely("dark", P)(a); return [Math.min(...x) >= b.hidden, said("it comes where the leaves hide it longest, in time", x, a)]; });
    const limb = (r) => Math.abs(r.az) <= 30; put("U1", is("UNDER", limb), (a) => { const x = timely("dark", P)(a); return [Math.max(...x) <= b.limb, said("it comes from under the fly's own branch, in time", x, a)]; }); for (const [id, f] of [["U2", ([, l]) => l >= b.side], ["U3", ([h]) => h <= b.sideHush]]) put(id, is("UNDER", (r) => !limb(r)), (a) => { const x = timely("dark", P)(a); return [f(x), said("from below at the side, in time", x, a)]; });
    put("T1", is("TURN", (r) => r.after > 0), (a) => { const x = timely("dark", 0)(a); return [Math.min(...x) >= b.turned, said("it arrives 0.06 or 0.12 s after a quick turn, in time", x, a)]; }); put("T2", is("TURN", (r) => r.after === 0), (a) => { const x = timely("dark", 0)(a); return [Math.max(...x) <= b.turning, said("as the turn ends, in time", x, a)]; });
    const comes = (r) => r.set === "BEFORE" && COMES.includes(r.was.set), quiet = (r) => r.set === "BEFORE" && !COMES.includes(r.was.set); put("B1", quiet, (a) => { const x = both((rule) => n(a, (r) => startles(r, rule, WAS) > 0)); return [x[1] - x[0] <= b.added, said("the earlier kinds, nothing comes or it leaves, false", x, a)]; }); put("B2", comes, (a) => { const x = timely(WAS, 0)(a); return [x[0] - x[1] <= b.fewer, said("the earlier kinds, one comes, in time", x, a)]; });
    return out;
}
/** Section 22.4's rule for the page: { lasts, settle }, whether its fly goes by LASTS and whether it settles; null while a set it needs is not whole. */
export function pageTakes(rows, q = HARD_RUNS, b = HARD_BOUNDS) {
    const s = scoreHard(rows, q, b), whole = (...ids) => ids.every((id) => s[id].held !== null), holds = (...ids) => ids.every((id) => s[id].held), of = rows.filter((r) => r.set === "PAIR"), seen = (rule) => of.filter((r) => endedBy(r, rule, "pale 0.2", q.pause) === "in time").length;
    const lasts = whole("S2", "S3", "D2", "P2", "B1", "B2") ? holds("S2", "S3", "D2", "B1", "B2") && seen("LASTS") - seen("HUSH") >= b.more : null, start = lasts ? "F3" : "F2"; return { lasts, settle: lasts === null || !whole(start, "N1") ? null : holds(start, "N1") };
}
