// WebGLEngine/brain/flySurge.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flySurge-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md sections 33 to 40.
//
// A FLYING FLY THAT FOLLOWS A SMELL UP THE GARDEN'S WIND (stage 14b): the reflexes van Breugel and Dickinson (2014, doi 10.1016/j.cub.2013.12.023) found in flying flies, on 14a's body and behind 14a's eyes (brain/flyFlight.mjs).
//   * THE SMELL (createPlume): a snaking plume in closed form, a stand-in for a real one.
//   * THE FLY (createSurger): turns upwind and speeds up 190 ms after it meets the smell, casts across the wind 450 ms after it lost it. A guest of the garden's loop (brain/flyRainLife.mjs's setGuest).
//   * THE WAY ROUND (stage 14d, goRound): out to one side of what its eyes turned it from, up the wind, and back to where it last smelt anything. Ours, found by practice on one tree; not a published reflex.
//   * THE WAY BACK (stage 14e): a fly that went round something and whose casts meet nothing goes back down the wind, as a hawkmoth does (Willis and Arbas 1991, doi 10.1007/BF00197655); the numbers are ours.
//   * TURNING SOONER (stage 14f): a lower flow to turn at, and a step back before the way out. Both are ours.
//   * PAST IT (stage 14g): what its eyes turned it from lies down the wind, so it is past it, and goes up the wind and not round. Ours too.
//   * SEEING AHEAD (stage 14h, frontPairs): the same kind of motion detectors round the way it flies, where the flow's have none; it flies slowly while its eyes are off after a turn. The numbers are ours.
//   * LOOKING NEARER (stage 14i): it remembers the middle of where it smelt anything and not the last place, looks on that side first, and after a climb looks only once before it goes back down the wind. Ours.
// Places are in the wind's own frame: x cm downwind of the source, y across. Headings: 0 upwind, a quarter turn counterclockwise is towards +y. Units: cm, ticks of 10 ms, radians. Pure: no node import, no DOM, no Math.random.
"use strict";
import { hash3 } from "../world/rainGarden.mjs";
import { windShare } from "../world/swayTree.mjs";
import * as F from "./flyEyeView.mjs";
import * as L from "./flyFlight.mjs";

const DT = 0.01, TAU = 2 * Math.PI, QUARTER = Math.PI / 2, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** Section 33.2's fixed choices. */
export const SURGE = Object.freeze({
    wind: 0.5, high: 60,   // m/s at 2 m; cm, the source's height and the fly's
    waves: 24, slowest: 0.1, fastest: 10, gusts: 0.2, narrow: 1.5, spread: 0.05, faint: 0.005,   // Hz; the sideways speed's standard deviation, a share of the wind; cm at the source, and more for each cm downwind; the least it smells, a share of the strength at the source
    off: 150, aside: 40, cast: 25, surge: 40, turn: 10, hear: 19, wait: 45, leg: 10,   // cm downwind and to one side, where it begins; cm/s; ticks for 90 degrees; ticks from meeting the smell to the surge, and from losing it to the cast; cm, the first leg and what each next one is longer by
    aways: 60, up: 60, over: 30, brief: 10,   // section 35, the way round: cm across the wind, cm up it, and cm past the place it last smelt anything at; the hold after a turn by the eyes, for a fly that goes round
    legs: 5, down: 20,   // section 36, the way back: legs of a cast without the smell before it, and cm down the wind each time
    sooner: 8, off45: 15,   // section 37, turning sooner: the flow WARY turns at, and the first cm of its way out, across the wind, that go at 45 degrees down it
    clear: 45, behind: -0.1,   // section 38, past it: cm up the wind; what it was turned from is behind when the cosine of its direction to upwind is under this
    cone: 25, line: 4, askew: 0.6, across: 0.5, blind: 15, gain: 1,   // section 39, seeing ahead: degrees round the way it flies; what both halves together turn it at; radians a pair may point aside; it is no way up the wind when the cosine of its heading to upwind is under this; cm/s while its eyes are off after a turn, and cm/s more each tick after that
    seeks: 0.005, once: 1,   // section 40, looking nearer: the weight of each new tick in the smell in the running mean of where across the wind it was; the legs without the smell after a climb before it goes down the wind
    warns: 1.2,   // section 42, heeding: what both halves ahead together turn it at
    hold: 40, sees: 15, found: 5,   // ticks after a turn by the eyes in which the smell does not steer; cm
});
/** The five flies of section 33, section 34's KEEN (EAGER with SEES's help), and section 35's ROUND and FORGET (SEES that goes round what its eyes turn it from, and with no memory of where it smelt), and section 36's BACK (ROUND that goes back down the wind when its casts meet nothing) and section 37's WARY (BACK that turns sooner and backs off first) and section 38's PAST (WARY that knows when it is past) and section 39's AHEAD (PAST that sees what is dead ahead, and is slow while its eyes are off) and section 40's SEEK (AHEAD that looks for the smell where the middle of it was, and after a climb only once): the wait before a cast (ticks), whether it smells, and whether it goes to the source when near. */
export const NOSES = Object.freeze({
    LAG: Object.freeze({ wait: SURGE.wait, smells: true, sees: false }), EAGER: Object.freeze({ wait: 1, smells: true, sees: false }), NOCAST: Object.freeze({ wait: Infinity, smells: true, sees: false }),
    NOSMELL: Object.freeze({ wait: SURGE.wait, smells: false, sees: false }), SEES: Object.freeze({ wait: SURGE.wait, smells: true, sees: true }), KEEN: Object.freeze({ wait: 1, smells: true, sees: true }),
    ROUND: Object.freeze({ wait: SURGE.wait, smells: true, sees: true, round: true, recalls: true }), FORGET: Object.freeze({ wait: SURGE.wait, smells: true, sees: true, round: true, recalls: false }),
    BACK: Object.freeze({ wait: SURGE.wait, smells: true, sees: true, round: true, recalls: true, back: true }),
    WARY: Object.freeze({ wait: SURGE.wait, smells: true, sees: true, round: true, recalls: true, back: true, wary: true }),
    PAST: Object.freeze({ wait: SURGE.wait, smells: true, sees: true, round: true, recalls: true, back: true, wary: true, past: true }),
    AHEAD: Object.freeze({ wait: SURGE.wait, smells: true, sees: true, round: true, recalls: true, back: true, wary: true, past: true, ahead: true }),
    SEEK: Object.freeze({ wait: SURGE.wait, smells: true, sees: true, round: true, recalls: true, back: true, wary: true, past: true, ahead: true, seek: true }),
    HEED: Object.freeze({ wait: SURGE.wait, smells: true, sees: true, round: true, recalls: true, back: true, wary: true, past: true, ahead: true, seek: true, heed: true }),
});

/** The pairs of lenses round the way it flies, for flyFlight's createFlow: [the lens nearer to it, the one further out, 0 to the right of it or 1 to the left]. What spreads out from straight ahead counts up. */
export function frontPairs(eye, q = SURGE, e = L.FLIGHT) {
    const D = Math.PI / 180, n = eye.n, out = [], at = Array.from({ length: n }, (_, c) => { const { az, el } = F.azelOf(eye.dirs.subarray(3 * c, 3 * c + 3)), y = Math.cos(el * D) * Math.sin(az * D); return { off: Math.acos(Math.min(1, Math.cos(el * D) * Math.cos(az * D))) / D, way: Math.atan2(Math.sin(el * D), y), y }; });
    for (let c = 0; c < n; c++) {
        if (at[c].off > q.cone) continue; let best = Infinity, b = -1;
        for (let d = 0; d < n; d++) { const out1 = at[d].off - at[c].off; if (out1 < e.near || out1 > e.far) continue; const aside = wrap(at[d].way - at[c].way); if (Math.abs(aside) > q.askew) continue; const miss = Math.hypot(out1 - e.apart, (2 * aside * Math.sin(((at[c].off + at[d].off) / 2) * D)) / D); if (miss < best) { best = miss; b = d; } }
        if (best < e.off) out.push([c, b, at[c].y >= 0 ? 0 : 1]);
    }
    return out;
}

/**
 * A plume of a seed: { U (the wind at the source's height, cm/s), side(t) (the sideways speed of what leaves the source at t), middle(x, t) (cm across), at(x, y, t) (its strength, 1 at the source; none upwind of it) }.
 * What is x downwind at t left at t - x / U and has kept its sideways speed since.
 */
export function createPlume(seed, q = SURGE) {
    if (!(q.wind > 0)) throw new Error(`createPlume: wind ${q.wind} -- above 0 m/s: in still air there is no plume`);
    const U = 100 * q.wind * windShare(q.high), hz = [], size = [], phase = [], lo = Math.log(q.slowest), hi = Math.log(q.fastest); let sum = 0;
    for (let i = 0; i < q.waves; i++) { const f = Math.exp(lo + ((hi - lo) * (i + hash3(seed, i, 61))) / q.waves), n = (200 * f) / U, e = (17 * n) / Math.pow(1 + 9.5 * n, 5 / 3); hz.push(f); size.push(e); sum += e; phase.push(TAU * hash3(seed, i, 62)); }
    for (let i = 0; i < q.waves; i++) size[i] = Math.sqrt((2 * size[i]) / sum) * q.gusts * U;
    const side = (t) => { let s = 0; for (let i = 0; i < q.waves; i++) s += size[i] * Math.cos(TAU * hz[i] * t + phase[i]); return s; }, middle = (x, t) => (side(t - x / U) * x) / U;
    return { U, side, middle, at(x, y, t) { if (!(x > 0)) return 0; const w = q.narrow + q.spread * x, d = (y - middle(x, t)) / w; return (q.narrow / w) ** 2 * Math.exp(-0.5 * d * d); } };
}

/**
 * The fly: createSurger({ seed, toward: [x, z] (the way the wind blows, a unit vector), source: [x, z], nose, eye (the lenses, for a fly with its eyes open; null: shut), off, plume }) -> { S, step }, a guest for createRainLife.
 * S: k (ticks flown), x, y, th, v (cm/s), mode ("look", "surge", "cast", "see" or "round"), met (how often it met the smell), casts, found (the tick, or null), near (the least distance to the source), least (the least x), rounds (how often it set out to go round), downs (its legs down the wind), pasts (how often its eyes turned it from something it was past), turns [[k, by ("alarm", "flow", "front" or "smell"), x, y]].
 */
export function createSurger({ seed, toward, source = [0, 0], nose = "LAG", eye = null, off = SURGE.off, plume = null, q = SURGE, e = L.FLIGHT }) {
    const how = NOSES[nose]; if (!how) throw new Error(`createSurger: ${nose} -- ${Object.keys(NOSES).join(", ")}`); if (!toward || Math.abs(Math.hypot(toward[0], toward[1]) - 1) > 1e-9) throw new Error("createSurger: toward -- a unit vector [x, z]");
    const waits = how.wait === SURGE.wait ? q.wait : how.wait;   // EAGER's and NOCAST's own; the others wait as q says
    const r = (i) => hash3(seed, i, 1415), [tx, tz] = toward, first = r(1) < 0.5 ? -1 : 1, upwind = Math.atan2(tz, -tx), smell = plume || createPlume(seed, q), flow = eye ? L.createFlow(eye, e) : null, front = eye && how.ahead ? L.createFlow(eye, e, frontPairs(eye, q, e)) : null;
    const S = { k: 0, x: off, y: -first * q.aside, th: first * QUARTER, v: q.cast, mode: "look", met: 0, casts: 0, found: null, near: Infinity, least: off, rounds: 0, downs: 0, pasts: 0, turns: [] };
    let left = 0, each = 0, rest = 0, hold = 0, since = Infinity, heard = null, was = false, side = 0, gone = 0, leg = 0, seen = null, fore = null, pace = q.cast;
    let round = 0, up = false, run = 0, began = 0, last = null, home = false, legs = 0, down = false, past = false, few = q.legs;   // the way round: the side (0: none), out or up, cm of that leg, y where it began, y where it last smelt anything (SEEK: the running mean of it, section 40), whether this leg is the way back; legs of this cast done, and whether it is on one down the wind (section 36); whether it is past what turned it (section 38); legs without the smell before the next one down the wind
    const begin = (angle, ticks, by) => { left = ticks; each = angle / ticks; S.turns.push([S.k, by, Math.round(S.x), Math.round(S.y)]); };
    const face = (th) => { const d = wrap(th - S.th); if (Math.abs(d) > 1e-6) begin(d, Math.max(1, Math.round((q.turn * Math.abs(d)) / QUARTER)), "smell"); };
    // 14a's BOTH: an alarm first, then the flow, then what is dead ahead (section 39); true if it turned
    const look = (alarm) => {
        if (S.k < e.settle) return false; const from = S.th, more = seen && seen[1] > seen[0] ? "left" : "right", way = (s) => (s === "right" ? 1 : -1) * e.turn;
        if (alarm) begin(way(alarm === "both" ? more : alarm), e.alarmTicks, "alarm"); else if (seen && seen[0] + seen[1] > (how.wary ? q.sooner : e.threshold)) begin(way(seen[0] > seen[1] ? "right" : "left"), e.flowTicks, "flow"); else if (fore && fore[0] + fore[1] > (how.heed ? q.warns : q.line)) begin(way(fore[0] > fore[1] ? "right" : "left"), e.flowTicks, "front"); else return false; const ahead = S.turns[S.turns.length - 1][1] === "front";
        if (!how.round) { hold = q.hold; return true; }
        if (!round) { const y = Math.sin(S.th + each * left); round = Math.abs(y) > 0.3 ? Math.sign(y) : -first; began = S.y; S.rounds++; } past = !!how.past && (past || (ahead ? Math.cos(from) < q.across : Math.cos(from - (Math.sign(each) * Math.PI) / 4) < q.behind)); if (past) S.pasts++; up = past; run = 0; hold = ahead && past ? q.hold : q.brief; return true;
    };
    // section 35: out, up, and back to where it last smelt anything; nothing else steers it until then
    const goRound = () => {
        if (!up && run >= q.aways) { up = true; run = 0; }
        if (!(up && run >= (past ? q.clear : q.up + (how.wary ? q.off45 : 0)))) { S.mode = "round"; S.v = q.cast; face(up ? 0 : round * (how.wary && run < q.off45 ? 1.5 : 1) * QUARTER); return; }
        S.mode = "cast"; S.v = q.cast; S.casts++; gone = 0; heard = null; since = waits;
        if (how.seek) { const aim = (last ?? began) - S.y; side = Math.sign(aim) || -round; leg = Math.abs(aim) + q.over; home = true; } else if (how.recalls) { side = -round; leg = Math.max(0, (S.y - (last ?? began)) * round) + q.over; home = true; } else { side = r(100 + S.casts) < 0.5 ? -1 : 1; leg = q.leg; home = false; } few = how.seek && past ? q.once : q.legs; round = 0; legs = 0; down = false; past = false; face(side * QUARTER);
    };
    const steer = () => {
        if (round) { goRound(); return; }
        if (how.sees && S.met && Math.hypot(S.x, S.y) < q.sees) { S.mode = "see"; S.v = q.cast; face(Math.atan2(-S.y, S.x)); return; }
        if (heard !== null && S.k - heard >= q.hear) { heard = null; S.mode = "surge"; S.v = q.surge; face(0); }
        else if (S.mode === "surge" && since < waits) face(0);
        else if (S.mode !== "cast" && S.met && since >= waits && heard === null) { S.mode = "cast"; S.v = q.cast; S.casts++; side = r(100 + S.casts) < 0.5 ? -1 : 1; leg = q.leg; gone = 0; home = false; legs = 0; few = q.legs; down = false; face(side * QUARTER); }
        else if (S.mode === "cast" && down) { if (gone < q.down) { face(2 * QUARTER); return; } down = false; gone = 0; const over = (last ?? began) - S.y; side = Math.sign(over) || side; leg = Math.abs(over) + q.over; face(side * QUARTER); }
        else if (S.mode === "cast" && how.back && S.rounds && gone >= leg && ++legs >= few) { down = true; gone = 0; S.downs++; face(2 * QUARTER); }
        else if (S.mode === "cast") { if (gone >= leg) { gone = 0; side = -side; leg = home ? q.leg : leg + q.leg; home = false; } face(side * QUARTER); }
    };
    const pose = () => L.poseOf([source[0] + S.x * tx - S.y * tz, q.high, source[1] + S.x * tz + S.y * tx], upwind + S.th);
    return {
        S, plume: smell,
        step({ values = null, alarm = null, t }) {
            const on = how.smells && smell.at(S.x, S.y, t) > q.faint; if (on && !was) { heard = S.k; S.met++; } since = on ? 0 : since + 1; if (on) last = how.seek && last !== null ? last + q.seeks * (S.y - last) : S.y; was = on;
            if (left === 0) {
                if (flow) { if (rest === 0 && values) { seen = [...flow.step(values)]; if (front) fore = [...front.step(values)]; } else { seen = fore = null; flow.fresh(); if (front) front.fresh(); } }
                if (!(flow && look(alarm))) { if (rest > 0) rest--; if (hold > 0) hold--; else steer(); }
            }
            let turned = 0; if (left > 0) { turned = each; S.th += each; if (--left === 0) rest = e.rest; }
            pace = !how.ahead ? S.v : turned || rest > 0 ? Math.min(S.v, q.blind) : Math.min(S.v, pace + q.gain);   // cm/s now
            if (S.k > 0) { S.x -= Math.cos(S.th) * pace * DT; S.y += Math.sin(S.th) * pace * DT; if (S.mode === "cast" && left === 0) gone += pace * DT; if (round && left === 0) run += (up ? Math.cos(S.th) : Math.max(0, Math.sin(S.th) * round)) * pace * DT; }
            const d = Math.hypot(S.x, S.y); S.near = Math.min(S.near, d); S.least = Math.min(S.least, S.x); if (d < q.found && S.found === null) S.found = S.k; S.k++;
            return { P: pose(), turned };
        },
    };
}
