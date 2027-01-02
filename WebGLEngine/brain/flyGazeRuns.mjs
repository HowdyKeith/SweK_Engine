// WebGLEngine/brain/flyGazeRuns.mjs -- 2027-01-01 -- DOES A STEADY HEAD HELP THE FLY ON ITS BRANCH? The runs and forecasts of brain/FLY_RAIN_WORLD_WIP.md section 30, about brain/flyGaze.mjs. Flown by tools/ship/flyRoamRun.mjs --round 30; gate tools/ship/flyGaze-selfcheck.mjs. Pure: no node import, no DOM.
"use strict";
import * as V from "./flyEngineView.mjs";
import * as W from "./flyWide.mjs";
import * as S from "../world/swayTree.mjs";
import { gardenOf, filmOf } from "./flyRoamRuns.mjs";
import { flightRows } from "./flyRain.mjs";
import { readHard } from "./flyHard.mjs";
import { LASTS } from "./flyLasts.mjs";
import { BLIND_RUNS, END_PAUSE, startlesOf, inGoodTime } from "./flyBlind.mjs";
import { GAZE, gazePose } from "./flyGaze.mjs";

const from = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i)), STEP = 0.01;
/** Section 30.2's choices: every garden from below meets all six ways. */
export const GAZE_RUNS = Object.freeze({ wind: 10, below: from(1617, 12), ways: Object.freeze([[30, -60], [-30, -60], [90, -45], [-90, -45], [120, -30], [-120, -30]]), level: from(1629, 6), sides: Object.freeze([60, -60, 30, -30, 90, -90]), sit: from(1635, 6), frames: 1000, comes: 50 });   // comes: the first frame with an attacker in it
/** Section 30.3's bounds. */
export const GAZE_BOUNDS = Object.freeze({ more: 4, level: 1, sits: 1, width: 4 });
export const HEADS = Object.freeze(["still neck", "steady head"]);
/** Section 30.6: the longer look at false startles, and how many more the head may have. */
export const GAZE_SITS = Object.freeze({ wind: 10, sit: from(1641, 12), frames: 1000, more: 2, id: "G5" });
/** Section 33: many short sits. */
export const GAZE_STARTS = Object.freeze({ wind: 10, sit: from(1653, 65), frames: 500, more: 2, id: "G6" });
export const sitJobs = (q = GAZE_SITS) => q.sit.map((seed) => ({ set: "SIT", seed, wind: q.wind, frames: q.frames }));
/** Every registered garden. */
export const gazeJobs = (q = GAZE_RUNS) => [...q.below.map((seed) => ({ set: "BELOW", seed, wind: q.wind, ways: q.ways })), ...q.level.map((seed, i) => ({ set: "LEVEL", seed, wind: q.wind, ways: [[q.sides[i], 0]] })), ...q.sit.map((seed) => ({ set: "SIT", seed, wind: q.wind, frames: q.frames }))];
/** The eye at the limb's end with either head, at any time: { rest, poseAt(t) }. */
export function seatOf(G, head, q = GAZE) {
    if (!HEADS.includes(head)) throw new Error(`seatOf: ${head} -- ${HEADS.join(" or ")}`); const i = S.limbEnd(G.tree), rest = V.makePose(S.limbEndFrame(S.windOn(G.tree, { speed: 0, toward: G.toward }), 0, i)), body = (t) => V.makePose(S.limbEndFrame(G.blow, t, i)); return { rest, poseAt: head === HEADS[0] ? body : (t) => gazePose(rest, body(t), body(t - q.lag), q) };
}
/** One garden's line: { ...job, n, from, seen: { head: [one a way, or one for nobody: { RIGHT, LEFT: [[frame, width or null], ..] }] } }. What comes before the attacker is there is drawn once for all ways. */
export function runGaze(kit, job, q = GAZE_RUNS, { see = (A, only) => W.sceneValues({ E: kit.E }, A, { only }) } = {}) {
    const G = gardenOf(kit.home, job.seed, { cover: BLIND_RUNS.cover, wind: job.wind }), seen = {}; let n = job.frames;
    for (const head of HEADS) {
        const { rest, poseAt } = seatOf(G, head), time = (k) => BLIND_RUNS.start + k * STEP, film = (rows) => filmOf(G, { rows, poseAt: (k) => (k === "rest" ? rest : poseAt(time(k))), time, facing: "rest", wind: job.wind });
        const read = (values, rows) => Object.fromEntries(Object.entries(kit.screens).map(([side, screen]) => [side, readHard(screen, values, { pauses: [END_PAUSE], rules: { LASTS } })[0].LASTS.map((k) => { const r = rows[Math.min(k, rows.length - 1)]; return [k, r ? Math.round(10 * r.theta) / 10 : null]; })]));
        if (!job.ways) { const rows = Array(job.frames).fill(null); seen[head] = [read(see(film(rows), null), rows)]; continue; }
        const plan = flightRows("loom"), all = [...plan.keys()]; n = plan.length; const before = see(film(plan.map(() => null)), all.slice(0, q.comes)); seen[head] = job.ways.map(([az, el]) => { const rows = plan.map((r, k) => (k < q.comes ? null : { ...r, az, el })); return read([...before, ...see(film(rows), all.slice(q.comes))], rows); });
    }
    return { ...job, n, from: END_PAUSE, seen };
}
const mid = (l) => { const s = [...l].sort((a, b) => a - b); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : NaN; };
/** Section 30.3's forecasts: { id: { held (null when gardens are missing), said } }. */
export function scoreGaze(rows, q = GAZE_RUNS, b = GAZE_BOUNDS) {
    const all = rows.filter(Boolean), out = {}, of = (set) => all.filter((r) => r.set === set), timely = (l) => HEADS.map((h) => l.reduce((s, r) => s + r.seen[h].filter((seen) => inGoodTime({ seen })).length, 0)), two = (x) => `still neck ${x[0]}, steady head ${x[1]}`, put = (id, have, want, held, said) => { out[id] = { held: have === want ? held : null, said }; };
    const low = of("BELOW"), t = timely(low), level = of("LEVEL"), e = timely(level), sit = of("SIT"), f = HEADS.map((h) => sit.reduce((s, r) => s + startlesOf({ seen: r.seen[h][0] }).length, 0));
    const both = [...low, ...level].flatMap((r) => r.ways.map((_, i) => HEADS.map((h) => ({ seen: r.seen[h][i] })))).filter((p) => p.every(inGoodTime)), w = HEADS.map((_, i) => mid(both.map((p) => startlesOf(p[i])[0][1])));
    put("G1", low.length, q.below.length, t[1] >= t[0] + b.more, `from below, in time, of ${low.reduce((s, r) => s + r.ways.length, 0)}: ${two(t)}`); put("G2", level.length, q.level.length, e[1] >= e[0] - b.level, `level, in time, of ${level.length}: ${two(e)}`);
    put("G3", sit.length, q.sit.length, f[1] <= f[0] + b.sits, `nobody comes, startles in ${sit.length} sits of ${q.frames / 100} s: ${two(f)}`); put("G4", low.length + level.length, q.below.length + q.level.length, w[1] - w[0] <= b.width, `how wide the attacker is when it is fled from, degrees, in the ${both.length} both saw in time: ${two(w)}`); return out;
}
/** The forecast of section 30.6, or with GAZE_STARTS of section 33. */
export function scoreSits(rows, q = GAZE_SITS) { const all = rows.filter(Boolean), f = HEADS.map((h) => all.reduce((s, r) => s + startlesOf({ seen: r.seen[h][0] }).length, 0)); return { [q.id]: { held: all.length === q.sit.length ? f[1] <= f[0] + q.more : null, said: `nobody comes, startles in ${all.length} sits of ${q.frames / 100} s: still neck ${f[0]}, steady head ${f[1]}` } }; }
/** Section 30.4: whether the page's fly gets the head. */
export const headTaken = (rows, q, b) => { const s = scoreGaze(rows, q, b); return s.G1.held === true && s.G2.held === true && s.G3.held === true; };
