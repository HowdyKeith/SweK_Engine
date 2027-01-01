// WebGLEngine/brain/flyCatchGame.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// CATCH THE FLY YOURSELF: YOU ARE THE STRIKE (Keith, 2026-12-25). The game behind catch-the-fly.html. A fly sits on a table; your hand is the disc that every strike of the escape rounds was, 0.6 cells in
// radius; and the fly is one of round 38's (brain/flyEscapeJump.mjs's open-eyed set), from the weights the round committed. Nothing here trains and nothing here measures.
//
// WHAT IS THE SCENE'S (brain/rl/escapeEnv.mjs) AND HELD TO IT BY THE GATE: what the fly is told each tick (that something is there, twice the angle it fills, and twenty times what that angle grew in the tick,
// through 20 percent noise), the order of a tick (the fly answers, then the hand moves, then the catch), a catch at 0.7 cells, and a jump that keeps the fly out of reach for eight ticks.
// WHAT IS THE GAME'S: the hand goes where you point it, at most TOP cells a tick, and it may stop, turn or wait, which no strike does; the fly comes down somewhere else, and not where the hand is; a fly that is
// away sees nothing; a caught one makes room for another. A hand that would pass within a catch during a tick catches, as a strike ends on the fly.
//
//   BOARD { w, h }, TICK_MS, TOP, HAND, CATCH, AWAY, BANDS
//   FLIES, FILES                         the flies to choose from (id, short, label, set: whose scene of brain/flyEscapeJump.mjs they learned in); the results files their weights are in
//   actFor(id, files)                    a fly's act; `files` is a Map from a file to its records. act.stops says its eye stops at 29 degrees, and the table tells it so
//   class Table({ act, rnd })              hand: [x, z] | null; fly: { x, z, away, heading, caught }; told: [there, size, rate]
//     point(x, z), lift()                  where the hand is to go; the hand is taken off the table
//     tick()                               one tick: null, or { what: "jumped" | "caught", dist, speed, band }
//   bandOf(speed)                          0 creeping, 1 as the flies learned, 2 faster
//   saidLines(), hintFor(id)              what the page says of the game, and of how to beat each fly
//   tallyOf(events)                        per band { caught, away }
//   mulberry(seed)                         the game's random numbers
// Pure: no DOM, no I/O, no clock, no Math.random.
"use strict";
import { BIRD_RADIUS, BIRD_SPEED, CATCH, AWAY, RATE_NOISE } from "./rl/escapeEnv.mjs";
import { SETS, circuitAct, modelAct } from "./flyEscapeJump.mjs";

export { CATCH, AWAY };
export const BOARD = Object.freeze({ w: 16, h: 10 }), TICK_MS = 50, TOP = 1.2, HAND = BIRD_RADIUS, LEARNED = BIRD_SPEED, REST = 24, CREEP = 0.15, EDGE = 1.5, FAR = 5, NEARBY = 3;
/** A hand's speed in cells a tick, against what the flies learned on. */
export const BANDS = Object.freeze(["creeping", "at the speeds the flies learned on", "faster than that"]), bandOf = (v) => (v < LEARNED[0] ? 0 : v <= LEARNED[1] ? 1 : 2);
/** Round 38's three, and since 2027-01-01 a fourth: round 36's trained fly of the same draw, whose eye stops at 29 degrees. None of the strikes of escape rounds 39 and 41 caught it.
 *  The same day a fifth: the published model at the two numbers escape round 40 chose for slow strikes and fast ones alike. None of round 42's thirteen kinds of strike caught it.
 *  And a sixth: escape round 43's fly, the same circuit as the trained ones, which practised on hands that creep, stop and dash. It is draw 1's, the one of median score, by the rule that round set before its run; its one record
 *  is copied from the round's file (1.6 MB) into a small one, so the page need not load the rest. */
const ALL = Object.freeze([...SETS.open.flies.map((f) => ({ ...f, set: "open" })), { ...SETS.held.flies[0], id: "early", short: "the early one", label: "trained, with an eye that stops at 29 degrees (round 36): hard to catch", set: "held" }, { id: "wide", short: "the wary model", label: "the wary model: the same formula, set for slow strikes and fast ones alike (round 40): very hard to catch", set: "open", model: { volts: 1.5, tick: 0.04 } },
    { id: "learned", short: "the wary fly", label: "the wary fly: learned by practice with hands that creep, stop and dash (round 43): the hardest to catch", set: "open", file: "brain/flyEscapeWaryPage.jsonl", late: 0, draw: 1, pick: (R, k) => R.find((r) => r.kind === "finer" && r.k === k)?.weights }].map(Object.freeze));
export const DRAW = SETS.open.draw, FLIES = ALL.map(({ id, short, label, set }) => Object.freeze({ id, short, label, set })), FILES = Object.freeze([...new Set(ALL.map((f) => f.file).filter(Boolean))]);
export function actFor(id, files) {
    const f = ALL.find((x) => x.id === id); if (!f) throw new Error(`flyCatchGame.actFor: no fly ${id} (the flies are ${FLIES.map((x) => x.id).join(", ")})`);
    if (f.model) return modelAct(f.model.volts, f.model.tick);
    const k = f.draw ?? DRAW, w = f.pick(files?.get(f.file) || [], k); if (!w) throw new Error(`flyCatchGame.actFor: ${f.file} holds no ${id} fly of draw ${k}`);
    return Object.assign(circuitAct(w, f.late), { stops: SETS[f.set].stops });
}
export function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), off = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export class Table {
    constructor({ act, rnd = mulberry(1), at = null } = {}) {
        this.act = act; this.rnd = rnd; this.t = 0; this.hand = null; this.want = null; this.trail = []; this.said = null; this.told = [0, 0, 0]; this._was = null;
        const p = at || this._spot(); this.fly = { x: p[0], z: p[1], from: p, to: p, away: 0, heading: rnd() * 2 * Math.PI, caught: 0 };
    }
    /** A place on the table FAR from the hand and away from where the fly is; the farthest of the tries if none is. */
    _spot() {
        const here = this.fly ? [this.fly.x, this.fly.z] : null; let best = null, most = -1;
        for (let n = 0; n < 40; n++) {
            const p = [EDGE + this.rnd() * (BOARD.w - 2 * EDGE), EDGE + this.rnd() * (BOARD.h - 2 * EDGE)], d = Math.min(this.hand ? off(p, this.hand) / FAR : 9, here ? off(p, here) / NEARBY : 9);
            if (d >= 1) return p; if (d > most) { most = d; best = p; }
        }
        return best;
    }
    /** The hand comes on over the nearest edge, so it can never be put down on the fly. */
    point(x, z) {
        this.want = [clamp(x, 0, BOARD.w), clamp(z, 0, BOARD.h)]; if (this.hand) return;
        const [a, b] = this.want, d = [a, BOARD.w - a, b, BOARD.h - b], i = d.indexOf(Math.min(...d)); this.hand = i === 0 ? [0, b] : i === 1 ? [BOARD.w, b] : i === 2 ? [a, 0] : [a, BOARD.h]; this.trail = [];
    }
    lift() { this.hand = this.want = this._was = null; this.trail = []; this.told = [0, 0, 0]; }
    /** What the fly is told: the scene's own sums. An eye that stops says 1 at most, of the size and of the growth. */
    _look() {
        if (!this.hand || this.fly.away || this.fly.caught) { this._was = null; this.told = [0, 0, 0]; return; }
        const size = 2 * Math.atan(BIRD_RADIUS / Math.max(off(this.hand, [this.fly.x, this.fly.z]), 1e-6)), seen = this._was === null ? 0 : (size - this._was) * 20 * (1 + RATE_NOISE * (this.rnd() * 2 - 1));
        const top = this.act.stops ? 1 : Infinity; this._was = size; this.told = [1, Math.min(size * 2, top), clamp(seen, -top, top)];
    }
    speed() { const v = this.trail; return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; }
    tick() {
        const f = this.fly, o = new Float32Array(14); this.t++; let event = null;
        // asked every tick, as in the scene: a fly in the air is told that nothing is there, and that is when the model forgets the last strike
        o[0] = this.told[0]; o[1] = this.told[1]; o[2] = this.told[2]; o[9] = 1; o[10] = 1; const jump = this.act(o)[0] > 0 && this.told[0] > 0; this.said = this.act.said ?? null;
        if (f.caught) { if (++f.caught > REST) { const p = this._spot(); Object.assign(f, { x: p[0], z: p[1], from: p, to: p, away: 0, caught: 0, heading: this.rnd() * 2 * Math.PI }); } }
        else if (f.away) {
            const u = f.away / AWAY; f.x = f.from[0] + (f.to[0] - f.from[0]) * u; f.z = f.from[1] + (f.to[1] - f.from[1]) * u;
            if (f.away < AWAY) f.away++; else if (this.hand && off(this.hand, f.to) < NEARBY) { f.from = f.to; f.to = this._spot(); f.away = 1; f.heading = Math.atan2(f.to[1] - f.z, f.to[0] - f.x); } else f.away = 0;
        } else if (jump) { const v = this.speed(); event = { what: "jumped", dist: off(this.hand, [f.x, f.z]), speed: v, band: bandOf(v) }; f.from = [f.x, f.z]; f.to = this._spot(); f.away = 1; f.heading = Math.atan2(f.to[1] - f.z, f.to[0] - f.x); }
        if (this.hand) {
            const [x, z] = this.hand, dx = this.want[0] - x, dz = this.want[1] - z, d = Math.hypot(dx, dz), go = Math.min(d, TOP), ux = d ? dx / d : 0, uz = d ? dz / d : 0; let gone = go;
            if (!f.away && !f.caught) {   // the nearest it comes to the fly on this tick's way
                const along = clamp((f.x - x) * ux + (f.z - z) * uz, 0, go), p = [x + ux * along, z + uz * along], dist = off(p, [f.x, f.z]);
                if (dist < CATCH) { gone = along; const v = (this.speed() * this.trail.length + go) / (this.trail.length + 1); event = { what: "caught", dist, speed: v, band: bandOf(v) }; f.caught = 1; }
            }
            this.hand = [x + ux * gone, z + uz * gone]; this.trail.push(go); if (this.trail.length > 4) this.trail.shift();
        }
        this._look(); return event;
    }
}
export function tallyOf(events) { const t = BANDS.map(() => ({ caught: 0, away: 0 })); for (const e of events) t[e.band][e.what === "caught" ? "caught" : "away"]++; return t; }
/** What the page says of the game. */
export const saidLines = () => [
    `The fly feeds and watches. Twenty times a second it is told two numbers about your hand, how big it looks and how fast that grows, and its own circuit says stay or jump. A jump keeps it in the air for ${AWAY} ticks. Get within ${CATCH} cells while it sits, and you have it.`,
    `Your hand is the strike of the escape rounds: a disc of the same size, in a slowed-down scene. The first four flies learned, or were set, on strikes that came straight at them at ${LEARNED[0]} to ${LEARNED[1]} cells a tick, the middle part of the meter; the wary model was set for slower and faster ones too. None of the five met a hand that stopped, turned or waited, and you can do all of that. Only the last, the wary fly, practised on hands that creep, stop and dash.`,
    "The four trained flies are the same small network of 42 cells, wired as the fruit fly's Giant Fiber circuit, with different weights. One of them, the early one, has an eye that stops at 29 degrees, when your hand is about two and a third cells off, so it learned not to wait for more. The two models are one published formula for that circuit with different numbers; the wary one's were chosen so that slow strikes and fast ones both miss it. None of them learns from you, and none of this is a fly's nervous system at work.",
];
/** How each fly is beaten: escape round 39 flew the first four (draw 36) against strikes that come straight in at one speed, round 41 against strikes that creep at 0.3, stand and dash. The last trick was read in the
 *  game, 300 goes a fly (the gate plays them again): the nearer a slow creep gets, the surer the dash, but the model has jumped by 1.6 cells. */
const POUNCE = `Or creep to within about 1.8 cells and then go flat out: your hand covers ${TOP} cells in a tick, so it is there before the fly has looked again. That works on all but the early one and the two wary ones.`;
export const hintFor = (id) => ({
    trained: `Creep. In escape round 39 a strike that came straight in at 0.15 cells a tick caught this fly 807 times out of 985. At 0.3 it was once in 2165, and faster ones never did. It goes by how fast you grow, and a creeping hand hardly grows. ${POUNCE}`,
    shown: `This one is hard. In escape round 39 none of 13501 strikes that came straight in at a steady speed caught it, slow or fast. So do what no strike does. ${POUNCE.replace("Or creep", "Creep")}`,
    model: `Go flat out. In escape round 39 a strike at 1.2 cells a tick caught it 1835 times out of 2746, and slower ones never did. It waits until you look big, and a fast hand is there by then. ${POUNCE} With this one go no nearer before you dash: by 1.6 cells it has jumped.`,
    early: `Hard. In escape round 39 none of 14203 strikes that came straight in at a steady speed caught it, and in round 41 none of 2238 that crept in, stopped and dashed. It jumps early, and the faster you come the earlier. So come slower than any strike did: from about 4 cells off, one cell a second and no more, to about 1.8 cells. Then go flat out. In 300 goes that caught it 285 times, and the three before it in the list every time. The arrow keys creep three times as fast, which is too fast here: use the mouse.`,
    wide: `Very hard. In escape round 42 none of 3885 strikes caught it: straight in, creeping, stopping, dashing. In this game none of 20 ways of leading a hand about the table did either, 300 goes each. It goes by how big you look, and it leaves before a dash can reach it. So do not let it see you coming. Take your hand off the table and wait until the fly sits within 3 cells of an edge (your hand's ring is 1.2 cells across), about three of its jumps in five. Then come in over that edge, straight at it and flat out: your hand is there before the fly has answered its first look. That caught it every time from 3 cells or less, and never from more than 3.1. If it sits farther in, scare it and leave again. This works on the four before it in the list too, more often than not.`,
    learned: `The hardest of the six. In escape round 43 none of 3874 strikes caught it: straight in, creeping, stopping, dashing. In this game none of 20 ways of leading a hand about the table did either, 300 goes each. It had to learn what the wary model was given, and it learned to leave early. The one way is again not to let it see you coming, and here you must be closer: take your hand off the table, wait until the fly sits within 1.8 cells of an edge, about one of its jumps in five, and come in over that edge, straight at it and flat out. From there your hand lands before any fly has had its first look, so no fly of any kind could get away. From 2 cells or more this one always does.`,
})[id];
