// WebGLEngine/brain/vpxLoopZ.mjs -- UNNUMBERED (the version is chosen at ship time). ROUND Z, the same brain against the script on VPX with flippers that are told everything every time
// (brain/VPX_LOOP_Z_WIP.md, registered at 49f34b599 and amended at 8768d3cf2, both before any of this code). PURE: it imports no Node built-in, starts nothing and opens nothing. The command is
// tools/ship/vpxLoopZ.mjs; the gates are tools/ship/vpxLoopZ-selfcheck.mjs (pure) and tools/ship/vpxLoopZRun-selfcheck.mjs (the stand-in, and VPX where it is installed).
//
// What is Round Q's to W's is IMPORTED, unchanged (the players and X, the kick, the rescues, the measures and Round W's rows; Round Y's UP). What is new is the register's section 1:
//   * THE WHOLE STATE: one datagram names both flippers and LaunchBall, each with the state we want now;
//   * THE LINK TEST's reading: did each flipper come UP between a pair's press and its release, and is it still UP 400 ms after the release was sent;
//   * UNASKED: a flipper UP in every record for more than 0.5 s that our loop did not want up from 0.2 s before to the end;
//   * the seconds of a ball to its first rescue; Round W's seconds as copied; the rows Z0 to ZT and the words.
//
// DECIDED WHILE BUILDING, before any run on VPX, and none of it moves a registered number:
//   * UNASKED is read on the script's clock: what the loop wants is stamped with the last record it had read. A stretch is watched only while a player's ball is in play, and a gap of more than 0.5 s
//     between two records ends it (Round Y's rule for a hold).
//   * A pair of the link test is COMPLETE when a record was read 400 ms or more after its release. ZA and ZB need 20 complete ones each.
//   * A kick rescues a ball when our script says it called the table's Gate_Hit, not when it was asked for. A rescue of a ball that is back in the lane, or already booked, ends nothing.
//   * ZR counts X's balls, not escapes: a ball with two escapes at the left base is one.
"use strict";
import { PLAY, BOUNDS, mannWhitney, median } from "./vpxLoop.mjs";
import { PLAYERS_V, wordOf } from "./vpxLoopV.mjs";
import { atLeftBase, scoreRowsW } from "./vpxLoopW.mjs";
import { isUp } from "./vpxLoopY.mjs";
import { buildStateMsg, actionBit } from "./vpxProbe.mjs";

export const REGISTRATION_Z = Object.freeze({ file: "brain/VPX_LOOP_Z_WIP.md", commit: "8768d3cf2", sha256: "44587e2e7c55730887cb04447300483eedc34132e70c816282c6cb1c26f4db8d" });
export const PLAYERS_Z = PLAYERS_V;
/** The link and its test, in ms of the loop's clock. */
export const LINK_Z = Object.freeze({ repeatMs: 100, pairs: 20, pressMs: 400, releaseMs: 600, settleMs: 200, readAfterMs: 400 });
export const UNASKED_Z = Object.freeze({ longerS: 0.5, graceS: 0.2, gapS: 0.5 });
export const BOUNDS_Z = Object.freeze({ ZA: 5, ZU: 3, ZR: 3 });
export const MIN_Z = Object.freeze({ ZA: 20, ZB: 20, ZU: 60 });
export const FORECAST_Z = Object.freeze({ Z0: 92, ZC: 93, ZA: 80, ZB: 88, ZU: 85, ZN: 80, Z1: Object.freeze({ LONGER: 8, CANNOT: 67, SHORTER: 25 }), Z2: 85, Z3: 50, Z4: 20, ZR: 80, ZT: 88 });
export const ROW_IDS_Z = Object.freeze(["Z0", "ZC", "ZA", "ZB", "ZU", "ZN", "Z1", "Z2", "Z3", "Z4", "ZR", "ZT"]);
export const LOST = "the mended link loses a flipper", NOT_TESTED = "the link test was not run";
/** Round W's seconds a ball as booked (its job gate-vpxloopwrun, read once; 40 a player), to the millisecond. */
export const ROUND_W_S = Object.freeze({
    SCRIPTED: Object.freeze([19.731, 32.363, 8.918, 10.93, 9.078, 8.16, 20.59, 18.93, 33.969, 6.43, 21.086, 39.496, 60, 28.68, 11.769, 19.449, 10.117, 20.238, 6.101, 18.719, 16.371, 9.383, 27.078, 11.199, 31.75, 17.273, 15.523, 32.023, 53.785, 16.063, 9.348, 60, 13.488, 7.27, 7.277, 33.277, 9.719, 31.598, 9.852, 40.531]),
    X: Object.freeze([7.762, 15.949, 18.129, 25.875, 6.449, 25.203, 8.359, 16.09, 6.207, 5.449, 18.02, 20.289, 22.891, 15.559, 29.352, 8.617, 21.43, 17.281, 10.641, 6.516, 15.828, 45.332, 6.461, 11.32, 13.672, 5.598, 19.953, 22.801, 23.223, 23.617, 8.953, 14.148, 20.953, 8.516, 26.289, 18.449, 6.301, 13.258, 48.375, 5.711]),
});

// ---- the link -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const WHOLE = [actionBit("LeftFlipper"), actionBit("RightFlipper"), actionBit("LaunchBall")], WHOLE_MASK = WHOLE.reduce((a, b) => a | b, 0n);
/** THE WHOLE STATE: one datagram that names both flippers and LaunchBall, each with the state wanted now. want: [left, right, launch]. */
export const wholeMsg = (sequence, want) => buildStateMsg({ sequence, actionMask: WHOLE_MASK, actionState: WHOLE.reduce((a, b, i) => (want[i] ? a | b : a), 0n), stateMask: 0 });

const SIDES = ["left", "right"], angleOf = (r, i) => (i ? r.ra : r.la);
/** One pair of the link test. recs: { tMs, la, ra } in order, on the clock of downMs and upMs. -> { came: [l, r], stuck: [l, r], complete } (stuck null: no record that late). */
export function readPairZ(recs, downMs, upMs) {
    const late = recs.find((r) => r.tMs >= upMs + LINK_Z.readAfterMs), between = recs.filter((r) => r.tMs >= downMs && r.tMs <= upMs);
    return { came: SIDES.map((s, i) => between.some((r) => isUp(s, angleOf(r, i)))), stuck: SIDES.map((s, i) => (late ? isUp(s, angleOf(late, i)) : null)), complete: !!late };
}
export const pairFaulty = (p) => p.came.includes(false) || p.stuck.includes(true);
/** All pairs of one way: how many are complete, how many of those are faulty, and how. */
export function linkCounts(pairs) {
    const c = (pairs || []).filter((p) => p.complete), k = (f) => c.filter(f).length;
    return { complete: c.length, faulty: k(pairFaulty), stuckLeft: k((p) => p.stuck[0]), stuckRight: k((p) => p.stuck[1]), stuckBoth: k((p) => p.stuck[0] && p.stuck[1]), noLeft: k((p) => !p.came[0]), noRight: k((p) => !p.came[1]) };
}
/** May a ball be played? null: yes; otherwise how the job ends. `pairs` is how many were planned (the registered 20; fewer only in a gate). */
export function linkVerdict(link, pairs = LINK_Z.pairs) {
    if (!link || linkCounts(link.old).complete < pairs || linkCounts(link.mended).complete < pairs) return NOT_TESTED;
    return linkCounts(link.mended).faulty ? LOST : null;
}

// ---- UNASKED --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Watches the records of a ball in play for a flipper that is UP while our loop does not want it. mark(i, t) whenever the loop wants flipper i up; step(r, held, who, ball) for every record, BEFORE the loop
 *  acts on it (who: the player whose ball is in play, or null). `found` are the closed stretches; finish() closes the open ones. It also keeps each player's seconds in play and those with a flipper UP. */
export class UnaskedWatch {
    constructor() { this.wanted = [null, null]; this.open = [null, null]; this.found = []; this.lastT = null; this.watchedS = 0; this.up = Object.fromEntries(PLAYERS_Z.map((p) => [p, [0, 0, 0]])); }
    mark(i, t) { if (t !== null) this.wanted[i] = t; }
    _close(i) { const o = this.open[i]; this.open[i] = null; if (o && o.t1 - o.t0 > UNASKED_Z.longerS) this.found.push({ side: SIDES[i], t0: o.t0, s: Math.round((o.t1 - o.t0) * 1000) / 1000, player: o.player, ball: o.ball }); }
    step(r, held, who, ball = null) {
        const dt = this.lastT === null ? 0 : r.t - this.lastT, gap = dt > UNASKED_Z.gapS || dt < 0;
        this.lastT = r.t;
        if (who && !gap) { this.watchedS += dt; if (this.up[who]) this.up[who][2] += dt; }
        for (const i of [0, 1]) {
            if (held[i]) this.wanted[i] = r.t;
            const up = isUp(SIDES[i], angleOf(r, i));
            if (who && up && !gap && this.up[who]) this.up[who][i] += dt;
            if (gap || (this.open[i] && this.open[i].ball !== ball)) this._close(i);
            if (!who || !up || (this.wanted[i] !== null && r.t - this.wanted[i] < UNASKED_Z.graceS)) { this._close(i); continue; }
            if (this.open[i]) this.open[i].t1 = r.t; else this.open[i] = { t0: r.t, t1: r.t, player: who, ball };
        }
    }
    finish() { this._close(0); this._close(1); return this.found; }
    /** Each player's share of the time in play with the left and the right UP. */
    shares() { return Object.fromEntries(PLAYERS_Z.map((p) => { const [l, r, s] = this.up[p]; return [p, s > 0 ? [l / s, r / s].map((v) => Math.round(v * 1000) / 1000) : null]; })); }
}

// ---- the rows ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const countedOf = (rec) => (rec.balls || []).filter((b) => b.end === "drain" || b.end === "limit");
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const testRead = (q, a, b) => `p ${q.p.toExponential(3)} (${q.method}), mean ranks ${q.meanRankA.toFixed(1)} / ${q.meanRankB.toFixed(1)}; medians ${median(a).toFixed(2)} / ${median(b).toFixed(2)} s, means ${mean(a).toFixed(2)} / ${mean(b).toFixed(2)} s`;
/** rec: the command's record, Round W's with link: { old, mended } (pairs), unasked, watchedS, and in every ball cutS (its seconds to the first rescue) beside inPlayS. */
export function scoreRowsZ(rec, B = BOUNDS) {
    const rows = [], row = (id, status, read, extra = {}) => rows.push({ id, status, read, forecast: FORECAST_Z[id], ...extra });
    const w = scoreRowsW({ measures: null, ...rec }, B), of = (id) => w.find((r) => r.id === id), carry = (id, from) => row(id, of(from).status, of(from).read);
    carry("Z0", "W0"); carry("ZC", "WC");
    const why = of("W0").status !== "HELD" ? "Z0 missed" : of("WC").status !== "HELD" ? `ZC ${of("WC").status === "MISSED" ? "missed" : "not read"}` : null;
    if (why) { for (const id of ROW_IDS_Z.slice(2, -1)) row(id, "NOT READ", why); }
    else {
        const o = linkCounts((rec.link || {}).old), m = linkCounts((rec.link || {}).mended);
        const say = (c) => `${c.faulty} of ${c.complete} pairs lost something (left not UP ${c.noLeft}, right not UP ${c.noRight}; STUCK left ${c.stuckLeft}, right ${c.stuckRight}, both ${c.stuckBoth})`;
        row("ZA", o.complete < MIN_Z.ZA ? "NOT READ" : o.faulty >= BOUNDS_Z.ZA ? "HELD" : "MISSED", `the old way: ${say(o)}`);
        row("ZB", m.complete < MIN_Z.ZB ? "NOT READ" : m.faulty === 0 ? "HELD" : "MISSED", `the new way: ${say(m)}`);
        const u = rec.unasked || [], watched = Number.isFinite(rec.watchedS) ? rec.watchedS : 0;
        const zu = watched < MIN_Z.ZU ? "NOT READ" : u.length <= BOUNDS_Z.ZU ? "HELD" : "MISSED";
        row("ZU", zu, `${u.length} stretches UNASKED in ${watched.toFixed(0)} s of play${u.length ? `: ${PLAYERS_Z.map((p) => `${p} ${u.filter((x) => x.player === p).length}`).join(", ")}; longest ${Math.max(...u.map((x) => x.s)).toFixed(1)} s` : ""}`);
        const counted = countedOf(rec), by = (key) => Object.fromEntries(PLAYERS_Z.map((p) => [p, counted.filter((b) => b.player === p).map((b) => b[key])])), S = by("inPlayS"), C = by("cutS");
        const enough = Math.min(...PLAYERS_Z.map((p) => S[p].length)) >= PLAY.minPerPlayer;
        row("ZN", enough ? "HELD" : "MISSED", PLAYERS_Z.map((p) => `${p} ${S[p].length}`).join(", ") + `; ended: ${rec.ended}`);
        const longer = (id, a, b, what) => { const q = mannWhitney(a, b); row(id, wordOf(q) === "LONGER" ? "HELD" : "MISSED", `${what}: ${wordOf(q)}, ${testRead(q, a, b)}`); };
        if (!enough || zu !== "HELD") for (const id of ["Z1", "Z2"]) row(id, "NOT READ", !enough ? "ZN missed" : `ZU ${zu === "MISSED" ? "missed" : "not read"}`);
        else {
            const q = mannWhitney(C.X, C.SCRIPTED), word = wordOf(q);
            row("Z1", word, `X against SCRIPTED, seconds to the first rescue: ${testRead(q, C.X, C.SCRIPTED)}`, { word });
            longer("Z2", C.X, C.NONE, "X against NONE, seconds to the first rescue");
        }
        if (!enough) for (const id of ["Z3", "Z4", "ZR"]) row(id, "NOT READ", "ZN missed");
        else {
            longer("Z3", S.X, ROUND_W_S.X, "X here against X in Round W, as booked");
            longer("Z4", S.SCRIPTED, ROUND_W_S.SCRIPTED, "SCRIPTED here against SCRIPTED in Round W, as booked");
            const there = (rec.escapes || []).filter((e) => e.player === "X" && atLeftBase(e)), balls = new Set(there.map((e) => e.ball)).size;
            row("ZR", balls <= BOUNDS_Z.ZR ? "HELD" : "MISSED", `${balls} of X's balls had an escape at the left base (${there.length} escapes there)`);
        }
    }
    carry("ZT", "WT");
    return rows;
}
const ON = "ON VPX'S OWN TABLE, ON FLIPPERS THAT OBEY, THE BRAIN TRAINED ON A VPX-SHAPED SIMULATOR";
export const Z1_WORDS = Object.freeze({ LONGER: `${ON} KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT`, SHORTER: `${ON} KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT`, CANNOT: `${ON} CANNOT BE TOLD APART FROM THE SCRIPT` });
/** The words, in the register's order. */
export function wordsZ(rows, rec = {}) {
    const get = (id) => rows.find((r) => r.id === id) || {};
    if (get("Z0").status !== "HELD") return "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE";
    if (get("ZC").status !== "HELD") return "OUR SCRIPT DOES NOT HEAR AN ASK ON THIS VPX; NO BALL WAS JUDGED";
    if (get("ZB").status === "MISSED") return "THE MENDED LINK STILL LOSES A FLIPPER ON VPX; NO BALL WAS PLAYED";
    if (get("ZN").status !== "HELD") return `TOO FEW BALLS WERE PLAYED TO ASK (${PLAYERS_Z.map((p) => `${p} ${countedOf(rec).filter((b) => b.player === p).length}`).join(", ")} per player; ended: ${rec.ended || "unknown"})`;
    if (get("ZU").status !== "HELD") return "A FLIPPER STILL STOOD UP UNASKED IN PLAY; NO PLAYER WAS JUDGED";
    return Z1_WORDS[get("Z1").word];
}
/** A ball's seconds to its first rescue: rescued(playS) at each rescue while it is in play, of(booked) when it is booked. */
export class CutClock {
    constructor() { this.cut = null; }
    rescued(playS, by) { if (this.cut === null) this.cut = { s: playS, by }; }
    of(inPlayS) { const c = this.cut; this.cut = null; return c ? { cutS: Math.min(c.s, inPlayS), rescuedBy: c.by } : { cutS: inPlayS, rescuedBy: null }; }
}
