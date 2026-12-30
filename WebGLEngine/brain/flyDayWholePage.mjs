// WebGLEngine/brain/flyDayWholePage.mjs -- UNNUMBERED (the version is chosen at ship time). The page's half of A Day in the Life, stage 4b (brain/FLY_DAY_DEMO_WIP.md section 12): what fly-day.html's day
// act runs and what tools/ship/flyDay.mjs --stage 4b runs, the same code.
// dayOnCard({ device, units, weights, kit, k, ... }) plays day k as the acts' own page modules play them: the morning on the card (brain/flyDayOrientPage.orientActOnCard: PLASTIC draw 1, FAR), held at
// HOME_AT through its onStep hook while forage (brain/flyDayForagePage.forageActOnPage: RECOV draw 9 on the day's teachers), the threat (brain/flyDayPage.threatActOnCard: a LOOM with the sky lead-in on
// the card chain) and the chase (brain/flyDayChasePage.chaseActOnPage on brain/flyDayLesion.chaseLibOf) run; then the evening; then the night's portrait (brain/flyDayWhole.portraitOf, on the page's own
// record). It returns each act's record as its page module returns it, the day's clock, the portrait's record and the portrait (its hash and segment count; with keepSegments every segment as float64
// base64; with picture the whole portrait for drawing). The acts draw on the same three canvases. No node import.
"use strict";
import * as Wh from "./flyDayWhole.mjs";
import * as W from "./flyDayCompass.mjs";
import * as L from "./flyDayLesion.mjs";
import * as P1 from "./flyDayPage.mjs";
import * as P2 from "./flyDayOrientPage.mjs";
import * as P3 from "./flyDayForagePage.mjs";
import * as P4 from "./flyDayChasePage.mjs";

/** The registered card days (12.3's CARD): days 0 and 1. */
export const registeredCardDays = () => Wh.DAY_WHOLE.card.days.slice();
/** float64s as base64, and back (no node Buffer). */
export function f64ToB64(values) {
    const b = new Uint8Array(Float64Array.from(values).buffer); let s = "";
    for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return btoa(s);
}
export function b64ToF64(b64) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Float64Array(u.buffer); }
/** A portrait's segments flat, [x1, y1, x2, y2, alpha, width] a segment, stroke after stroke, with each stroke's count. */
export function segmentsOf(P) {
    const counts = P.strokes.map((s) => s.segments.length), flat = new Float64Array(6 * P.segments); let i = 0;
    for (const s of P.strokes) for (const g of s.segments) { flat[i++] = g.x1; flat[i++] = g.y1; flat[i++] = g.x2; flat[i++] = g.y2; flat[i++] = g.alpha; flat[i++] = g.width; }
    return { counts, flat };
}
/** A portrait rebuilt from segmentsOf's form (counts and flat) on another portrait's strokes (their act, unit, brush, colour, silent). */
export function portraitFromSegments(like, counts, flat, hash = null) {
    let i = 0;
    const strokes = like.strokes.map((s, n) => ({ act: s.act, unit: s.unit, brush: s.brush, colour: s.colour, silent: s.silent,
        segments: Array.from({ length: counts[n] || 0 }, () => ({ x1: flat[i++], y1: flat[i++], x2: flat[i++], y2: flat[i++], alpha: flat[i++], width: flat[i++] })) }));
    return { size: like.size, strokes, segments: counts.reduce((a, b) => a + b, 0), hash };
}
/** Draw a portrait on a 2D context, its canvas the portrait's size or scaled to it. */
export function drawPortrait(ctx, P, { background = "#0b0f14" } = {}) {
    const W0 = ctx.canvas.width, s = W0 / P.size;
    ctx.save(); ctx.globalAlpha = 1; ctx.fillStyle = background; ctx.fillRect(0, 0, W0, ctx.canvas.height); ctx.lineCap = "round";
    for (const st of P.strokes) {
        ctx.strokeStyle = st.colour;
        for (const g of st.segments) { ctx.globalAlpha = Math.max(0, Math.min(1, g.alpha)); ctx.lineWidth = g.width * s; ctx.beginPath(); ctx.moveTo(g.x1 * s, g.y1 * s); ctx.lineTo(g.x2 * s, g.y2 * s); ctx.stroke(); }
    }
    ctx.restore();
}

export async function dayOnCard({ device, units, weights, kit, k = 0, seeds = null, lesion = {}, size = W.DAY_ORIENT.card.size, hear = false, canvases = null, check = true,
    middleAt = Wh.DAY_WHOLE.homeAt, ticks = null, pace = null, stop = null, onAct = null, portrait = true, keepSegments = false, picture = false, walk = null, now = () => performance.now(), song = null,
    follow = null }) {   // song: stage 12b's (section 22); walk: stage 11b's (section 20), brain/flyDayPlumePage.dayWalkOf's act; follow: stage 15b's (section 28), brain/flyDayFollowPage.dayFollowOf's act
    const D = Wh.DAY_WHOLE, s = seeds ? { ...seeds } : Wh.daySeeds(k), les = Wh.lesionOf(lesion);
    const rec = { k, seeds: s, lesion: les, morning: { phi: [] }, threat: null, evening: { phi: [] } }, clock = [], out = { k, seeds: s, lesion: les, middleAt, ticksCut: ticks };
    let at = 0, evening = 0, reached = false, halted = false;
    const middle = async () => {
        reached = true; clock.push(Wh.spanOf("morning", 0, middleAt)); at = middleAt;
        if (onAct) await onAct("morning", null);
        if (walk) {   // stage 11b (section 20): the walk upwind, between the morning and forage; none, the day is stage 4b's and 12b's, unchanged
            const u = await walk.act({ k, canvases, stop, now });
            out.walk = u.walk; clock.push(Wh.spanOf("walk", at, u.ticks)); at += u.ticks;
            if (onAct) await onAct("walk", u.walk);
            if (u.walk.early) { halted = true; return; }
        }
        // forage, on the day's teachers
        const teach = les.forage.length ? L.teachLesioned(kit.circuit, les.forage) : kit.teach, kitDay = les.forage.length ? { ...kit, teach } : kit, events = [];
        const f = await P3.forageActOnPage({ kit: kitDay, fly: D.forage.fly, lives: [s.forage], canvases, pace, stop, now,
            onEvent: (life, v, ev, resp) => { if (ev.kind === "smell") events.push({ tick: life.tick, resp: Array.from(resp) }); } });
        if (f.meals.length) out.meal = f.meals[0];   // stage 19d (section 43): what it ate, when kit.meal is there
        out.forage = f.lives[0]; rec.forage = { ticks: out.forage.ticks, events }; clock.push(Wh.spanOf("forage", at, out.forage.ticks)); at += out.forage.ticks;
        if (onAct) await onAct("forage", out.forage);
        if (out.forage.early) { halted = true; return; }
        if (follow) {   // stage 15b (section 28): the walk it learned. The one act that is handed anything by another: the fly this day's forage act taught, whose connections gate its sniffs
            const u = await follow.act({ k, kit: kitDay, end: f.ends[0], canvases, stop, now });
            out.follow = u.walk; clock.push(Wh.spanOf("follow", at, u.ticks)); at += u.ticks;
            if (onAct) await onAct("follow", u.walk);
            if (u.walk.early) { halted = true; return; }
        }
        // the threat, on the card chain: each frame's LPLC2 units and the frames the Giant Fiber spiked on
        const active = [], spikeFrames = []; let last = 0, fi = 0;
        const t = await P1.threatActOnCard({ device, units, size, hear, canvases, takeoff: !les.gfCut, runs: [{ kind: D.threat.kind, seed: s.threat }], lead: D.threat.lead, pace, now,
            onState: (r1, st) => { active.push(Array.from(st.active, (x) => (x ? "1" : "0")).join("")); if (r1.spikes > last) { spikeFrames.push(fi); last = r1.spikes; } fi++; } });
        out.threat = t.runs[0]; out.threatCard = { n: t.n, size: t.size, hearing: t.hearing }; rec.threat = { frames: out.threat.frames, active, spikeFrames };
        clock.push(Wh.spanOf("threat", at, out.threat.frames)); at += out.threat.frames;
        if (onAct) await onAct("threat", out.threat);
        if (stop && stop()) { halted = true; return; }
        // the chase, on the day's circuit
        const lib = L.chaseLibOf(les.chase), c = await P4.chaseActOnPage({ wiring: D.chase.wiring, delay: D.chase.delay, lives: [s.chase], canvases, pace, stop, now, lib, song });
        out.chase = c.lives[0]; rec.chase = { ticks: out.chase.ticks, seen: out.chase.trace.seen.slice(), off: lib.off.slice() }; clock.push(Wh.spanOf("chase", at, out.chase.ticks)); at += out.chase.ticks;
        if (onAct) await onAct("chase", out.chase);
        if (out.chase.early) halted = true;
    };
    const o = await P2.orientActOnCard({ device, weights, fly: D.orient.fly, lives: [s.orient], arm: D.orient.arm, size, canvases, check, ticks, pace, now, stop: () => halted || !!(stop && stop()),
        onStep: async (life, h) => { if (life.t <= middleAt) rec.morning.phi.push(h.phi); else { evening++; rec.evening.phi.push(h.phi); } if (life.t === middleAt) await middle(); } });
    out.orient = o.lives[0];
    if (reached) clock.push(Wh.spanOf("evening", at, evening));
    out.clock = clock; out.record = rec;
    out.early = !reached || halted || (!!out.orient.early && ticks === null);   // a try-out's cut (ticks) is not a stop
    if (onAct) await onAct("evening", out.orient);
    if (portrait && !out.early) {
        const P = Wh.portraitOf(rec);
        out.portrait = { hash: P.hash, segments: P.segments, strokes: P.strokes.length, ...(keepSegments ? (() => { const g = segmentsOf(P); return { counts: g.counts, flat: f64ToB64(g.flat) }; })() : {}) };
        if (picture) out.picture = P;
        if (onAct) await onAct("night", out.portrait);
    }
    return out;
}
