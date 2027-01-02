// WebGLEngine/brain/flySeat.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flySeat-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 26 (committed at ce099e358, before this file existed).
//
// THE SEAT AT THE LIMB'S END, AGAIN. Section 25 tried it in ten flights from below and its deciding row missed by one. Here are more flights, in gardens nothing has flown in, with one row that decides; the seat, the scenes and the reading are brain/flyBlind.mjs's, unchanged.
// tools/ship/flyRoamRun.mjs --round 26 runs them. Pure: no node import, no DOM.
"use strict";
import { BLIND_RUNS, startlesOf, inGoodTime } from "./flyBlind.mjs";

const from = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i)), ten = BLIND_RUNS.ways;
/** Section 26.1's choices. */
export const SEAT_RUNS = Object.freeze({ wind: BLIND_RUNS.wind, below: from(1395, 40), ways: ten, now: 10, level: from(1435, 8), sides: BLIND_RUNS.sides, sit: from(1443, 11), frames: 1000 });
/** Section 26.2's bounds. */
export const SEAT_BOUNDS = Object.freeze({ below: 28, now: 2, under: 12, level: 1, sits: 3 });

/** Every registered flight, as flyBlind's runBlind takes them. */
export function seatJobs(q = SEAT_RUNS) {
    const both = ["end", "limb"], low = q.below.map((seed, i) => ({ set: "BELOW", seed, wind: q.wind, az: q.ways[i % q.ways.length][0], el: q.ways[i % q.ways.length][1] }));
    return [...low.map((j) => ({ ...j, seat: "end" })), ...low.slice(0, q.now).map((j) => ({ ...j, seat: "limb" })), ...q.level.flatMap((seed, i) => both.map((seat) => ({ set: "LEVEL", seed, seat, wind: q.wind, az: q.sides[i % q.sides.length], el: 0 }))), ...q.sit.flatMap((seed) => both.map((seat) => ({ set: "SIT", seed, seat, wind: q.wind, frames: q.frames })))];
}
/** { id: { held (null when flights are missing), said } } for S1 to S5. */
export function scoreSeat(rows, q = SEAT_RUNS, b = SEAT_BOUNDS) {
    const all = rows.filter(Boolean), is = (set, seat) => all.filter((r) => r.set === set && r.seat === seat), timely = (l) => l.filter(inGoodTime).length, starts = (l) => l.reduce((n, r) => n + startlesOf(r).length, 0), out = {}, put = (id, have, want, held, said) => { out[id] = { held: have === want ? held : null, said: `${said} (${have} flights)` }; };
    const low = is("BELOW", "end"), now = is("BELOW", "limb"), under = low.filter((r) => Math.abs(r.az) <= 30), nUnder = q.below.filter((_, i) => Math.abs(q.ways[i % q.ways.length][0]) <= 30).length, L = [is("LEVEL", "end"), is("LEVEL", "limb")], T = [is("SIT", "end"), is("SIT", "limb")];
    put("S1", low.length, q.below.length, timely(low) >= b.below, `from below, at the limb's end, in time: ${timely(low)}`); put("S2", now.length, q.now, timely(now) <= b.now, `at the seat as it is: ${timely(now)}`);
    put("S3", under.length, nUnder, timely(under) >= b.under, `of those from under the branch: ${timely(under)}`);
    put("S4", L[0].length + L[1].length, 2 * q.level.length, timely(L[0]) >= timely(L[1]) - b.level, `level, in time, the limb's end and the seat as it is: ${L.map(timely).join(" and ")}`);
    put("S5", T[0].length + T[1].length, 2 * q.sit.length, starts(T[0]) <= starts(T[1]) + b.sits, `nobody comes, startles, the limb's end and the seat as it is: ${T.map(starts).join(" and ")}`);
    return out;
}
/** Section 26.3: whether the page's fly sits at the limb's end. */
export function seatTaken(rows, q = SEAT_RUNS, b = SEAT_BOUNDS) { const s = scoreSeat(rows, q, b); return s.S1.held === true && s.S4.held === true && s.S5.held === true; }
