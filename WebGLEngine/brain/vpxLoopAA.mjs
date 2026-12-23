// WebGLEngine/brain/vpxLoopAA.mjs -- UNNUMBERED (the version is chosen at ship time). ROUND AA, Round Z's match again by a loop that knows a pause (brain/VPX_LOOP_AA_WIP.md, registered at 7a8687c3d,
// before any of this code). PURE: it imports no Node built-in, starts nothing and opens nothing. The command is tools/ship/vpxLoopAA.mjs; the gates are tools/ship/vpxLoopAA-selfcheck.mjs (pure) and
// tools/ship/vpxLoopAARun-selfcheck.mjs (the stand-in, and VPX where it is installed).
//
// What is Round Q's to Z's is IMPORTED, unchanged (the players and X, the whole-state datagram, the reading of a pair, UNASKED, the seconds to the first rescue, Round W's seconds). What is new is the
// register's section 1:
//   * THE GAME'S CLOCK: the script's clock with every gap of more than 1 s taken out;
//   * a ball book that can be INTERRUPTED: the presses and the quiet second are forgotten, and a ball in play is void;
//   * the loop's own clock with the pauses taken out; the link's verdict on the new way alone;
//   * the reading of the pauses (AP), the rows A0 to AT and the words.
//
// DECIDED WHILE BUILDING, before any run on VPX, and none of it moves a registered number:
//   * "Apart" is meant either way: the script's clock is VBScript's Timer, the seconds since midnight, so a flight over midnight steps back by a day. That step is taken out like a gap, and voids a ball too.
//   * Drains and kicks are stamped by the same script, so they count as signs of life like records: the gap is measured from the last stamped line of any kind.
//   * A void ball that comes back into the lane is the next ball: nobody else would launch it, and the job would stall on it.
//   * The channel test's 10 s are counted without pauses, as the loop's other waits are.
//   * An escape in a void ball is not counted by AR: the ball is not one of X's counted balls.
//   * A pause still open when the loop stops is as long as it had lasted by then, and so is the gap that goes with it.
"use strict";
import { PLAY, BOUNDS, inLane, lowestBall, mannWhitney, median } from "./vpxLoop.mjs";
import { BallBookS } from "./vpxLoopS.mjs";
import { wordOf } from "./vpxLoopV.mjs";
import { atLeftBase, scoreRowsW } from "./vpxLoopW.mjs";
import { PLAYERS_Z, ROUND_W_S, LINK_Z, NOT_TESTED, Z1_WORDS, linkCounts } from "./vpxLoopZ.mjs";

export const REGISTRATION_AA = Object.freeze({ file: "brain/VPX_LOOP_AA_WIP.md", commit: "7a8687c3d", sha256: "ea07bfe511431fbee46d29057ae1cdb8d53ac522f11b69982333c2491111c1ae" });
export const PLAYERS_AA = PLAYERS_Z;
/** gapS: two stamped lines further apart than this were not one game. again: how often a test that a pause came into is done again. nearS, quietS: AP's. voidShare: section 4's 10 percent. */
export const PAUSE_AA = Object.freeze({ gapS: 1, again: 2, nearS: 1, quietS: 0.2, voidShare: 0.1 });
export const BOUNDS_AA = Object.freeze({ AU: 3, AR: 3 });
export const MIN_AA = Object.freeze({ AL: 20, AP: 1, AU: 60 });
export const FORECAST_AA = Object.freeze({ A0: 93, AC: 95, AL: 95, AP: 88, AU: 90, AN: 80, A1: Object.freeze({ LONGER: 8, CANNOT: 67, SHORTER: 25 }), A2: 88, A3: 50, A4: 20, AR: 85, AT: 92 });
export const ROW_IDS_AA = Object.freeze(["A0", "AC", "AL", "AP", "AU", "AN", "A1", "A2", "A3", "A4", "AR", "AT"]);
export const LOST_AA = "the mended link lost a flipper", PAUSED_TESTS = "paused in the tests";

// ---- the clocks -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** THE GAME'S CLOCK. read(raw, ms): the script's time of a stamped line, and when the loop read it -> { t, gap }: t with every gap taken out, gap the one this line ends (or null). */
export class GameClock {
    constructor() { this.raw = null; this.ms = null; this.shift = 0; this.gaps = []; }
    read(raw, ms) {
        let gap = null;
        if (this.raw !== null && Math.abs(raw - this.raw) > PAUSE_AA.gapS) {
            gap = { s: Math.round((raw - this.raw) * 1000) / 1000, fromMs: this.ms, toMs: ms, rawFrom: this.raw, rawTo: raw, t: this.raw - this.shift, open: false };
            this.shift += raw - this.raw; this.gaps.push(gap);
        }
        if (gap || this.raw === null || raw > this.raw) this.raw = raw;
        this.ms = ms;
        return { t: raw - this.shift, gap };
    }
    /** The loop stops at ms: a gap still open is kept as one. */
    close(ms) { if (this.ms !== null && ms - this.ms > PAUSE_AA.gapS * 1000) this.gaps.push({ s: Math.round(ms - this.ms) / 1000, fromMs: this.ms, toMs: ms, rawFrom: this.raw, rawTo: null, t: this.raw - this.shift, open: true }); return this.gaps; }
}
/** The loop's own clock without the pauses, and the pauses as VPX's log gives them. All in ms since the start. */
export class PauseClock {
    constructor() { this.pauses = []; this.gone = 0; }
    get paused() { const p = this.pauses[this.pauses.length - 1]; return !!p && p.toMs === null; }
    pause(ms) { if (!this.paused) this.pauses.push({ fromMs: ms, toMs: null }); }
    resume(ms) { if (!this.paused) return; const p = this.pauses[this.pauses.length - 1]; p.toMs = ms; this.gone += ms - p.fromMs; }
    at(ms) { return (this.paused ? this.pauses[this.pauses.length - 1].fromMs : ms) - this.gone; }
}

// ---- the ball ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
export class BallBookAA extends BallBookS {
    /** A pause or a gap: LaunchBall's presses and the quiet second are forgotten, no speed is read across it, and a ball in play is void (returned as booked; otherwise null). */
    interrupt(t) {
        this.presses = []; this.quietSince = null; this.stillSince = null; this.lastN = null;
        return this.state === "play" ? this._book("void", t) : null;
    }
    /** A void ball that lies in the lane again is the next ball. */
    againInLane(rec) { const b = lowestBall(rec.balls); return this.state === "over" && !!this.booked && this.booked.end === "void" && !!b && inLane(b); }
}

// ---- the link ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** May a ball be played? null: yes; otherwise how the job ends. The new way alone. */
export function linkVerdictAA(link, pairs = LINK_Z.pairs) {
    const c = linkCounts((link || {}).mended);
    return c.complete < pairs ? NOT_TESTED : c.faulty ? LOST_AA : null;
}

// ---- the pauses ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** Each pause of VPX's log against our loop: { s, gap: a gap in the records began within 1 s of it, quiet: nothing was told to be up from 0.2 s after it began to its end, open }.
 *  tells: [ms, left, right, launch], each change of what the datagrams said, in order. */
export function readPauses({ pauses, gaps, tells, endMs }) {
    return (pauses || []).map((p) => {
        const to = p.toMs === null ? endMs : p.toMs, from = p.fromMs + PAUSE_AA.quietS * 1000, up = (x) => !!(x && (x[1] || x[2] || x[3]));
        const before = (tells || []).filter((x) => x[0] <= from), during = (tells || []).filter((x) => x[0] > from && x[0] < to);
        return { fromMs: p.fromMs, s: Math.round(to - p.fromMs) / 1000, open: p.toMs === null, gap: (gaps || []).some((g) => Math.abs(g.fromMs - p.fromMs) <= PAUSE_AA.nearS * 1000), quiet: to <= from || (!up(before[before.length - 1]) && !during.some(up)) };
    });
}
/** The gaps after the awakening that no pause explains. */
export const loneGaps = (gaps, pauses, awakeMs) => (gaps || []).filter((g) => g.fromMs >= awakeMs && !(pauses || []).some((p) => Math.abs(g.fromMs - p.fromMs) <= PAUSE_AA.nearS * 1000));

// ---- the rows ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const countedOf = (rec) => (rec.balls || []).filter((b) => b.end === "drain" || b.end === "limit"), voidOf = (rec) => (rec.balls || []).filter((b) => b.end === "void");
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, sum = (v) => v.reduce((a, b) => a + b, 0);
const testRead = (q, a, b) => `p ${q.p.toExponential(3)} (${q.method}), mean ranks ${q.meanRankA.toFixed(1)} / ${q.meanRankB.toFixed(1)}; medians ${median(a).toFixed(2)} / ${median(b).toFixed(2)} s, means ${mean(a).toFixed(2)} / ${mean(b).toFixed(2)} s`;
const pausesOf = (rec) => readPauses(rec), pausedS = (rec) => sum(pausesOf(rec).map((p) => p.s));
/** rec: Round Z's record with link: { mended }, pauses, gaps, tells, endMs. */
export function scoreRowsAA(rec, B = BOUNDS) {
    const rows = [], row = (id, status, read, extra = {}) => rows.push({ id, status, read, forecast: FORECAST_AA[id], ...extra });
    const w = scoreRowsW({ measures: null, ...rec }, B), of = (id) => w.find((r) => r.id === id), carry = (id, from) => row(id, of(from).status, of(from).read);
    carry("A0", "W0");
    if (of("W0").status !== "HELD") row("AC", "NOT READ", "A0 missed"); else carry("AC", "WC");
    const why = of("W0").status !== "HELD" ? "A0 missed" : of("WC").status !== "HELD" ? `AC ${of("WC").status === "MISSED" ? "missed" : "not read"}` : null;
    if (why) { for (const id of ROW_IDS_AA.slice(2, -1)) row(id, "NOT READ", why); }
    else {
        const m = linkCounts((rec.link || {}).mended);
        row("AL", m.complete < MIN_AA.AL ? "NOT READ" : m.faulty === 0 ? "HELD" : "MISSED", `${m.faulty} of ${m.complete} pairs lost something (left not UP ${m.noLeft}, right not UP ${m.noRight}; STUCK left ${m.stuckLeft}, right ${m.stuckRight}, both ${m.stuckBoth})`);
        const long = pausesOf(rec).filter((p) => p.s > PAUSE_AA.gapS), bad = long.filter((p) => !p.gap || !p.quiet);
        const ap = long.length < MIN_AA.AP ? "NOT READ" : bad.length ? "MISSED" : "HELD";
        row("AP", ap, long.length ? `${long.length - bad.length} of ${long.length} pauses seen as one (no gap within 1 s ${long.filter((p) => !p.gap).length}, something told to be up ${long.filter((p) => !p.quiet).length}); ${sum(long.map((p) => p.s)).toFixed(0)} s in all, longest ${Math.max(...long.map((p) => p.s)).toFixed(1)} s` : "no pause of more than 1 s");
        const u = rec.unasked || [], watched = Number.isFinite(rec.watchedS) ? rec.watchedS : 0, au = watched < MIN_AA.AU ? "NOT READ" : u.length <= BOUNDS_AA.AU ? "HELD" : "MISSED";
        row("AU", au, `${u.length} stretches UNASKED in ${watched.toFixed(0)} s of play${u.length ? `: ${PLAYERS_AA.map((p) => `${p} ${u.filter((x) => x.player === p).length}`).join(", ")}; longest ${Math.max(...u.map((x) => x.s)).toFixed(1)} s` : ""}`);
        const counted = countedOf(rec), gone = voidOf(rec).length, by = (key) => Object.fromEntries(PLAYERS_AA.map((p) => [p, counted.filter((b) => b.player === p).map((b) => b[key])])), S = by("inPlayS"), C = by("cutS");
        const enough = Math.min(...PLAYERS_AA.map((p) => S[p].length)) >= PLAY.minPerPlayer;
        row("AN", enough ? "HELD" : "MISSED", PLAYERS_AA.map((p) => `${p} ${S[p].length}`).join(", ") + `; void ${gone}; ended: ${rec.ended}`);
        const longer = (id, a, b, what) => { const q = mannWhitney(a, b); row(id, wordOf(q) === "LONGER" ? "HELD" : "MISSED", `${what}: ${wordOf(q)}, ${testRead(q, a, b)}`); };
        const no = !enough ? "AN missed" : au !== "HELD" ? `AU ${au === "MISSED" ? "missed" : "not read"}` : ap === "MISSED" ? "AP missed" : null;
        if (no) for (const id of ["A1", "A2"]) row(id, "NOT READ", no);
        else {
            const q = mannWhitney(C.X, C.SCRIPTED), word = wordOf(q), many = gone > PAUSE_AA.voidShare * (counted.length + gone);
            row("A1", word, `X against SCRIPTED, seconds to the first rescue: ${testRead(q, C.X, C.SCRIPTED)}${many ? `; ${gone} of ${counted.length + gone} balls were VOID, which takes long balls away more than short ones` : ""}`, { word });
            longer("A2", C.X, C.NONE, "X against NONE, seconds to the first rescue");
        }
        if (!enough) for (const id of ["A3", "A4", "AR"]) row(id, "NOT READ", "AN missed");
        else {
            longer("A3", S.X, ROUND_W_S.X, "X here against X in Round W, as booked");
            longer("A4", S.SCRIPTED, ROUND_W_S.SCRIPTED, "SCRIPTED here against SCRIPTED in Round W, as booked");
            const there = (rec.escapes || []).filter((e) => e.player === "X" && !e.void && atLeftBase(e)), balls = new Set(there.map((e) => e.ball)).size;
            row("AR", balls <= BOUNDS_AA.AR ? "HELD" : "MISSED", `${balls} of X's balls had an escape at the left base (${there.length} escapes there)`);
        }
    }
    carry("AT", "WT");
    return rows;
}
/** The words, in the register's order. */
export function wordsAA(rows, rec = {}) {
    const get = (id) => rows.find((r) => r.id === id) || {};
    if (get("A0").status !== "HELD") return "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE";
    if (get("AC").status === "MISSED") return "OUR SCRIPT DOES NOT HEAR AN ASK ON THIS VPX; NO BALL WAS JUDGED";
    if (get("AL").status === "MISSED") return "THE MENDED LINK LOST A FLIPPER THIS TIME; NO BALL WAS PLAYED";
    if (get("AN").status !== "HELD") return `TOO FEW BALLS WERE PLAYED TO ASK (${PLAYERS_AA.map((p) => `${p} ${countedOf(rec).filter((b) => b.player === p).length}`).join(", ")} per player; void: ${voidOf(rec).length}; paused for ${pausedS(rec).toFixed(0)} s; ended: ${rec.ended || "unknown"})`;
    if (get("AP").status === "MISSED") return "A PAUSE WAS NOT SEEN AS ONE; NO PLAYER WAS JUDGED";
    if (get("AU").status !== "HELD") return "A FLIPPER STILL STOOD UP UNASKED IN PLAY; NO PLAYER WAS JUDGED";
    return Z1_WORDS[get("A1").word];
}
