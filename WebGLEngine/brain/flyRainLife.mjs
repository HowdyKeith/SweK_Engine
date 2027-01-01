// WebGLEngine/brain/flyRainLife.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRainLife-selfcheck.mjs. Registered with: brain/FLY_RAIN_WORLD_WIP.md section 1.1 (rain-garden.html's loop).
//
// A FLY STANDING IN THE RAIN, ONE 10 ms STEP AT A TIME, for rain-garden.html: the weather moves on (drops, film, rings), a predator sent by the person flies its registered flight, the eye's 757 values are asked for, and the
// fly chat's chain reads them -- mosaic map, looming cells, Giant Fiber -- here kept running instead of over a finished flight. Where the values come from is handed in: the card on the page, the answer key in a gate.
// Pure: no node import, no DOM, no device.
"use strict";
import * as V from "./flyEngineView.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as M from "./flyEmdLplc2Gf.mjs";
import { createQuickEye } from "./flyQuickEye.mjs";
import { flightRows, FLIGHTS } from "./flyRain.mjs";
import { flashFor, strikeAz, STORMS } from "./flyStorm.mjs";
import { lightAt, finer } from "../world/stormLight.mjs";
import { createLateLevel } from "./flyBothEyes.mjs";
import { HUSH_RULES } from "./flyHush.mjs";
import { LASTS } from "./flyLasts.mjs";
import { treeBy, windToward, SWAY_RUNS } from "./flySway.mjs";
import { windOn, perchOf, perchFrame, limbEnd, limbEndFrame } from "../world/swayTree.mjs";
import { makeSky, changeSky, skyAtTime } from "../world/cloudSky.mjs";
import { makePond, pondAtTime } from "../world/pondWater.mjs";
import { shadeOf } from "../world/ballShadow.mjs";
import { sunOn, shadeOver } from "../world/treeShade.mjs";
import { createTreeAhead } from "../world/treeAhead.mjs";
import { shadeParts } from "../world/crownShade.mjs";
import { lightOn } from "../world/rainGarden.mjs";
import { sunBehind } from "./flyTreeShade.mjs";
import * as R from "../world/rainGarden.mjs";
import { GAZE, gazePose } from "./flyGaze.mjs";
import { flowerParts, withFlowers } from "../world/gardenFlowers.mjs";

export const LIFE = Object.freeze({ step: B.STIM.step, walkSpeed: 2, walkRadius: 20, keep: 600, filmEvery: 5, fade: 0.18, rest: 1.2, ownTurn: 3 * (Math.PI / 180), back: 155, near: 20, settle: 25, settleEnd: 40 });   // cm/s; cm; steps of trace kept; the film is stepped every this many steps; s, a flash held for a person's picture falls by 1/e in this; s, from one strike to the next at the least; radians, a turn a guest makes itself in one step past which its looming cells start afresh; degrees from straight ahead, how far round the last lens of either eye looks; degrees, how wide a predator is when it is noted from where it comes; steps for which nothing counts when sight begins at a new seat or in a new wind, while the calm fly's cells learn what is usual there (section 22 of the note)

/**
 * The page's clock. due(gone): so many seconds after the last picture, how many steps are taken for this one -- none when none is due yet, `most` at the most. What was taken too soon or not yet is carried over, so the garden
 * lives as long as the person who watches it, whatever their screen's rate; a machine that cannot keep up falls behind and does not run after more than `behind` seconds. wait(gone): a picture that went by while steps were being taken.
 */
export function createPace({ step = LIFE.step, most = 4, behind = 0.06 } = {}) { let owed = 0; const wait = (gone) => { owed = Math.min(behind, owed + gone); }; return { wait, due(gone) { wait(gone); const n = Math.max(0, Math.min(most, Math.round(owed / step))); owed -= n * step; return n; } }; }

/** The Giant Fiber, running: step(count) takes one frame's active count (scaled as flyChain.readNAct scales it) and returns { v (mV), spikes (this frame's) }. The same arithmetic as gfInput and lifRun, in the same order. */
export function createFiber(params = {}) {
    const P = { ...M.PARAMS, ...params }, sub = Math.round(P.step / P.rkStep), h = P.rkStep, f = (v, I) => (-v + P.eLeak + P.R * I) / P.tauM; let v = P.eLeak, last = null;
    return { step(count) {
        const I = last === null ? 0 : P.w * (count / 1000) * ((count - last) / 1000 / P.step); last = count; let spikes = 0;
        for (let s = 0; s < sub; s++) { const a = f(v, I), b = f(v + 0.5 * h * a, I), c = f(v + 0.5 * h * b, I), d = f(v + h * c, I); v += (h / 6) * (a + 2 * b + 2 * c + d); if (v < P.vMin) v = P.vMin; if (v >= P.vTh) { spikes++; v = P.vRe; } }
        return { v, spikes };
    } };
}

/** The walk: once round a circle of LIFE.walkRadius, starting at the registered place and heading, at LIFE.walkSpeed; `s` is the distance walked. */
export function walkPose(s) { const P0 = V.makePose(), a = s / LIFE.walkRadius, r = LIFE.walkRadius; return V.makePose({ eye: [P0.eye[0] + r * Math.sin(a), P0.eye[1], P0.eye[2] + r * (1 - Math.cos(a))], forward: [Math.cos(a), 0, Math.sin(a)] }); }

/**
 * A flash as a person's picture shows it: the brightest light so far, fading. The strokes of one flash come 60 ms apart, too short for a screen and a strobe for the one looking at it; held like this they are one flash that only fades.
 * held: what it was a step ago; L: this step's light (world/stormLight.mjs's lightAt) or null. Returns the new one, or null when it has faded away.
 */
export function holdLight(held, L, dt = LIFE.step) {
    const k = Math.exp(-dt / LIFE.fade), a = held || L; if (!a) return null; const out = { u: a.u, top: a.top }; for (const f of ["ground", "cloud", "glow", "line", "branches"]) out[f] = Math.max(held ? held[f] * k : 0, L ? L[f] : 0); return out.line > 0.01 ? out : null;
}

/** The same for the picture of the eye's cells: while a flash is held, a cell falls back to its new value no faster than the flash does. shown: what the picture showed a step ago, or null. */
export function holdEye(shown, v, held, dt = LIFE.step) { if (!shown || !held) return Float64Array.from(v); const k = Math.exp(-dt / LIFE.fade); return Float64Array.from(v, (x, c) => (shown[c] > x ? x + (shown[c] - x) * k : x)); }

/**
 * `shadeHere`: the sun stands behind the birch, so that its shade falls over the fly.
 * `trees`: world/treeAhead.mjs's createTreeAhead, with a thread of its own on a page; without one the tree is worked out here, step by step.
 * `lasts`: the calm fly's cells also remember for a moment how near their bar they have been (brain/flyLasts.mjs). A fly that does not ask for it goes by section 16's HUSH, as the flights before section 22 do.
 * `settle`: nothing counts for the calm fly in the first LIFE.settle steps at a new seat or in a new wind, while its cells learn what is usual there; without it the first gust may startle it.
 * `seat`: where on its branch it sits: "limb" (perchFrame's seat, which every flight before section 25 had) or "end", the far end of that limb, where LIFE.settleEnd steps do not count (section 26; the page asks for it).
 * `gaze`: on its branch it turns its head against the branch's turning (setGaze; the page asks for it).
 * createRainLife({ units, map, values, wide, left, seed, shadeHere, lasts, settle, seat, gaze }) -> { state, setRain(R), send(kind, el, side), setShadow(on), setTreeShade(on), setWide(on), setLeft(on), cells(), setWalk(on), setRings(on), setTree(on), setWind(speed), setCover(share), setPond(on), setPerch(on), setGaze(on), setGuest(guest, { flowers }), setFlowers(flowers), setCalm(on), strike(storm), skip(seconds), step() }. values({ P, world, opts, held }) gives the eye's cell values for a pose and a world (async allowed): world is render/rainGardenGpu's
 * setWorld argument, opts its views' { t, ball }, held the flash for a person's picture (holdLight's, its channel with finer kinks) or null. step() returns the step's record { k, t, values, active, nAct, v, spikes (the right eye's), left (the other eye's active, nAct, level, v and spikes, or null while it is shut), flight, ball };
 * setGuest(guest, { flowers }) lets another fly model live here: every step its step() gets { values (what its eyes last saw, or null), alarm (which side's Giant Fiber then fired: "right", "left", "both" or null), t, wind } and answers { P (the pose of its eye now, flyEngineView.mjs's makePose), turned (the turn it has just made itself, radians) }; flowers: where flowers stand, [x, z] each, or none, or what stands there instead, as parts (world/gardenAliens.mjs). setFlowers changes them under a guest that stays.
 * state.log holds every escape with what was in the air when it came and which eye's Giant Fiber set it off; state.missed every predator that came all the way ("loom") with no escape: { t, R, az, el }, where it came from (degrees to the right of straight ahead, and up) as the fly stood when it was LIFE.near degrees wide. `wide` and `left`: the two eyes' wide screens (brain/flyBothEyes.mjs's eyeScreens); the values then are of both eyes' lenses, the right one's first.
 */
export function createRainLife({ units, map, values, wide = null, left = null, seed = 1, shadeHere = false, lasts = false, settle: settles = false, seat = "limb", gaze = false, trees = createTreeAhead() } = {}) {
    if (!Array.isArray(units) || !units.length) throw new Error("createRainLife: units -- the model's LPLC2 units"); if (typeof values !== "function") throw new Error("createRainLife: values -- a function giving the eye's cell values");
    if (!["limb", "end"].includes(seat)) throw new Error(`createRainLife: seat ${seat} -- limb or end`); const atEnd = seat === "end", sitting = atEnd ? limbEndFrame : perchFrame;
    const own = { units, map, w: map.w, h: map.h }, one = (screen) => ({ screen, level: null, model: null, fiber: createFiber() }), right = one(own), other = one(left), perch = () => (atEnd ? limbEnd : perchOf)(S.tree); let begun = null, ended = null;
    // the looming cells of both eyes start afresh; what each eye has got used to stays
    const fresh = () => { for (const e of [right, other]) if (e.screen) e.model = createQuickEye(e.screen, e.level ? { rule: lasts ? LASTS : HUSH_RULES.HUSH, level: e.level } : {}); }; fresh();
    const see = ({ e, model, screen }, v, settling) => { const m = model.step(v), n = settling ? 0 : m.nAct, g = e.fiber.step((n * B.FRAME.w * B.FRAME.h) / screen.units.length); if (settling) m.active.fill(0); return { active: m.active, nAct: n, level: m.level, v: g.v, spikes: g.spikes }; };
    const S = { k: 0, t: 0, R: 0, rain: null, water: R.makeWater(), rings: R.makeRings(), walk: false, walked: 0, ringsOn: true, flight: null, P: V.makePose(), log: [], trace: [], missed: [], ball: null, flash: null, flashFine: null, held: null, strikes: 0, tree: null, blow: null, wind: 0, sky: null, pond: null, shadow: true, net: true, wide: false, left: false, perched: false, gaze: !!gaze, calm: false, rest: V.makePose(), guest: null, flowers: null, seen: null, alarm: null, settling: 0 }, home = V.makePose(), toward = windToward(seed);
    const fall = () => { S.rain = S.R > 0 ? R.makeRain(S.R, seed, S.wind ? [100 * S.wind * toward[0], 100 * S.wind * toward[1]] : null) : null; };
    // the calm fly's cells do not count until they have got used to a new place
    const pause = () => { S.settling = settles && S.calm ? (atEnd && S.perched ? LIFE.settleEnd : LIFE.settle) : 0; };
    // the wind or the seat changed, so the picture jumps: the looming model starts afresh, or it would see the jump as an event
    const settle = () => { S.blow = S.tree ? windOn(S.tree, { speed: S.wind, toward }) : null; S.rest = S.perched ? V.makePose(sitting(windOn(S.tree, { speed: 0, toward }), 0)) : S.walked ? walkPose(S.walked) : home; if (!S.guest) S.P = S.rest; fresh(); pause(); };
    return {
        state: S,
        setRain(rate) { S.R = rate; fall(); },
        /** The swaying tree (world/swayTree.mjs), 70 cm to the fly's right as in the tests, or none. */
        setTree(on) { S.tree = on ? treeBy(home, seed, SWAY_RUNS.mid) : null; if (!on) S.perched = false; settle(); },
        /** The wind, m/s at 2 m: it bends the tree and blows the rain and the clouds. */
        setWind(speed) { S.wind = speed; if (S.sky) S.sky = changeSky(S.sky, { speed }, S.t); if (S.pond) S.pond = makePond({ seed, speed, toward }); settle(); fall(); },
        /** The clouds (world/cloudSky.mjs): the share of the sky they cover, 0 to 1, with a sun behind them, blown by the wind; null for the plain grey overcast. */
        setCover(share) { S.sky = share === null ? null : S.sky ? changeSky(S.sky, { cover: share }, S.t) : makeSky({ cover: share, speed: S.wind, toward, seed, sunAz: shadeHere ? sunBehind(home, treeBy(home, seed, SWAY_RUNS.mid)) : null }); fresh(); },
        /** The pond to the fly's right (world/pondWater.mjs), its ripples raised by the wind, or none. It mirrors the birch too where that stands (world/pondMirror.mjs), for whoever draws the world that step() hands out. A change of wind changes how steep the ripples are, not where. (It may come or go at once: in 576 trials that never set the looming cells off, nor in 128 with the birch in it, so they are not started afresh.) */
        setPond(on) { S.pond = on ? makePond({ seed, speed: S.wind, toward }) : null; },
        /** Whether the fly sits on the tree's branch, carried and turned with it, or is on the ground. */
        setPerch(on) { if (on && !S.tree) throw new Error("setPerch: there is no tree to sit on"); S.perched = !!on; if (on) S.guest = S.flowers = null; settle(); },
        /** Whether the fly on its branch turns its head against the branch's turning (brain/flyGaze.mjs, section 30 of the note). The view jumps, so the looming cells start afresh. */
        setGaze(on) { S.gaze = !!on; if (S.perched) settle(); },
        /** Another fly model in the fly's place, moving itself (brain/flyRoam.mjs's createGuest makes one), with flowers where it wants them; null: the fly as it was. In a step in which it turns itself by more than LIFE.ownTurn its looming cells start afresh, what they have got used to kept (section 17 of the note). */
        setFlowers(flowers) { S.flowers = S.guest && flowers ? (flowers instanceof Float32Array ? flowers : flowerParts(flowers)) : null; },
        setGuest(guest, { flowers = null } = {}) { if (guest && typeof guest.step !== "function") throw new Error("setGuest: guest -- something with step({ values, alarm, t, wind })"); S.guest = guest || null; this.setFlowers(flowers); S.seen = S.alarm = null; if (guest) S.perched = false; settle(); },
        /** Whether the looming cells get used to motion that goes on and hold back where the view has just brightened (brain/flyHush.mjs's HUSH, or LASTS if it was asked for, each eye by itself), or are as the paper has them. What they have got used to outlasts a change of wind or seat. */
        setCalm(on) { S.calm = !!on; for (const e of [right, other]) e.level = on ? createLateLevel(HUSH_RULES.HUSH) : null; fresh(); pause(); },
        /** Whether the predator throws a shadow (world/ballShadow.mjs): the sun's, when it is out, and the bit of sky it hides. */
        setShadow(on) { S.shadow = !!on; },
        /** Whether the tree throws a shadow on the ground (world/treeShade.mjs) and on its own leaves and wood (world/crownShade.mjs), while there is a sun. It changes the picture at once, so the looming cells start afresh. */
        setTreeShade(on) { S.net = !!on; fresh(); },
        /** How many looming cells there are on the screens in use. */
        cells: () => right.screen.units.length + (S.wide && S.left ? left.units.length : 0),
        /** Whether the looming cells look at the wide screen handed in as `wide` (the page's is brain/flyEven.mjs's BROAD), where the high cells are, or at the model's own. */
        setWide(on) { if (on && !wide) throw new Error("setWide: no wide screen was handed in"); S.wide = !!on; right.screen = on ? wide : own; fresh(); },
        /** Whether the left eye is open (brain/flyBothEyes.mjs): its own looming cells and level, and the Giant Fiber of its side. It has a wide screen and no other, so it is shut while the wide view is off. */
        setLeft(on) { if (on && !left) throw new Error("setLeft: no screen for the left eye was handed in"); S.left = !!on; fresh(); },
        setWalk(on) { S.walk = !!on; },
        /** Whether the rings on the ground are drawn (for the fly and for a person); they go on spreading unseen. */
        setRings(on) { S.ringsOn = !!on; },
        /** Lets the weather go on for `seconds` with nobody looking: the film and the rings end where they would have been (the rings step by step: a square keeps its two newest, in the order they come). */
        skip(seconds) { const n = Math.round(seconds / LIFE.step / LIFE.filmEvery) * LIFE.filmEvery, end = (S.k + n) * LIFE.step; for (let i = 0; i < n; i += LIFE.filmEvery) R.stepWater(S.water, S.rain, (S.k + i) * LIFE.step, (S.k + i + LIFE.filmEvery) * LIFE.step); if (S.rain) for (let i = 0; i < n; i++) R.stepRings(S.rings, S.rain, (S.k + i) * LIFE.step, (S.k + i + 1) * LIFE.step); S.k += n; S.t = end; },
        /** Sends the predator on one of the registered flights, from the fly's place at this moment. The looming model starts afresh, as each registered flight did, so a predator that is there at once is not itself seen as an event. `el`: from how many degrees up it comes (the flights' own is 0); `side`: 1 from the right as they do, -1 the same from the left. */
        send(kind, el = 0, side = 1) { if (kind === "alone" || !FLIGHTS.includes(kind)) throw new Error(`send: ${kind} -- loom, recede, pass or vanish`); S.flight = { kind, rows: flightRows(kind).map((r) => r && { ...r, el: r.el + el, az: side < 0 ? -r.az : r.az }), i: 0, from: S.perched ? S.rest : S.P, came: null, fled: false }; fresh(); },
        /** Lightning, now: one of flyStorm's STORMS, somewhere to the fly's right. Returns its direction (degrees), or null when the last one was under LIFE.rest seconds ago (at most one flash a second is shown to anyone). */
        strike(storm = "dusk", number = seed + S.strikes) {
            if (!Object.hasOwn(STORMS, storm)) throw new Error(`strike: ${storm} -- ${Object.keys(STORMS).join(", ")}`); if (S.flash && S.t - S.flash.start < LIFE.rest) return null;
            S.flash = flashFor(S.P, number, STORMS[storm], S.k + 1, 0); S.flashFine = finer(S.flash); S.strikes++; return strikeAz(number);
        },
        /**
         * One step. It may be called again before the last one's promise is kept: the next step's world is then handed to `values` while this one's answer is still on its way, and the steps end in the order they began. A guest acts on what it saw, so with one a step
         * waits for the end of the last. A step goes by the garden as it was when it began, and so do its looming cells: what is changed meanwhile holds from the next. `more` is handed on to `values`.
         */
        step(more) {
            const last = ended, before = begun, wait = before || (S.guest && last), q = wait ? (async () => { await before; if (S.guest) await last; return begin(more); })() : begin(more), calm = q.then(() => {}, () => {}), rec = (async () => { const b = await q, v = await b.values; await last; return end(b, v); })(), done = rec.then(() => {}, () => {});
            begun = calm; ended = done; calm.then(() => { if (begun === calm) begun = null; }); done.then(() => { if (ended === done) ended = null; }); return rec;
        },
    };
    async function begin(more) {
        // the tree first: a step may have to wait for it, and what is changed meanwhile is part of this step. All the rest is done at one go
        let k, t, sky, tree; for (;;) { k = S.k; t = (k + 1) * LIFE.step; const blow = S.blow; sky = S.sky ? skyAtTime(S.sky, t) : null; const sun = S.net ? sunOn(sky) : null; tree = blow && trees.get(blow, [t, (k + 2) * LIFE.step, (k + 3) * LIFE.step], sun); if (!tree || !tree.then) break; const was = S.sky, net = S.net; tree = await tree; if (S.blow === blow && S.sky === was && S.net === net && S.k === k) break; }
        if (S.rain) R.stepRings(S.rings, S.rain, S.t, t); if (k % LIFE.filmEvery === LIFE.filmEvery - 1) R.stepWater(S.water, S.rain, t - LIFE.filmEvery * LIFE.step, t);
        if (S.guest) { const g = S.guest.step({ values: S.seen, alarm: S.alarm, t, wind: S.wind }); S.P = g.P; if (Math.abs(g.turned) > LIFE.ownTurn) fresh(); }
        else if (S.perched) { if (S.wind > 0) { const at = (when) => V.makePose(sitting(S.blow, when, perch())); S.P = S.gaze ? gazePose(S.rest, at(t), at(t - GAZE.lag)) : at(t); } } else if (S.walk) { S.walked += LIFE.walkSpeed * LIFE.step; S.P = walkPose(S.walked); }
        const F = S.flight, row = F ? F.rows[F.i] : null; S.ball = row ? V.bodyAt(S.perched ? { ...S.rest, eye: S.P.eye } : S.guest ? { ...F.from, eye: S.P.eye } : F.from, row.az, row.el, row.dist, B.STIM.r) : null; S.t = t; if (row && !F.came && row.theta >= LIFE.near) F.came = wayTo(S.P, S.ball.c);
        const f = S.flash, lit = f ? lightAt(f, t, t + LIFE.step) : null; S.held = holdLight(S.held, lit); const q = { k, t, F, row, ball: S.ball, f, R: S.R, held: S.held, guest: S.guest, swaying: S.perched && S.wind > 0, settling: S.settling, over: !!F && ++F.i >= F.rows.length, right: { e: right, model: right.model, screen: right.screen }, left: S.left && S.wide ? { e: other, model: other.model, screen: other.screen } : null };
        S.k++; if (S.settling) S.settling--; if (q.over) S.flight = null;
        const parts = tree && tree.parts, leaves = tree && tree.map ? shadeOver(tree.map, sky, tree.got) : null, shade = S.shadow ? shadeOf(S.ball, sky) : null, flash = lit && { ...lit, segs: f.segs };
        const lightHere = { sky, flash, shade, leaves }, drawn = parts && shadeParts(parts, { leaves, shade, sky, on: lightOn({ sky, flash }) });
        q.values = Promise.resolve(values({ P: S.P, world: { water: S.water, rings: S.ringsOn ? S.rings : null, rain: S.rain, t, flash, tree: S.flowers ? withFlowers(drawn, S.flowers, lightHere) : drawn, sky, pond: S.pond ? pondAtTime(S.pond, t) : null, shade, leaves, treeInPond: true }, opts: { t, ball: S.ball }, held: S.held && { ...S.held, segs: S.flashFine } }, more)); q.values.catch(() => {}); return q;
    }
    function end({ k, t, F, row, ball, f, R, held, guest, swaying, settling, over, right, left }, v) {
        const a = see(right, v, settling), b = left ? see(left, v, settling) : null, spikes = a.spikes + (b ? b.spikes : 0), eye = !b ? null : !b.spikes ? "right" : a.spikes ? "both" : "left";
        if (S.guest === guest) { S.seen = v; S.alarm = spikes ? eye || "right" : null; } const rec = { k, t, values: v, ...a, left: b, flight: F ? F.kind : null, ball, held };
        if (spikes) { if (F) F.fled = true; const e = S.log[S.log.length - 1]; if (e && k - e.last <= 20) { e.last = k; e.spikes += spikes; if (eye && e.eye && e.eye !== eye) e.eye = "both"; } else S.log.push({ t, last: k, spikes, eye, flight: rec.flight, theta: row ? row.theta : null, R, swaying, after: f && t - f.start < LIFE.rest ? Math.max(0, t - f.start) : null }); }
        S.trace.push(b ? [a.nAct, a.v, a.spikes, b.nAct, b.v, b.spikes] : [a.nAct, a.v, a.spikes]); if (S.trace.length > LIFE.keep) S.trace.shift(); if (over && F.kind === "loom" && !F.fled) S.missed.push({ t, R, ...F.came }); return rec;
    }
}

/** Where each cell is drawn: its angle from the eye's axis kept as a distance, the fly's front to the left. [x, y] in degrees, y up. */
export function cellPlaces(eye, azelOf, tangentBasis) {
    const { az, el } = azelOf(eye.axis), { tu, tv } = tangentBasis(az, el), l = Math.hypot(...eye.axis), out = [];
    for (let c = 0; c < eye.n; c++) { const d = [eye.dirs[3 * c], eye.dirs[3 * c + 1], eye.dirs[3 * c + 2]], dot = (a) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2], th = (Math.acos(Math.max(-1, Math.min(1, dot(eye.axis) / l))) * 180) / Math.PI, u = dot(tu), v = dot(tv), q = Math.hypot(u, v) || 1; out.push([(th * u) / q, (th * v) / q]); }
    return out;
}
/** The way from an eye to a place: { az (degrees to the right of straight ahead), el (degrees up), both as the eye is turned }. */
export function wayTo(P, c) { const d = [0, 1, 2].map((i) => c[i] - P.eye[i]), on = (a) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2], f = on(P.f), r = -on(P.l), D = 180 / Math.PI; return { az: Math.atan2(r, f) * D, el: Math.atan2(on(P.u), Math.hypot(f, r)) * D }; }
/** What a predator the fly did not run from says, in plain words: from where it came. */
export function missLine(m) { const a = Math.abs(m.az); return `${m.t.toFixed(2)} s, ${m.R ? m.R + " mm/h" : "dry"}: the fly did not run from a predator ${m.el > 45 ? "above it" : a > LIFE.back ? "behind it, where it has no lens" : a < 30 ? "ahead of it" : (a > 120 ? "behind it " : "") + (m.az > 0 ? "on its right" : "on its left")}`; }
/** What an escape in the log says, in plain words. */
export function escapeLine(e) { const why = { loom: "a predator was coming", recede: "a predator was LEAVING: a false alarm", pass: "a predator was only passing: a false alarm", vanish: "a predator had been there and vanished: a false alarm" }[e.flight] || (e.after === null || e.after === undefined ? (e.swaying ? "the branch it sits on was swaying: a false alarm" : "nothing was there: a false alarm") : "lightning, and nothing there: a false alarm"); return `${e.t.toFixed(2)} s, ${e.R ? e.R + " mm/h" : "dry"}: ${why}${e.theta && e.flight === "loom" ? `, ${Math.round(e.theta)} degrees wide` : ""}${e.eye ? ` (${e.eye === "both" ? "both eyes" : e.eye + " eye"})` : ""}`; }
/** The spheres that make up the fly for a person's view (never drawn in the fly's own eye). `alarm` reddens it. */
export function flyBodies(P, alarm = false) { const at = (f, l, u, r, colour, shine) => ({ c: [0, 1, 2].map((i) => P.eye[i] + f * P.f[i] + l * P.l[i] + u * P.u[i]), r, colour, shine }), dark = alarm ? [0.75, 0.12, 0.08] : [0.16, 0.10, 0.05]; return [at(-0.72, 0, -0.10, 0.30, alarm ? dark : [0.24, 0.15, 0.06], 0.25), at(-0.34, 0, -0.02, 0.24, dark, 0.2), at(-0.06, 0, 0, 0.17, dark, 0.15), at(-0.02, 0.13, 0.03, 0.10, [0.45, 0.04, 0.03], 0.4), at(-0.02, -0.13, 0.03, 0.10, [0.45, 0.04, 0.03], 0.4)]; }
