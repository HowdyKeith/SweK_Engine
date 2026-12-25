// WebGLEngine/brain/vpxLoopY.mjs -- UNNUMBERED (the version is chosen at ship time). Round Y, did the left flipper stand up on VPX when our loop was not holding it: brain/VPX_LOOP_Y_WIP.md
// (registered at f707fa4e2, amended at cf06d2c01, both before any of this code). Used by tools/ship/vpxLoopY.mjs (the reader); gated by tools/ship/vpxLoopY-selfcheck.mjs and
// tools/ship/vpxLoopYRun-selfcheck.mjs.
//
// THIS FILE IS PURE: text and numbers in, numbers and text out. It starts nothing, opens no socket and reads no file. It holds two things: THE READING of one of our logs (the holds, the seven rows, the
// words), and THE MODEL of a link that keeps only the newest datagram, which the gates use to make logs whose answer is known.
//
// BUILD DECISIONS MADE HERE, AFTER THE REGISTER AND BEFORE ANY READ (none moves a registered bound):
//   * Round W's record gives its drains, escapes and pulses to a TENTH OF A SECOND of script time. So each of those times is off by up to 0.05 s (ROUND_S), and every window below leaves that much out or in.
//   * "UP in every record of the 2 s before the escape" is read from t - 2 to t - 0.05. A rest with fewer than 40 records there (VPX wrote about 100 a second) is not read, and YE then has too few.
//   * "The left flipper's hold" at a NONE rest is the hold that holds the last record of that window; with the left not UP there is no hold, and the rest does not count for YN.
//   * YP: a pulse is judged if the left was not UP at the last record before it (t - 0.05). "COMES UP within 200 ms" needs the right to be not UP there and UP in some record up to t + 0.25; a right
//     flipper that was UP already did not come up. The left's movement is the largest distance of its angle from that same record's, over the same records. No record before or after: not judged.
//   * An unread angle (-999) is not UP. A hold also ends where the script clock runs backwards.
//   * A hold's length is its last UP record's time less its first's, so a hold is never made longer than it was seen to be.
"use strict";
import { TABLE_VPX, UNREAD_ANGLE, lineRecord, lowestBall, flipAngle, toVpx, CoilRule } from "./vpxLoop.mjs";
import { makeVariantX, PinballSimX } from "./pinball/pinballVariantX.mjs";
import { scriptedOn } from "./pinball/pinballVariant.mjs";

export const REGISTRATION_Y = Object.freeze({ file: "brain/VPX_LOOP_Y_WIP.md", commit: "cf06d2c01", sha256: "550a4a2b7ff626ee5593e0a0785a028907fae90339ef07602d0a52ac399143f6" });
export const ROW_IDS_Y = Object.freeze(["Y0", "YL", "YR", "YS", "YE", "YN", "YP"]);
export const FORECAST_Y = Object.freeze({ Y0: 80, YL: 85, YR: 75, YS: 75, YE: 80, YN: 70, YP: 50 });
export const RULES_Y = Object.freeze({ upWithin: 0.1, gapS: 0.5, tooLongS: 1.7, restS: 2, restMinRecs: 40, pulseS: 0.2, roundS: 0.05, endS: 0.5 });
export const BOUNDS_Y = Object.freeze({ minRecs: 228466, lastT: 53767.7031, YL: 20, YR: 0.2, YS: 4, YE: 18, YP: 0.75 });
export const MIN_Y = Object.freeze({ YR: 5, YE: 21, YN: 4, YP: 2 });

/** Round W's flight as its record gives it (job gate-vpxloopwrun-c3ba4c3e-tqgnyi): the script time of each ball's final drain, the ball's player (N NONE, S SCRIPTED, X X), the escapes and the pulses. */
const NAMES = Object.freeze({ N: "NONE", S: "SCRIPTED", X: "X" });
export const FLIGHT_W = Object.freeze({
    finals: Object.freeze([
        51492.3, 51517.8, 51528.6, 51541.9, 51560.9, 51600.2, 51612.1, 51625.5, 51646.6, 51660.6, 51692.2, 51702, 51711.4, 51720.7, 51732.8,
        51761, 51772.2, 51785.1, 51798.8, 51822.4, 51833.8, 51844.1, 51863.2, 51885.2, 51922.1, 51936.9, 51946.1, 51955.6, 51964.1, 51978.7,
        51999.8, 52008.7, 52033.6, 52056.9, 52099.4, 52109.1, 52118.3, 52184.3, 52210.2, 52220.9, 52239.5, 52271.4, 52286.2, 52304.4, 52336.8,
        52359.2, 52370.9, 52383.4, 52407.9, 52417.6, 52430.8, 52451.1, 52474.4, 52481.9, 52491.9, 52501, 52514.6, 52523.3, 52532.8, 52554.5,
        52573.9, 52585.4, 52604.3, 52616.8, 52665.1, 52685.6, 52695.1, 52708.4, 52741.2, 52755.5, 52769.8, 52779.7, 52791.6, 52826.4, 52843.1,
        52853.3, 52861.9, 52882.2, 52900.8, 52911.5, 52937.2, 52975, 53000.9, 53018.8, 53047.8, 53058.1, 53117.9, 53144.6, 53163.6, 53171.7,
        53186.9, 53199.3, 53211.2, 53232.5, 53249.7, 53315.6, 53332, 53346.3, 53370.3, 53380.6, 53392.1, 53400.4, 53429.7, 53452.8, 53463,
        53484.5, 53521.2, 53531.5, 53543, 53555.7, 53565, 53574.2, 53590.5, 53625.1, 53638, 53647.9, 53701.2, 53747.6, 53756.3, 53767.7,
    ]),
    players: Object.freeze([..."NSXNXSSNXSXNXNSXSNNSXNXSSNXSXNXNSXSNNSXNXSSNXSXNXNSXSNNSXNXSSNXSXNXNSXSNNSXNXSSNXSXNXNSXSNNSXNXSSNXSXNXNSXSNNSXNXSSNXSXN"].map((c) => NAMES[c])),
    escapes: Object.freeze([[51556.1,289,1753,"X"],[51688.9,289,1753,"X"],[51757.1,289,1753,"X"],[51858.7,290,1753,"X"],[51996.4,289,1753,"X"],[52050.8,289,1753,"X"],[52236.4,289,1753,"X"],[52322.6,289,1753,"X"],[52333.4,289,1753,"X"],[52639.4,290,1753,"X"],[52653.6,290,1753,"X"],[52662.1,289,1753,"X"],[52682.2,289,1753,"NONE"],[53014.6,289,1753,"NONE"],[53139.1,289,1753,"X"],[53229.2,290,1753,"NONE"],[53363.8,289,1753,"X"],[53424.1,289,1753,"X"],[53445.2,289,1753,"NONE"],[53480.6,290,1753,"X"],[53692.5,289,1753,"X"]].map((e) => Object.freeze(e))),
    pulses: Object.freeze([[52406.1,585,1753,"X"],[52996.6,585,1753,"X"],[53033.7,585,1753,"X"],[53666.7,585,1753,"X"]].map((e) => Object.freeze(e))),
});

// ---- the reading ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** One of our logs, line by line -> its records as columns. x and y are the lowest ball's (null with no ball). A line that is not a whole record is counted, not guessed at. */
export class LogColumns {
    constructor() { this.t = []; this.la = []; this.ra = []; this.x = []; this.y = []; this.drains = 0; this.other = 0; }
    push(line) {
        if (!line) return;
        const r = lineRecord(line);
        if (r && r.kind === "drain") { this.drains++; return; }
        if (!r || r.kind !== "rec") { this.other++; return; }
        const b = lowestBall(r.balls);
        this.t.push(r.t); this.la.push(r.la); this.ra.push(r.ra); this.x.push(b ? b.x : null); this.y.push(b ? b.y : null);
    }
    get recs() { return this.t.length; }
}
export const columnsOf = (text) => { const c = new LogColumns(); for (const l of String(text).split(/\r?\n/)) c.push(l); return c; };
/** Is the flipper UP: its angle within a tenth of its swing of the raised end, or past it. */
export function isUp(side, angle) {
    if (!Number.isFinite(angle) || angle === UNREAD_ANGLE) return false;
    const f = TABLE_VPX[side], edge = f.end + RULES_Y.upWithin * (f.start - f.end);
    return f.start > f.end ? angle <= edge + 1e-9 : angle >= edge - 1e-9;
}
const angles = (log, side) => (side === "left" ? log.la : log.ra);
/** Every hold of one side: { t0, t1, i0, i1 } (first and last UP record). A gap of more than 0.5 s between two records ends it. */
export function holdsOf(log, side) {
    const a = angles(log, side), out = []; let h = null;
    for (let i = 0; i < log.t.length; i++) {
        const dt = i ? log.t[i] - log.t[i - 1] : 0;
        if (h && (dt > RULES_Y.gapS || dt < 0)) { out.push(h); h = null; }
        if (isUp(side, a[i])) { if (!h) h = { t0: log.t[i], t1: log.t[i], i0: i, i1: i }; else { h.t1 = log.t[i]; h.i1 = i; } }
        else if (h) { out.push(h); h = null; }
    }
    if (h) out.push(h);
    return out;
}
export const tooLong = (h) => h.t1 - h.t0 > RULES_Y.tooLongS;
/** The ball a script time belongs to: from the final drain before it to its own. -1 after the last. */
export const ballAt = (t, flight = FLIGHT_W) => flight.finals.findIndex((f) => t <= f + RULES_Y.roundS);
/** Is this Round W's log: enough records, one of them at its last record's time. */
export const isRoundW = (log) => log.recs >= BOUNDS_Y.minRecs && log.t.some((t) => Math.abs(t - BOUNDS_Y.lastT) < 5e-5);

const lastBefore = (log, t) => { let lo = 0, hi = log.t.length; while (lo < hi) { const m = (lo + hi) >> 1; if (log.t[m] <= t + 1e-6) lo = m + 1; else hi = m; } return lo - 1; };
/** One rest: the left flipper over the 2 s before the escape. { t, player, recs, read, up, angle, hold } */
export function restOf(log, holds, [t, , , player]) {
    const end = lastBefore(log, t - RULES_Y.roundS), from = lastBefore(log, t - RULES_Y.restS - 1e-5) + 1, recs = end - from + 1;
    if (recs < RULES_Y.restMinRecs) return { t, player, recs: Math.max(0, recs), read: false, up: null, angle: null, hold: null };
    let up = true; for (let i = from; i <= end; i++) if (!isUp("left", log.la[i])) { up = false; break; }
    return { t, player, recs, read: true, up, angle: log.la[end], hold: holds.find((h) => h.i0 <= end && end <= h.i1) || null };
}
/** One pulse (both flippers asked for, 200 ms): did the right come UP and the left stay where it was. */
export function pulseOf(log, [t, , , player]) {
    const at = lastBefore(log, t - RULES_Y.roundS), end = lastBefore(log, t + RULES_Y.pulseS + RULES_Y.roundS);
    if (at < 0 || end <= at || log.t[at] < t - RULES_Y.gapS) return { t, player, judged: false, why: "no records" };
    if (isUp("left", log.la[at])) return { t, player, judged: false, why: "the left was UP when it was sent" };
    let right = false, moved = 0;
    for (let i = at + 1; i <= end; i++) { if (isUp("right", log.ra[i])) right = true; moved = Math.max(moved, Math.abs(log.la[i] - log.la[at])); }
    const rightBefore = isUp("right", log.ra[at]), still = moved < RULES_Y.upWithin * (TABLE_VPX.left.start - TABLE_VPX.left.end);
    return { t, player, judged: true, rightBefore, right: right && !rightBefore, leftMoved: Math.round(moved * 100) / 100, held: right && !rightBefore && still };
}
const NR = "NOT READ", hm = (c) => (c ? "HELD" : "MISSED"), r3 = (v) => Math.round(v * 1000) / 1000;
/** The seven rows, from the log's columns (null: no log of Round W's). { rows, words, described } */
export function readingY(log, flight = FLIGHT_W) {
    const rows = [], row = (id, status, read) => rows.push({ id, status, read, forecast: FORECAST_Y[id] });
    if (!log || !isRoundW(log)) {
        row("Y0", "MISSED", log ? `a log with ${log.recs} records that is not Round W's` : "no log of Round W's in the temp folder");
        for (const id of ROW_IDS_Y.slice(1)) row(id, NR, "Y0 did not hold");
        return { rows, words: wordsY(rows), described: null };
    }
    row("Y0", "HELD", `${log.recs} records, one at t ${BOUNDS_Y.lastT}`);
    const L = holdsOf(log, "left"), R = holdsOf(log, "right"), who = (h) => flight.players[ballAt(h.t0, flight)] || null;
    const count = (hs, p) => hs.filter((h) => tooLong(h) && who(h) === p).length;
    const xl = count(L, "X"), xr = count(R, "X"), sl = count(L, "SCRIPTED");
    row("YL", hm(xl >= BOUNDS_Y.YL), `${xl} left holds of more than ${RULES_Y.tooLongS} s began in X's balls`);
    row("YR", xl < MIN_Y.YR ? NR : hm(xr <= BOUNDS_Y.YR * xl), `${xr} right ones against ${xl} left ones in X's balls`);
    row("YS", hm(sl <= BOUNDS_Y.YS), `${sl} left ones began in SCRIPTED's balls`);
    const rests = flight.escapes.map((e) => restOf(log, L, e)), read = rests.filter((r) => r.read), up = read.filter((r) => r.up).length;
    row("YE", read.length < MIN_Y.YE ? NR : hm(up >= BOUNDS_Y.YE), `the left UP through the 2 s before the escape at ${up} of ${read.length} rests read`);
    const none = read.filter((r) => r.player === "NONE"), before = none.filter((r) => r.hold && ballAt(r.hold.t0, flight) === ballAt(r.t, flight) - 1 && who(r.hold) === "X").length;
    row("YN", none.length < MIN_Y.YN ? NR : hm(before === none.length), `at ${before} of NONE's ${none.length} rests the left's hold began in the ball before, X's`);
    const pulses = flight.pulses.map((p) => pulseOf(log, p)), judged = pulses.filter((p) => p.judged), same = judged.filter((p) => p.held).length;
    row("YP", judged.length < MIN_Y.YP ? NR : hm(same >= BOUNDS_Y.YP * judged.length), `the right came UP and the left stayed at ${same} of ${judged.length} pulses judged (${pulses.length} sent)`);
    return { rows, words: wordsY(rows), described: describe(log, L, R, rests, pulses, flight) };
}
export const WORDS_Y = Object.freeze({
    gone: "ROUND W'S LOG IS GONE; NOTHING WAS READ",
    link: "ON VPX THE LEFT FLIPPER STOOD UP WHILE OUR LOOP WAS NOT HOLDING IT; X DID NOT PLAY WITH THE FLIPPERS IT ASKED FOR",
    other: "ON VPX A FLIPPER STOOD UP WHILE OUR LOOP WAS NOT HOLDING IT, BUT NOT AS THE LINK FAULT SAYS",
    no: "ON VPX THE LEFT FLIPPER DID NOT STAND UP LONGER THAN OUR LOOP ASKED; THE LINK FAULT DOES NOT EXPLAIN THE RESTS",
});
/** The one line, in the register's order. */
export function wordsY(rows) {
    const st = (id) => (rows.find((r) => r.id === id) || {}).status;
    if (st("Y0") !== "HELD") return WORDS_Y.gone;
    if (st("YL") !== "HELD") return WORDS_Y.no;
    return st("YR") === "HELD" ? WORDS_Y.link : WORDS_Y.other;
}
/** What the register reads and does not score. Shares are of a player's whole time (lane included), a hold's part in each ball counted to that ball's player. */
function describe(log, L, R, rests, pulses, flight) {
    const share = { NONE: [0, 0], SCRIPTED: [0, 0], X: [0, 0] }, total = { NONE: 0, SCRIPTED: 0, X: 0 };
    const start = log.t.length ? log.t[0] : 0, spans = flight.finals.map((f, i) => [i ? flight.finals[i - 1] : start, f, flight.players[i]]);
    for (const [a, b, p] of spans) { total[p] += b - a; [L, R].forEach((hs, s) => { for (const h of hs) if (tooLong(h)) share[p][s] += Math.max(0, Math.min(b, h.t1) - Math.max(a, h.t0)); }); }
    const longest = (hs) => r3(hs.reduce((m, h) => Math.max(m, h.t1 - h.t0), 0)), xs = L.filter((h) => tooLong(h) && flight.players[ballAt(h.t0, flight)] === "X");
    return {
        tooLongShare: Object.fromEntries(Object.keys(share).map((p) => [p, share[p].map((v) => r3(v / total[p]))])), longestS: [longest(L), longest(R)], holds: [L.length, R.length],
        tooLong: Object.fromEntries(Object.keys(share).map((p) => [p, [L, R].map((hs) => hs.filter((h) => tooLong(h) && flight.players[ballAt(h.t0, flight)] === p).length)])),
        rests: rests.map((r) => ({ t: r.t, player: r.player, recs: r.recs, angle: r.angle, up: r.up, heldForS: r.hold ? r3(r.t - r.hold.t0) : null })), pulses,
        xTooLong: xs.length, xEndWithBall: xs.filter((h) => Math.abs(h.t1 - flight.finals[ballAt(h.t0, flight)]) <= RULES_Y.endS).length, drainLines: log.drains, otherLines: log.other,
    };
}
/** Any other log of ours: how many holds were too long, by side only. */
export const otherLog = (log) => ({ recs: log.recs, tooLong: ["left", "right"].map((s) => holdsOf(log, s).filter(tooLong).length) });
/** The extract's lines: t, both angles, the lowest ball. */
export function* extractLines(log) {
    yield "t,left,right,x,y";
    const c = (v, d) => (v === null ? "" : String(Math.round(v * d) / d));
    for (let i = 0; i < log.t.length; i++) yield `${c(log.t[i], 1e4)},${c(log.la[i], 100)},${c(log.ra[i], 100)},${c(log.x[i], 10)},${c(log.y[i], 10)}`;
}

// ---- the model: a link that keeps only the newest datagram ----------------------------------------------------------------------------------------------------------------------------------------
/** What the flippers are told. step(want) -> what arrives: when both change in one decision the left's datagram, sent first, is lost with the chance pLost; the right's never is. */
export class NewestOnly {
    constructor(pLost, seed = 7) { this.pLost = pLost; this.s = seed; this.want = [false, false]; this.got = [false, false]; }
    rnd() { this.s = (this.s * 1664525 + 1013904223) >>> 0; return this.s / 4294967296; }
    step(want) {
        const d = [want[0] !== this.want[0], want[1] !== this.want[1]];
        this.want = [...want];
        if (d[0] && !(d[1] && this.rnd() < this.pLost)) this.got[0] = want[0];
        if (d[1]) this.got[1] = want[1];
        return this.got;
    }
}
export const pressesOf = (player, table, brainAct) => (player === "NONE" ? () => [false, false] : player === "SCRIPTED" ? scriptedOn(table) : (o) => { const a = brainAct(o); return [a[0] > 0, a[1] > 0]; });
/** The register's table: 120 balls of one player through the link, calibration tables 361 to 372, ten starts each. */
export function modelLine(player, pLost, brainAct) {
    const link = new NewestOnly(pLost); let play = 0, balls = 0, times = 0, held = 0;
    for (let k = 361; k <= 372; k++) {
        const table = makeVariantX(k), press = pressesOf(player, table, brainAct);
        for (let i = 0; i < 10; i++) {
            const s = new PinballSimX({ table, seed: 890001 + 100 * (k - 361) + i, strength: 0.5, timeLimit: 60 }), coil = new CoilRule(); let up = 0;
            link.want = [false, false]; link.got = [false, false];
            while (!s.done) {
                const g = link.step(coil.step(press(s.observe(), s), s.t));
                s.tick(g[0], g[1]);
                up = g[0] ? up + 1 / 60 : 0;
                if (up > RULES_Y.tooLongS) { held += 1 / 60; if (up - 1 / 60 <= RULES_Y.tooLongS) times++; }
            }
            play += s.play; balls++;
        }
    }
    return { player, pLost, balls, meanS: Math.round(100 * play / balls) / 100, times, share: r3(held / play) };
}
const f4 = (v) => String(Math.round(v * 1e4) / 1e4);
/**
 * A log in Round W's shape whose answer is known: its 120 balls with their players and final drains, a record every 10 ms, our simulator's play, the flippers told through the link (lost: every left
 * datagram sent beside a right one is lost). At Round W's rests the ball lies at the left base with nobody pressing; with lost, the left has been UP since before (for NONE's rests since the ball before).
 * Yields lines. It is made for the gates and says nothing about VPX.
 */
export function* modelLog({ lost, brainAct, flight = FLIGHT_W, fromS = 25, lastT = BOUNDS_Y.lastT, stepS = 0.01 }) {
    const link = new NewestOnly(lost ? 1 : 0), frac = [0, 0], forced = [];
    for (const [t, x, y, player] of flight.escapes) {
        const b = ballAt(t, flight), since = player === "NONE" ? flight.finals[b - 1] - 1 : t - 7;
        forced.push({ a: since, b: t + 0.9, left: lost ? true : null }, { a: t - 5.2, b: t + 0.02, ball: [x, y], want: [false, false] });
    }
    for (const [t] of flight.pulses) forced.push({ a: t - 1.5, b: t, want: [false, false], left: false }, { a: t, b: t + 0.2, want: [true, true] }, { a: t + 0.2, b: t + 0.5, want: [false, false] });
    const t0 = flight.finals[0] - fromS;
    yield `SWEKPROBE init t=${f4(t0)}`;
    let ball = 0, s = null, coil = new CoilRule(), press = null, simT = t0, waitTo = t0 + 1.5, made = 0, want = [false, false], near = [];
    for (let i = 0, t = t0; t < lastT; i++) {
        t = Math.min(lastT, t0 + i * stepS);
        if (ball < flight.finals.length && t > flight.finals[ball]) { yield `SWEKPROBE drain t=${f4(flight.finals[ball])}`; ball++; s = null; coil = new CoilRule(); waitTo = t + 1.5; simT = t; }
        if (i % 25 === 0) near = forced.filter((q) => q.a <= t + 0.3 && t - 0.3 < q.b);
        const now = near.filter((q) => q.a <= t && t < q.b), pin = now.find((q) => q.ball), say = now.find((q) => q.want), left = now.find((q) => typeof q.left === "boolean");
        if (!s && t >= waitTo && ball < flight.finals.length) {
            const table = makeVariantX(361 + made % 12); press = pressesOf(flight.players[ball], table, brainAct);
            s = new PinballSimX({ table, seed: 890001 + made++, strength: 0.5, timeLimit: 60 }); coil = new CoilRule(); simT = t;
        }
        if (!s) { want = say ? say.want : [false, false]; link.step(want); }
        while (s && simT <= t) { want = say ? say.want : coil.step(press(s.observe(), s), t); const g = link.step(want); s.tick(g[0], g[1]); simT += 1 / 60; if (s.done) { s = null; waitTo = t + 0.5; } }
        if (left) link.got[0] = left.left;
        for (const j of [0, 1]) frac[j] = Math.max(0, Math.min(1, frac[j] + (link.got[j] ? 1 : -1) * stepS / 0.05));
        const at = pin ? pin.ball : !s || s.inLane() ? [901, 1918] : toVpx(s.x, s.y);
        yield `SWEKPROBE rec t=${f4(t)} la=${f4(flipAngle("left", frac[0]))} ra=${f4(flipAngle("right", frac[1]))} n=1 x0=${f4(at[0])} y0=${f4(at[1])} vx0=0 vy0=0`;
    }
}
