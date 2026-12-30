// WebGLEngine/brain/flyDayCpuDay.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyDayCpuDay-selfcheck.mjs (pure) and tools/ship/flyDayRun-selfcheck.mjs (the page).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 16 (committed at 5edbe0303, before this file existed).
//
// A DAY IN THE LIFE, STAGE 8: THE WHOLE DAY WITHOUT WEBGPU.
//   * THE CONSTANTS (CPU_DAY): section 16's days, bounds and files.
//   * THE DAY'S THREAT ON THE CPU EYE (dayThreat, node's and the gate's): a PLAIN LOOM at the day's seed with the sky lead, the takeoff as asked, through brain/flyDay.runThreat with the MOSAIC bridge,
//     flyModelFast on the given units and the online Giant Fiber, its values from brain/flyDayCpuEye's CPU eye: stage 6's chain (tools/flyDayCpuRun.cpuFlight, brain/flyDayCpuPage.cpuActOnPage). It returns
//     the record the day keeps (flyDayWhole.threatOk: each frame's units' 0/1 and the spike frames) and the flight's outcomes; with keyOf, the answer key compared at every frame (EXACT-DAY).
//   * THE CPU MORNING AND EVENING (orientActOnCpu): brain/flyDayOrientPage.orientActOnCard with the ring view taken from the answer key itself (flyDayCompass.keyView, as node's day computes it) in
//     place of the card's captured cube, and no card. Each tick keeps ms (the ring view and the fly's step: 9.3's T without the card), draw (the views drawn) and whole (both: D3-DAY's tick). After the
//     clock is read, it yields one turn of the page's event loop (or runs `pace`), then onStep (the day's hook).
//   * THE CPU DAY (dayOnCpu): brain/flyDayWholePage.dayOnCard's acts in its order, with its record, its clock and its portrait, on no device: the morning and the evening by orientActOnCpu, forage
//     (flyDayForagePage.forageActOnPage) and the chase (flyDayChasePage.chaseActOnPage) as dayOnCard runs them, and the threat by flyDayCpuPage.cpuActOnPage (PLAIN, the day's LOOM, its takeoff switch and
//     its onState). The portrait's time is kept (portrait.ms).
// Pure: no node import, no device, no Math.random; the DOM only through the canvases given.
"use strict";
import * as B from "./flyEyeToFrame.mjs";
import * as D from "./flyDay.mjs";
import * as St from "./flyDayStealth.mjs";
import * as Cpu from "./flyDayCpuEye.mjs";
import * as W from "./flyDayCompass.mjs";
import * as Wh from "./flyDayWhole.mjs";
import * as L from "./flyDayLesion.mjs";
import * as S from "./flyDayOrientShow.mjs";
import * as PC from "./flyDayCpuPage.mjs";
import * as P2 from "./flyDayOrientPage.mjs";
import * as P3 from "./flyDayForagePage.mjs";
import * as P4 from "./flyDayChasePage.mjs";
import { segmentsOf, f64ToB64 } from "./flyDayWholePage.mjs";
import { createFastModel } from "./flyModelFast.mjs";

const DW = Wh.DAY_WHOLE, range = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i));

/** Section 16.2's fixed choices and 16.3's bounds. */
export const CPU_DAY = Object.freeze({
    note: "brain/FLY_DAY_DEMO_WIP.md", section: 16, registeredAt: "5edbe0303",
    rows: Object.freeze(["NODE-DAY", "GF", "EXACT-DAY", "SAME-DAY", "ORIENT", "D3-DAY"]), integrity: Object.freeze(["NODE-DAY", "GF"]),
    nodeDays: DW.days, pageDays: range(0, 10), fullDays: range(0, 10),
    threat: Object.freeze({ arm: "plain", kind: DW.threat.kind, lead: DW.threat.lead, seeds: range(DW.threat.seed0, DW.threat.seeds) }),
    bounds: Object.freeze({ tol: 1e-9, tickMedian: 10, tickP95: 20, frameMedian: 16.7, frameP95: 33 }),
    files: Object.freeze({ node: "brain/flyDay-stage8.node.json", page: "brain/flyDay-stage8-page.json", key4b: "brain/flyDay-stage4b.key.json", sky: "brain/flyDay-stage1b-sky.swiftshader.json",
        card4b: "brain/flyDay-stage4b-card.swiftshader.json" }),
});
export const REGISTRATION = Object.freeze({ note: CPU_DAY.note, section: CPU_DAY.section, registeredAt: CPU_DAY.registeredAt, rows: CPU_DAY.rows });
if (CPU_DAY.threat.lead !== Cpu.CPU_EYE.lead || !Cpu.CPU_EYE.arms.includes(CPU_DAY.threat.arm) || !Cpu.CPU_EYE.kinds.includes(CPU_DAY.threat.kind))
    throw new Error("flyDayCpuDay: the day's threat (flyDayWhole.DAY_WHOLE.threat) is not a flight the CPU eye flies (flyDayCpuEye.CPU_EYE)");

/** A frame's units as the day's record keeps them: "0" or "1" a unit. */
export const unitsString = (active) => Array.from(active, (x) => (x ? "1" : "0")).join("");

/**
 * The day's threat on the CPU eye (16.2), in node or in the gate: { seed, takeoff, leadFrames, frames, spikes, nAct, firstSpikeFrame, takeoffFrame, d1, active, spikeFrames[, exact: { frames, differ }] }.
 * eye: flyEyeView.makeEye(); units: the LPLC2 units' { x, y }; map: flyEyeToFrame.makeFrameMap(eye, "mosaic"); cpu: flyDayCpuEye.makeCpuEye(eye). keyOf(scene, P): the key's values, or null.
 */
export async function dayThreat(seed, { takeoff = true, eye, units, map, cpu, keyOf = null } = {}) {
    if (!Number.isInteger(seed)) throw new Error(`flyDayCpuDay.dayThreat: seed ${seed} -- the LOOM's seed, a whole number`);
    if (typeof takeoff !== "boolean") throw new Error("flyDayCpuDay.dayThreat: takeoff -- true or false");
    if (!eye || !Array.isArray(units) || !units.length || !map || !cpu || typeof cpu.view !== "function") throw new Error("flyDayCpuDay.dayThreat: { eye, units, map, cpu } -- the eye, the LPLC2 units, the bridge's map and the CPU eye");
    if (keyOf !== null && typeof keyOf !== "function") throw new Error("flyDayCpuDay.dayThreat: keyOf -- a function (scene, P) -> the key's values, or null");
    const { arm, kind, lead } = CPU_DAY.threat, spec = D.threatSpec(kind, seed), sceneOf = St.sceneOfArm(arm), active = [], spikeFrames = [], differ = [];
    let fi = 0, last = 0, compared = 0;
    const run = await D.runThreat({
        spec, takeoff, lead, map, model: createFastModel({ w: B.FRAME.w, h: B.FRAME.h, units }), nUnits: units.length, ...(sceneOf ? { sceneOf } : {}),
        values: (view) => {
            const v = cpu.view(view.scene, view.P).values;
            if (keyOf) { const c = Cpu.compareBits(v, keyOf(view.scene, view.P)); if (!c.equal) differ.push({ k: compared, cells: c.cells, max: c.max, first: c.first }); compared++; }
            return v;
        },
        onFrame: (rec, st) => { active.push(unitsString(st.active)); if (rec.spikes > last) { spikeFrames.push(fi); last = rec.spikes; } fi++; },
    });
    return { seed, takeoff, leadFrames: run.leadFrames, frames: run.frames, spikes: run.spikes, nAct: run.nAct, firstSpikeFrame: run.firstSpikeFrame, takeoffFrame: run.takeoffFrame, d1: D.d1Of(run),
        active, spikeFrames, ...(keyOf ? { exact: { frames: compared, differ } } : {}) };
}

/**
 * The orient act on the CPU (16.2): orientActOnCard's lives with the ring view from the answer key (keyView(lands)(P)) and no card. Each life's record is runLifeAsync's result with { seed, arm, fly,
 * eye: "cpu", ms, draw, whole } (one entry a tick). keyView is flyDayCompass.keyView unless a gate scripts it.
 */
export async function orientActOnCpu({ weights = null, fly = "PLASTIC-1", lives = P2.registeredCardLives(), arm = W.DAY_ORIENT.card.arm, canvases = null, now = () => performance.now(), pace = null,
    ticks = null, stop = null, onLife = null, onStep = null, yieldEach = true, keyView = W.keyView } = {}) {
    if (!Array.isArray(lives) || !lives.length) throw new Error("flyDayCpuDay.orientActOnCpu: lives -- the orient lives' seeds, at least one");
    if (!W.DAY_ORIENT.arms.includes(arm)) throw new Error(`flyDayCpuDay.orientActOnCpu: arm ${arm} -- far or near`);
    const g = canvases ? { top: canvases.world.getContext("2d"), ring: canvases.eye.getContext("2d"), trace: canvases.gf.getContext("2d") } : null, out = [];
    for (const seed of lives) {
        const marks = new W.OrientLife().reset(seed).marks, lands = W.landmarksOf(marks, arm), key = keyView(lands);
        const ms = [], draw = [], whole = [], trail = [], live = { err: [], dist: [] };
        let lastRing = null, tick = 0;
        const view = (P) => { const t0 = now(), ring = key(P), viewMs = now() - t0; lastRing = ring; return { ring, ms: viewMs }; };
        const res = await W.runLifeAsync({
            seed, fly: W.flyOf(fly, weights), told: W.toldOf(fly), view, now, stop: () => (ticks !== null && tick >= ticks) || !!(stop && stop()),
            onTick: async (life, h, t) => {
                tick++; trail.push([life.x, life.y]);
                live.err.push(Math.atan2(Math.sin(h.phi - life.th), Math.cos(h.phi - life.th))); live.dist.push(Math.hypot(life.x, life.y));
                const t1 = now();
                if (g) {
                    S.drawTop(g.top, { lands, trail, x: life.x, y: life.y, th: life.th, phi: h.phi, hx: h.hx, hy: h.hy, arm });
                    S.drawRing(g.ring, { ring: lastRing, th: life.th, phi: h.phi, t: life.t }); S.drawTrace(g.trace, live);
                }
                const d = now() - t1; ms.push(t.viewMs + t.stepMs); draw.push(d); whole.push(t.viewMs + t.stepMs + d);
                if (pace) await pace(life);              // a page's slow motion, after the clock is read
                else if (yieldEach) await PC.yieldTurn(); // one turn of the event loop, after the clock is read
                if (onStep) await onStep(life, h);       // the day's hook (stage 4b's), after each tick: the fly as it now stands
            },
        });
        const rec = { seed, arm, fly, eye: "cpu", ...res, ms, draw, whole };
        out.push(rec);
        if (onLife) await onLife(rec);
    }
    return { arm, fly, eye: "cpu", lives: out };
}

/**
 * Day k on the CPU (16.2): dayOnCard's day with no device. Returns dayOnCard's fields (k, seeds, lesion, middleAt, ticksCut, orient, forage, threat, chase, clock, record, early, portrait) with eye "cpu",
 * the threat being cpuActOnPage's flight record and threatCpu its CPU eye's { n, maxOff, margin, setupMs, keySeconds }. keyCheck: the page's own key at the threat's stored frames (stage 6's EXACT-PAGE).
 */
export async function dayOnCpu({ units, weights, kit, k = 0, seeds = null, lesion = {}, canvases = null, middleAt = DW.homeAt, ticks = null, pace = null, stop = null, onAct = null, portrait = true,
    keepSegments = false, picture = false, now = () => performance.now(), keyCheck = true, yieldEach = true, cpuOf = Cpu.makeCpuEye, keyView = W.keyView, walk = null, eyes = "one", both = null, song = null,
    follow = null } = {}) {
    if (!Array.isArray(units) || !units.length) throw new Error("flyDayCpuDay.dayOnCpu: units -- the LPLC2 units' { x, y }, at least one");
    // eyes and both: stage 10's (section 18): "one" is this stage's day, unchanged; "both" runs the threat act with both eyes and the circuit's jump (both: brain/flyDayEscapePage.bothOf's act)
    // song: stage 12b's (section 22): the chase act's song (brain/flyDaySongShow.songOf), heard by the ear's circuit; none, the chase is stage 8's and 10's, unchanged
    // walk: stage 11b's (section 20): the walk upwind, between the morning and forage (brain/flyDayPlumePage.dayWalkOf); none, the day is stage 8's, 10's and 12b's, unchanged
    // follow: stage 15b's (section 28): the walk it learned, after forage (brain/flyDayFollowPage.dayFollowOf); none, the day is stage 8's, 10's, 11b's and 12b's, unchanged
    if (walk !== null && typeof walk.act !== "function") throw new Error("flyDayCpuDay.dayOnCpu: walk -- flyDayPlumePage.dayWalkOf's act, or null");
    if (follow !== null && typeof follow.act !== "function") throw new Error("flyDayCpuDay.dayOnCpu: follow -- flyDayFollowPage.dayFollowOf's act, or null");
    if (eyes !== "one" && eyes !== "both") throw new Error(`flyDayCpuDay.dayOnCpu: eyes ${eyes} -- one or both`);
    if (eyes === "both" ? !(both && typeof both.act === "function") : both !== null) throw new Error("flyDayCpuDay.dayOnCpu: both -- flyDayEscapePage.bothOf's act, with eyes both (and only then)");
    if (!kit || !kit.circuit) throw new Error("flyDayCpuDay.dayOnCpu: kit -- flyDayForage's kit (the forage act's circuit and teachers)");
    const s = seeds ? { ...seeds } : Wh.daySeeds(k), les = Wh.lesionOf(lesion);
    const rec = { k, seeds: s, lesion: les, morning: { phi: [] }, threat: null, evening: { phi: [] } }, clock = [], out = { k, seeds: s, lesion: les, middleAt, ticksCut: ticks, eye: "cpu" };
    if (eyes === "both") out.eyes = "both";   // stage 10's day says so (the one-eyed day's out is stage 8's, unchanged)
    let at = 0, evening = 0, reached = false, halted = false, tEve = null;
    const actMs = {}, t0 = now();   // each act's wall time (16.3's reported share): the threat's holds the CPU eye's build and the page's key, which are reported by themselves too
    const middle = async () => {
        actMs.morning = now() - t0;
        reached = true; clock.push(Wh.spanOf("morning", 0, middleAt)); at = middleAt;
        if (onAct) await onAct("morning", null);
        if (walk) {   // stage 11b: the walk upwind; forage follows whether or not it found the source, and nothing carries but the clock
            const tw = now(), u = await walk.act({ k, canvases, stop, now, yieldEach });
            actMs.walk = now() - tw; out.walk = u.walk; clock.push(Wh.spanOf("walk", at, u.ticks)); at += u.ticks;
            if (onAct) await onAct("walk", u.walk);
            if (u.walk.early) { halted = true; return; }
        }
        // forage, on the day's teachers
        const teach = les.forage.length ? L.teachLesioned(kit.circuit, les.forage) : kit.teach, kitDay = les.forage.length ? { ...kit, teach } : kit, events = [];
        let ta = now();
        const f = await P3.forageActOnPage({ kit: kitDay, fly: DW.forage.fly, lives: [s.forage], canvases, pace, stop, now,
            onEvent: (life, v, ev, resp) => { if (ev.kind === "smell") events.push({ tick: life.tick, resp: Array.from(resp) }); } });
        actMs.forage = now() - ta;
        if (f.meals.length) out.meal = f.meals[0];   // stage 19d (section 43): what it ate, when kit.meal is there
        out.forage = f.lives[0]; rec.forage = { ticks: out.forage.ticks, events }; clock.push(Wh.spanOf("forage", at, out.forage.ticks)); at += out.forage.ticks;
        if (onAct) await onAct("forage", out.forage);
        if (out.forage.early) { halted = true; return; }
        if (follow) {   // stage 15b: the walk it learned. The one act that is handed anything by another: the fly this day's forage act taught, whose connections gate its sniffs
            const tf = now(), u = await follow.act({ k, kit: kitDay, end: f.ends[0], canvases, stop, now, yieldEach });
            actMs.follow = now() - tf; out.follow = u.walk; clock.push(Wh.spanOf("follow", at, u.ticks)); at += u.ticks;
            if (onAct) await onAct("follow", u.walk);
            if (u.walk.early) { halted = true; return; }
        }
        if (eyes === "both") {   // stage 10: the day's LOOM on its side, both eyes, the circuit's jump; the day keeps the two-eyed record (flyDayWhole.twoEyedRecordOf)
            const tb = now(), t2 = await both.act({ k, seed: s.threat, takeoff: !les.gfCut, canvases, now, pace, yieldEach });
            if (!Wh.threatOk2(t2.record, s.threat, !les.gfCut, t2.record.side)) throw new Error(`flyDayCpuDay.dayOnCpu: day ${k}'s two-eyed threat is not its LOOM at seed ${s.threat} with the takeoff as asked`);
            actMs.threat = now() - tb; out.threat = t2.flight; out.threatCpu = { setupMs: t2.setupMs }; rec.threat = Wh.twoEyedRecordOf(t2.record);
            clock.push(Wh.spanOf("threat", at, t2.record.frames)); at += t2.record.frames;
            if (onAct) await onAct("threat", t2.flight);
        } else {   // stage 8's one-eyed act, unchanged
        // the threat, on the CPU eye: each frame's LPLC2 units and the frames the Giant Fiber spiked on
        const active = [], spikeFrames = []; let last = 0, fi = 0;
        ta = now();
        const t = await PC.cpuActOnPage({ units, canvases, flights: [{ arm: CPU_DAY.threat.arm, kind: CPU_DAY.threat.kind, seed: s.threat }], takeoff: !les.gfCut, now, pace, yieldEach, cpuOf,
            keepFrames: keyCheck, keyCheck, onState: (r1, st) => { active.push(unitsString(st.active)); if (r1.spikes > last) { spikeFrames.push(fi); last = r1.spikes; } fi++; } });
        actMs.threat = now() - ta;
        out.threat = t.flights[0]; out.threatCpu = { n: t.n, maxOff: t.maxOff, margin: t.margin, setupMs: t.setupMs, keySeconds: t.keySeconds };
        rec.threat = { frames: out.threat.frames, active, spikeFrames };
        clock.push(Wh.spanOf("threat", at, out.threat.frames)); at += out.threat.frames;
        if (onAct) await onAct("threat", out.threat);
        }
        if (stop && stop()) { halted = true; return; }
        // the chase, on the day's circuit
        ta = now();
        const lib = L.chaseLibOf(les.chase), c = await P4.chaseActOnPage({ wiring: DW.chase.wiring, delay: DW.chase.delay, lives: [s.chase], canvases, pace, stop, now, lib, song });
        actMs.chase = now() - ta;
        out.chase = c.lives[0]; rec.chase = { ticks: out.chase.ticks, seen: out.chase.trace.seen.slice(), off: lib.off.slice() }; clock.push(Wh.spanOf("chase", at, out.chase.ticks)); at += out.chase.ticks;
        if (onAct) await onAct("chase", out.chase);
        if (out.chase.early) halted = true;
    };
    const o = await orientActOnCpu({ weights, fly: DW.orient.fly, lives: [s.orient], arm: DW.orient.arm, canvases, ticks, pace, now, yieldEach, keyView, stop: () => halted || !!(stop && stop()),
        onStep: async (life, h) => { if (life.t <= middleAt) rec.morning.phi.push(h.phi); else { evening++; rec.evening.phi.push(h.phi); } if (life.t === middleAt) { await middle(); tEve = now(); } } });
    if (tEve !== null) actMs.evening = now() - tEve;
    out.orient = o.lives[0];
    if (reached) clock.push(Wh.spanOf("evening", at, evening));
    out.clock = clock; out.record = rec;
    out.early = !reached || halted || (!!out.orient.early && ticks === null);   // a try-out's cut (ticks) is not a stop
    if (onAct) await onAct("evening", out.orient);
    if (portrait && !out.early) {
        const t0 = now(), P = Wh.portraitOf(rec), pMs = now() - t0;
        actMs.portrait = pMs;
        out.portrait = { hash: P.hash, segments: P.segments, strokes: P.strokes.length, ms: pMs, ...(keepSegments ? (() => { const g = segmentsOf(P); return { counts: g.counts, flat: f64ToB64(g.flat) }; })() : {}) };
        if (picture) out.picture = P;
        if (onAct) await onAct("night", out.portrait);
    }
    out.actMs = actMs;
    return out;
}
