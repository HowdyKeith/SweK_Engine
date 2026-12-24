// WebGLEngine/brain/vpxLoopU.mjs -- UNNUMBERED (the version is chosen at ship time). ROUND U, the physics gap (brain/VPX_LOOP_U_WIP.md, registered at 638db74b1 before any of this code).
// PURE: it imports no Node built-in, starts nothing and opens nothing. The command is tools/ship/vpxLoopU.mjs; the gates are tools/ship/vpxLoopU-selfcheck.mjs (pure) and
// tools/ship/vpxLoopURun-selfcheck.mjs (the stand-in, and VPX where it is installed).
//
// What is Round Q's to T's is IMPORTED, unchanged. What is new here is what the register's section 1 changes, and nothing else:
//   * ONE YARDSTICK, BOTH SIDES: a sample is { t, x, y, n, inLane, lf, rf, seg } (seconds; our units; balls; that side's own lane rule; the flipper fractions; a segment id). The measures --
//     gravity, speed, the flipper hit, where the ball goes -- are ONE set of functions of a list of samples. VPX's samples come from `rec` lines (vpxSample), ours from our simulator (simSample).
//   * THE REFERENCE: SCRIPTED on round 12's audit tables 501..512, the first 10 balls of each, limit 60 s, plunger 0.5, sampled every 8 steps (referenceSamples).
//   * THE KICK CHECK MENDED: our script kicks only on an ask file whose DateLastModified it has not kicked on, and says whether the file was gone afterwards (`del=`).
//   * the rows U0 to UT and the words.
"use strict";
import { PLAYERS, PLAY, ALPHA, BOUNDS, Q1_WORDS, SIM_PIVOTS, lowestBall, inLane, toSim, flipFraction, mannWhitney, median } from "./vpxLoop.mjs";
import { parseOursLine } from "./vpxProbe.mjs";
import { patchLoopScriptS, recordOfS } from "./vpxLoopS.mjs";
import { KICK } from "./vpxLoopT.mjs";
import { PinballSimV, makeVariant, scriptedOn } from "./pinball/pinballVariant.mjs";
import { LANE_X as SIM_LANE_X } from "./pinball/pinballSim.mjs";

export const REGISTRATION_U = Object.freeze({ file: "brain/VPX_LOOP_U_WIP.md", commit: "638db74b1", sha256: "720d65d8db4a2330abb9820bc98f8e5c98d4d6798ed28f6a87cddbb97c83f3a2" });
/** Section 1's measures. Our units and seconds. */
export const MEASURE = Object.freeze({ windowS: 0.25, yLo: 10, yHi: 35, rms: 0.02, minWindowSamples: 5, speedBackS: 0.030, rise: 0.1, reach: 3.7, hitAfterS: 0.1, p: 0.9, field: Object.freeze({ x0: 0, x1: 20, y0: 0, y1: 40 }) });
/** Section 1's close-enough bands. */
export const BANDS = Object.freeze({ g: Object.freeze([20, 32]), ratio: Object.freeze([0.67, 1.5]), inside: 0.95 });
/** Section 1's reference: SCRIPTED on round 12's audit tables, the first 10 balls of each. */
export const REFERENCE = Object.freeze({ tables: Object.freeze([501, 512]), ballsPerTable: 10, seedBase: 1020001, seedPerTable: 100, timeLimit: 60, strength: 0.5 });
/** Section 1's mended kick: the loop deletes its own ask file this long after writing it; a kick answers an ask when it comes within this long after it. */
export const KICK_U = Object.freeze({ loopDeletesAfterMs: 3000, answerWithinS: 3 });
/** Section 2's minimums and forecasts. */
export const MIN_U = Object.freeze({ UK: 1, UG: 50, UV: 1000, UH: 30, UP: 1000 });
export const FORECAST_U = Object.freeze({ U0: 90, UK: 85, UN: 75, UG: 15, UV: 40, UH: 40, UP: 10, U1: Object.freeze({ LONGER: 2, CANNOT: 18, SHORTER: 80 }), UT: 85 });
export const ROW_IDS_U = Object.freeze(["U0", "UK", "UN", "UG", "UV", "UH", "UP", "U1", "UT"]);
export const GAP_NAMES = Object.freeze({ UG: "GRAVITY", UV: "SPEED", UH: "FLIPPER HIT", UP: "THE MAP" });

// ---- the samples ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** A `rec` record -> VPX's sample (the lowest ball through toSim; VPX's lane rule; Round Q's flipper fractions), seg given by the caller. */
export function vpxSample(rec, seg) {
    const b = lowestBall(rec.balls), lf = flipFraction("left", rec.la), rf = flipFraction("right", rec.ra);
    if (!b) return { t: rec.t, x: null, y: null, n: 0, inLane: false, lf, rf, seg };
    const [x, y] = toSim(b.x, b.y);
    return { t: rec.t, x, y, n: rec.balls.length, inLane: inLane(b), lf, rf, seg };
}
/** Our simulator -> our sample (its own lane rule; its own flipper fractions as observe() gives them). */
export function simSample(s, seg) { const o = s.observe(); return { t: s.t, x: s.x, y: s.y, n: s.done ? 0 : 1, inLane: s.x > SIM_LANE_X, lf: o[4], rf: o[5], seg }; }
/** In play: one ball, on the table, not in its lane. */
export const inPlay = (s) => s.n === 1 && s.x !== null && !s.inLane;

/** Builds VPX's segments: a new one when the number of balls changes or the caller says a new ball began. */
export class VpxSampler {
    constructor(max = 400000) { this.samples = []; this.seg = 0; this.lastN = null; this.max = max; this.dropped = 0; this.newBalls = 0; }
    newBall() { this.seg++; this.newBalls++; }
    push(rec) { const n = rec.balls.length; if (this.lastN !== null && n !== this.lastN) this.seg++; this.lastN = n; if (this.samples.length >= this.max) { this.dropped++; return; } this.samples.push(vpxSample(rec, this.seg)); }
}

/** SCRIPTED on the reference tables, every 8 steps: the samples, and the pivots per segment. */
export function referenceSamples(R = REFERENCE) {
    const samples = [], pivots = [];
    let seg = 0;
    for (let k = R.tables[0]; k <= R.tables[1]; k++) {
        const table = makeVariant(k), ctl = scriptedOn(table);
        for (let i = 0; i < R.ballsPerTable; i++) {
            const s = new PinballSimV({ table, seed: R.seedBase + R.seedPerTable * (k - R.tables[0]) + i, strength: R.strength, timeLimit: R.timeLimit });
            pivots[seg] = table.flippers.map((f) => ({ x: f.x, y: f.y }));
            samples.push(simSample(s, seg));
            while (!s.done) { const [l, r] = ctl(s.observe(), s); s.tick(l, r); samples.push(simSample(s, seg)); }
            seg++;
        }
    }
    return { samples, pivots };
}

// ---- the measures (one yardstick) -------------------------------------------------------------------------------------------------------------------------------------------------------------
const pct = (xs, p) => { if (!xs.length) return null; const s = xs.slice().sort((a, b) => a - b); return s[Math.max(0, Math.ceil(p * s.length) - 1)]; };
/** Speed from positions for every sample (Round Q's rule: the latest earlier sample in the same segment at least 30 ms back, with the same n); null where there is none. Also the velocity. */
export function speedsOf(samples) {
    const out = new Array(samples.length).fill(null);
    let segStart = 0;
    for (let i = 0; i < samples.length; i++) {
        const s = samples[i];
        if (i > 0 && samples[i - 1].seg !== s.seg) segStart = i;
        if (s.x === null) continue;
        for (let j = i - 1; j >= segStart; j--) {
            const h = samples[j];
            if (h.n !== s.n || h.x === null) break;
            const dt = s.t - h.t;
            if (dt >= MEASURE.speedBackS) { const vx = (s.x - h.x) / dt, vy = (s.y - h.y) / dt; out[i] = { v: Math.hypot(vx, vy), vx, vy }; break; }
        }
    }
    return out;
}
/** Gravity: back-to-back windows of 0.25 s in play with y in [10, 35]; y = a + b t + c t^2 by least squares; kept when the rms residual <= 0.02. { g (median of -2c), kept, windows }. */
export function gravityOf(samples) {
    const gs = [];
    let windows = 0, w = [];
    const close = () => {
        if (w.length >= MEASURE.minWindowSamples) {
            windows++;
            const tm = (w[0].t + w[w.length - 1].t) / 2;
            let S0 = 0, S1 = 0, S2 = 0, S3 = 0, S4 = 0, Y0 = 0, Y1 = 0, Y2 = 0;
            for (const s of w) { const u = s.t - tm, u2 = u * u; S0++; S1 += u; S2 += u2; S3 += u2 * u; S4 += u2 * u2; Y0 += s.y; Y1 += s.y * u; Y2 += s.y * u2; }
            const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
            const M = [[S0, S1, S2], [S1, S2, S3], [S2, S3, S4]], D = det(M);
            if (Math.abs(D) > 1e-18) {
                const a = det([[Y0, S1, S2], [Y1, S2, S3], [Y2, S3, S4]]) / D, b = det([[S0, Y0, S2], [S1, Y1, S3], [S2, Y2, S4]]) / D, c = det([[S0, S1, Y0], [S1, S2, Y1], [S2, S3, Y2]]) / D;
                let ss = 0; for (const s of w) { const u = s.t - tm, e = s.y - (a + b * u + c * u * u); ss += e * e; }
                if (Math.sqrt(ss / w.length) <= MEASURE.rms) gs.push(-2 * c);
            }
        }
        w = [];
    };
    for (let i = 0; i < samples.length; i++) {
        const s = samples[i], ok = inPlay(s) && s.y >= MEASURE.yLo && s.y <= MEASURE.yHi;
        if (!ok || (w.length && s.seg !== w[0].seg)) { w = []; if (!ok) continue; }
        w.push(s);
        if (s.t - w[0].t >= MEASURE.windowS - 1e-9) close();
    }
    return { g: gs.length ? median(gs) : null, kept: gs.length, windows };
}
/** Speed: over every sample in play with a speed: { median, p90, n }. */
export function speedOf(samples, sp = speedsOf(samples)) {
    const v = []; for (let i = 0; i < samples.length; i++) if (inPlay(samples[i]) && sp[i]) v.push(sp[i].v);
    return { median: v.length ? median(v) : null, p90: pct(v, MEASURE.p), n: v.length };
}
/** The flipper hit: a flipper's fraction rising through 0.1 with the ball in play within 3.7 of that flipper's pivot; the ball's speed 100 ms later (same segment, in play). pivotsOf(seg) -> [left, right]. */
export function hitsOf(samples, pivotsOf, sp = speedsOf(samples)) {
    const reads = [];
    let events = 0;
    for (let i = 1; i < samples.length; i++) {
        const s = samples[i], p = samples[i - 1];
        if (p.seg !== s.seg || !inPlay(s)) continue;
        const pv = pivotsOf(s.seg);
        for (const side of [0, 1]) {
            const a = side === 0 ? p.lf : p.rf, b = side === 0 ? s.lf : s.rf;
            if (!(a < MEASURE.rise && b >= MEASURE.rise)) continue;
            if (Math.hypot(s.x - pv[side].x, s.y - pv[side].y) > MEASURE.reach) continue;
            events++;
            for (let j = i + 1; j < samples.length && samples[j].seg === s.seg; j++) {
                if (samples[j].t - s.t >= MEASURE.hitAfterS - 1e-9) { if (inPlay(samples[j]) && sp[j]) reads.push(sp[j].v); break; }
            }
        }
    }
    return { median: reads.length ? median(reads) : null, n: reads.length, events };
}
/** Where the ball goes: the share in play inside our playfield, above y 40, right of x 20; the ranges of the brain's six inputs. */
export function placeOf(samples, sp = speedsOf(samples)) {
    const F = MEASURE.field;
    let n = 0, inside = 0, above = 0, right = 0;
    const lo = Array(6).fill(Infinity), hi = Array(6).fill(-Infinity);
    for (let i = 0; i < samples.length; i++) {
        const s = samples[i]; if (!inPlay(s)) continue;
        n++;
        if (s.x >= F.x0 && s.x <= F.x1 && s.y >= F.y0 && s.y <= F.y1) inside++;
        if (s.y > F.y1) above++;
        if (s.x > F.x1) right++;
        const o = [s.x / 10 - 1, s.y / 20 - 1, sp[i] ? sp[i].vx / 40 : 0, sp[i] ? sp[i].vy / 40 : 0, s.lf, s.rf];
        o.forEach((v, k) => { if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; });
    }
    const r4 = (v) => (Number.isFinite(v) ? Math.round(v * 1e4) / 1e4 : null);
    return { n, inside: n ? inside / n : null, above: n ? above / n : null, right: n ? right / n : null, ranges: lo.map((v, k) => [r4(v), r4(hi[k])]) };
}
/** All four measures on one list of samples. */
export function measure(samples, pivotsOf) {
    const sp = speedsOf(samples), r4 = (v) => (Number.isFinite(v) ? Math.round(v * 1e4) / 1e4 : null);
    const g = gravityOf(samples), v = speedOf(samples, sp), h = hitsOf(samples, pivotsOf, sp), p = placeOf(samples, sp);
    return { gravity: { g: r4(g.g), kept: g.kept, windows: g.windows }, speed: { median: r4(v.median), p90: r4(v.p90), n: v.n }, hit: { median: r4(h.median), n: h.n, events: h.events },
        place: { n: p.n, inside: r4(p.inside), above: r4(p.above), right: r4(p.right), ranges: p.ranges }, samples: samples.length };
}
/** VPX's pivots, the same for every segment (Round Q's map puts them on ours by construction). */
export const vpxPivots = () => [SIM_PIVOTS.left, SIM_PIVOTS.right];
/** The reference's four measures (deterministic; the registered reference is worked out once a process and handed out as a fresh copy). */
let refCache = null;
export function referenceMeasures(R = REFERENCE) {
    if (R === REFERENCE && refCache) return JSON.parse(refCache);
    const { samples, pivots } = referenceSamples(R), m = measure(samples, (seg) => pivots[seg]);
    if (R === REFERENCE) refCache = JSON.stringify(m);
    return m;
}

// ---- our script: Round S's copy, and the MENDED kick check -----------------------------------------------------------------------------------------------------------------------------------------
const q = (s) => String(s).replace(/"/g, '""');
/** The kick check, VBScript, ASCII: once a second it looks for the ask file; it kicks (the table's own Gate_Hit) only when the file's DateLastModified is not the one it last kicked on;
 *  it tries to delete the file and writes `kick t=... ok=... del=` (del=1 when the file is gone afterwards). With no stamp it does not kick. */
export function kickCodeU({ askFile }) {
    if (/[\r\n]/.test(askFile) || /[^\x20-\x7E]/.test(askFile)) throw new Error("vpxLoopU: the ask file path must be printable ASCII on one line");
    const a = q(askFile);
    return [
        "' ---- SweK loop, round U (ours): the kick check mended -- one kick per ask, by the ask file's stamp; it calls the table's own Gate_Hit ----",
        "Dim SwekNextAsk, SwekLastStamp",
        "Sub SwekKickCheck()",
        "    Dim ok, del, stamp",
        "    If IsEmpty(SwekNextAsk) Then SwekNextAsk = 0",
        `    If Timer < SwekNextAsk And SwekNextAsk - Timer < ${KICK.checkEveryS * 2} Then Exit Sub`,
        `    SwekNextAsk = Timer + ${KICK.checkEveryS}`,
        "    On Error Resume Next",
        "    If IsEmpty(SwekFso) Then Set SwekFso = CreateObject(\"Scripting.FileSystemObject\")",
        `    If Not SwekFso.FileExists("${a}") Then`,
        "        Err.Clear",
        "        On Error Goto 0",
        "        Exit Sub",
        "    End If",
        "    stamp = \"\"",
        `    stamp = CStr(SwekFso.GetFile("${a}").DateLastModified)`,
        "    If Err.Number <> 0 Then stamp = \"\"",
        "    Err.Clear",
        "    If stamp = \"\" Or stamp = SwekLastStamp Then",
        "        On Error Goto 0",
        "        Exit Sub",
        "    End If",
        "    SwekLastStamp = stamp",
        `    SwekFso.DeleteFile "${a}"`,
        "    Err.Clear",
        "    ok = 1",
        "    Gate_Hit",
        "    If Err.Number <> 0 Then ok = 0",
        "    Err.Clear",
        "    del = 1",
        `    If SwekFso.FileExists("${a}") Then del = 0`,
        "    Err.Clear",
        "    On Error Goto 0",
        "    SwekOut \"kick t=\" & SwekF(Timer) & \" ok=\" & ok & \" del=\" & del",
        "End Sub",
        "",
    ].join("\r\n");
}
/** Round S's patch, then the kick check called right after the SwekTick call and the mended sub appended. { text, hooked, why }. */
export function patchLoopScriptU(scriptText, { logFile, askFile }) {
    const p = patchLoopScriptS(scriptText, { logFile });
    if (p.why) return p;
    const eol = p.text.includes("\r\n") ? "\r\n" : "\n", call = eol + "    SwekTick" + eol;
    const at = p.text.indexOf(call);
    if (at < 0 || p.text.indexOf(call, at + 1) >= 0) return { ...p, why: "the SwekTick call not found once in the patched text" };
    const text = p.text.slice(0, at) + call + "    SwekKickCheck" + eol + p.text.slice(at + call.length);
    return { ...p, text: text + (text.endsWith(eol) ? "" : eol) + kickCodeU({ askFile }).replace(/\r\n/g, eol) };
}
/** A parsed line -> Round S's record, or { kind: "kick", t, ok: 1 | 0 | null, del: 1 | 0 | null }. */
export function recordOfU(p) {
    const bit = (v) => (v === 1 || v === 0 ? v : null);
    if (p && p.kind === "kick") return Number.isFinite(p.t) ? { kind: "kick", t: p.t, ok: bit(p.ok), del: bit(p.del) } : null;
    return recordOfS(p);
}
export const lineRecordU = (line) => recordOfU(parseOursLine(line));

/** UK's read: each kick is matched to the latest ask at or before it; it answers it when it comes within 3 s. { answered, unanswered, twice, ok } */
export function kicksAgainstAsks(asks, kicks) {
    const used = new Map(); let unanswered = 0, twice = 0;
    for (const k of kicks) {
        let a = null; for (const x of asks) if (x.t <= k.t + 1e-9) a = x;
        if (!a || k.t - a.t > KICK_U.answerWithinS) { unanswered++; continue; }
        if (used.has(a)) twice++; else used.set(a, k);
    }
    return { answered: used.size, unanswered, twice, ok: unanswered === 0 && twice === 0 };
}

// ---- the rows ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const inBand = (v, [lo, hi]) => Number.isFinite(v) && v >= lo && v <= hi;
const ratio = (a, b) => (Number.isFinite(a) && Number.isFinite(b) && b > 0 ? a / b : null);
/** rec: Round T's record with asks, kicks, measures (VPX's) and reference (ours). The rows U0 to UT. */
export function scoreRowsU(rec, B = BOUNDS) {
    const rows = [], row = (id, status, read, extra = {}) => rows.push({ id, status, read, forecast: FORECAST_U[id], ...extra });
    const awake = !!rec.startup && Number.isFinite(rec.startup.unpauseMs) && Number.isFinite(rec.startup.startupDoneMs) && rec.startup.unpauseMs >= rec.startup.startupDoneMs && rec.startup.unpauseMs <= B.unpauseS * 1000;
    const tickMed = median(rec.tickGapsMs || []);
    const u0 = awake && Number.isFinite(tickMed) && tickMed <= B.medianTickMs;
    row("U0", u0 ? "HELD" : "MISSED", `unpause ${rec.startup && Number.isFinite(rec.startup.unpauseMs) ? (rec.startup.unpauseMs / 1000).toFixed(1) + " s" : "never"}; median tick ${Number.isFinite(tickMed) ? tickMed.toFixed(1) + " ms" : "none"}`);
    const rest = ["UK", "UN", "UG", "UV", "UH", "UP", "U1"];
    if (!u0) { for (const id of rest) row(id, "NOT READ", "U0 missed"); }
    else {
        const asks = rec.asks || [], kicks = rec.kicks || [], m = kicksAgainstAsks(asks, kicks), dels = kicks.map((k) => k.del);
        row("UK", asks.length < MIN_U.UK ? "NOT READ" : m.ok ? "HELD" : "MISSED", `asks ${asks.length}, kicks ${kicks.length} (answering ${m.answered}, a second kick on one ask ${m.twice}, answering none ${m.unanswered}); del=1 ${dels.filter((d) => d === 1).length}, del=0 ${dels.filter((d) => d === 0).length} (minimum ${MIN_U.UK} ask)`);
        const counted = (rec.balls || []).filter((b) => b.end === "drain" || b.end === "limit");
        const by = Object.fromEntries(PLAYERS.map((p) => [p, counted.filter((b) => b.player === p).map((b) => b.inPlayS)]));
        const nMin = Math.min(...PLAYERS.map((p) => by[p].length));
        row("UN", nMin >= PLAY.minPerPlayer ? "HELD" : "MISSED", PLAYERS.map((p) => `${p} ${by[p].length}`).join(", "));
        const M = rec.measures, F = rec.reference;
        if (!M || !F) { for (const id of ["UG", "UV", "UH", "UP"]) row(id, "NOT READ", "no measures"); }
        else {
            const g = M.gravity.g;
            row("UG", M.gravity.kept < MIN_U.UG ? "NOT READ" : inBand(g, BANDS.g) ? "HELD" : "MISSED", `VPX ${Number.isFinite(g) ? g.toFixed(2) : "none"} units/s^2 from ${M.gravity.kept} of ${M.gravity.windows} windows (ours ${Number.isFinite(F.gravity.g) ? F.gravity.g.toFixed(2) : "none"}); band ${BANDS.g[0]} to ${BANDS.g[1]} (minimum ${MIN_U.UG} windows)`);
            const r50 = ratio(M.speed.median, F.speed.median), r90 = ratio(M.speed.p90, F.speed.p90);
            row("UV", M.speed.n < MIN_U.UV || r50 === null || r90 === null ? "NOT READ" : inBand(r50, BANDS.ratio) && inBand(r90, BANDS.ratio) ? "HELD" : "MISSED", `median VPX ${M.speed.median} / ours ${F.speed.median} = ${r50 === null ? "none" : r50.toFixed(3)}; 90th percentile VPX ${M.speed.p90} / ours ${F.speed.p90} = ${r90 === null ? "none" : r90.toFixed(3)}; ${M.speed.n} samples (minimum ${MIN_U.UV}); band ${BANDS.ratio[0]} to ${BANDS.ratio[1]}`);
            const rh = ratio(M.hit.median, F.hit.median);
            row("UH", M.hit.n < MIN_U.UH || rh === null ? "NOT READ" : inBand(rh, BANDS.ratio) ? "HELD" : "MISSED", `after-hit speed VPX ${M.hit.median} / ours ${F.hit.median} = ${rh === null ? "none" : rh.toFixed(3)}; ${M.hit.n} hits read of ${M.hit.events} (minimum ${MIN_U.UH}); band ${BANDS.ratio[0]} to ${BANDS.ratio[1]}`);
            row("UP", M.place.n < MIN_U.UP ? "NOT READ" : Number.isFinite(M.place.inside) && M.place.inside >= BANDS.inside ? "HELD" : "MISSED", `${Number.isFinite(M.place.inside) ? (100 * M.place.inside).toFixed(1) : "?"} percent of ${M.place.n} samples in play inside our playfield (above y 40 ${Number.isFinite(M.place.above) ? (100 * M.place.above).toFixed(1) : "?"}, right of x 20 ${Number.isFinite(M.place.right) ? (100 * M.place.right).toFixed(1) : "?"}); at least ${100 * BANDS.inside} (minimum ${MIN_U.UP} samples)`);
        }
        if (nMin < PLAY.minPerPlayer) row("U1", "NOT READ", "UN missed");
        else {
            const q1 = mannWhitney(by.L600, by.SCRIPTED), word = q1.p < ALPHA ? (q1.direction === "A" ? "LONGER" : "SHORTER") : "CANNOT";
            row("U1", word, `L600 against SCRIPTED p ${q1.p.toExponential(3)} (${q1.method}), mean ranks ${q1.meanRankA.toFixed(1)} / ${q1.meanRankB.toFixed(1)}; medians ${PLAYERS.map((p) => `${p} ${median(by[p]).toFixed(2)} s`).join(", ")}`, { word });
        }
    }
    row("UT", Number.isFinite(rec.jobSeconds) && rec.jobSeconds <= B.jobS ? "HELD" : "MISSED", `${Number.isFinite(rec.jobSeconds) ? rec.jobSeconds.toFixed(0) : "?"} s against ${B.jobS}`);
    return rows;
}
export function wordsU(rows) {
    const get = (id) => rows.find((r) => r.id === id) || {};
    if (get("U0").status !== "HELD") return "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE";
    const ids = ["UG", "UV", "UH", "UP"], missed = ids.filter((id) => get(id).status === "MISSED"), unread = ids.filter((id) => get(id).status === "NOT READ");
    const head = missed.length ? `THE GAP IS IN: ${missed.map((id) => GAP_NAMES[id]).join(", ")}` : "NO GAP FOUND IN GRAVITY, SPEED, FLIPPER HIT OR THE MAP";
    return head + (unread.length ? ` (NOT READ: ${unread.map((id) => GAP_NAMES[id]).join(", ")})` : "");
}
export { Q1_WORDS };
