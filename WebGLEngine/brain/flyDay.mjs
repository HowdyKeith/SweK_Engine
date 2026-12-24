// WebGLEngine/brain/flyDay.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyDay-selfcheck.mjs (pure) and tools/ship/flyDayRun-selfcheck.mjs (the key path and the page).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 6 and 6.1 (committed before this file existed).
//
// A DAY IN THE LIFE, STAGE 1: THE THREAT ACT. One fly, one predator, one world clock of 10 ms (the looming model's step). Every frame:
//   the world's scene (the predator where its world path puts it) seen from the fly's CURRENT pose -> the eye's cell values (the card's frame in a page, the answer key in node: injected) -> the bridge
//   (flyEyeToFrame.eyeFrame, MOSAIC) -> the connectome model's step (N_act) -> the Giant Fiber, ONLINE (bit-equal to flyEmdLplc2Gf.gfSimulate over the same series) -> the takeoff, from the frame after the first spike.
// The takeoff is a SCRIPTED stand-in for the jump (6.1): the eye moves away from the predator's horizontal direction at the spike, at 60 cm/s, climbing at 30 degrees; the body's orientation is unchanged.
// Pure: no node import, no device, no DOM. A page passes the card's frame as the value source and performance.now as the clock; the gates pass the key path or scripted pieces.
"use strict";
import * as V from "./flyEngineView.mjs";
import * as B from "./flyEyeToFrame.mjs";
import * as M from "./flyEmdLplc2Gf.mjs";

/** 6.1's fixed choices: the seeds' band around section 47's geometry, the seeds, the takeoff, the world step, D4's window and ratio. */
export const DAY_THREAT = Object.freeze({
    kinds: Object.freeze(["loom", "recede", "pass"]), seeds: Object.freeze([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
    az: Object.freeze([50, 70]), el: Object.freeze([-5, 5]), speed: Object.freeze([25, 35]),
    takeoff: Object.freeze({ speed: 60, climbDeg: 30 }), step: B.STIM.step, r: B.STIM.r,
    d4: Object.freeze({ frames: 20, ratio: 0.5 }),
    reference: Object.freeze({ az: B.STIM.az, el: B.STIM.el, speed: B.STIM.speed }),
    // stage 1b (section 7): the lead-ins, their length, where the blank sky hides the ball, the fresh seeds and the two not-blind extras
    leads: Object.freeze(["none", "sky", "runup"]), leadFrames: 50, hide: Object.freeze({ az: -120, el: 0, dist: 1000 }),
    seeds1b: Object.freeze([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]), extras1b: Object.freeze([Object.freeze({ kind: "pass", seed: 1 }), Object.freeze({ kind: "pass", seed: 9 })]),
});

/** mulberry32: a fixed 32-bit generator, so a seed gives the same draws in every engine. */
export function mulberry32(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** One flight's geometry: { kind, seed, az, el, speed }. seed null gives section 47's own geometry (D2). */
export function threatSpec(kind, seed = null) {
    if (!DAY_THREAT.kinds.includes(kind)) throw new Error(`threatSpec: kind ${kind} -- loom, recede or pass`);
    if (seed === null) return Object.freeze({ kind, seed: null, ...DAY_THREAT.reference });
    if (!Number.isInteger(seed) || seed < 1) throw new Error(`threatSpec: seed ${seed} -- a whole number, at least 1 (or null for section 47's geometry)`);
    const g = mulberry32(seed * 7919 + DAY_THREAT.kinds.indexOf(kind)), lerp = ([lo, hi]) => lo + (hi - lo) * g();
    return Object.freeze({ kind, seed, az: lerp(DAY_THREAT.az), el: lerp(DAY_THREAT.el), speed: lerp(DAY_THREAT.speed) });
}

/**
 * The lead-in rows before a flight (section 7), `frames` of them, in time order. "none": no rows. "sky": the ball hidden (DAY_THREAT.hide) every frame. "runup": the flight continued backwards at its own speed --
 * LOOM from further along its line (dist d0 + speed x step x j), PASS from further back on its circle (flyEyeToFrame.stimulus's azimuth formula at i = -j); RECEDE cannot run up (its path would pass through the
 * fly), so its lead is the ball HELD at its first place (which leaves the model as with no lead: the first frame only stores the picture and a still picture gives no high-pass output).
 */
export function leadRows(spec, rows, lead = "none", frames = DAY_THREAT.leadFrames) {
    if (!DAY_THREAT.leads.includes(lead)) throw new Error(`leadRows: lead ${lead} -- none, sky or runup`);
    if (lead === "none") return [];
    if (!Number.isInteger(frames) || frames < 1) throw new Error(`leadRows: frames ${frames} -- a whole number, at least 1`);
    const r = DAY_THREAT.r, js = Array.from({ length: frames }, (_, i) => frames - i);   // j = frames ... 1: the row j frames before the flight's first
    if (lead === "sky") { const H = DAY_THREAT.hide; return js.map(() => ({ az: H.az, el: H.el, dist: H.dist, theta: B.ballAngleDeg(r, H.dist), lead: "sky" })); }
    if (spec.kind === "loom") { const d0 = rows[0].dist, v = spec.speed * DAY_THREAT.step; return js.map((j) => { const dist = d0 - v * -j; return { az: spec.az, el: spec.el, dist, theta: B.ballAngleDeg(r, dist), lead: "runup" }; }); }
    if (spec.kind === "pass") { const n = rows.length, half = B.STIM.passHalfSpanDeg, dist = rows[0].dist; return js.map((j) => ({ az: spec.az - half + (2 * half * -j) / (n - 1), el: spec.el, dist, theta: rows[0].theta, lead: "runup" })); }
    return js.map(() => ({ ...rows[0], lead: "hold" }));
}

/** The predator's world path: the lead's rows then the measuring flight's rows, and the ball's world centre at each, from the first pose P0. { rows, centres, P0, leadFrames }. */
export function threatPath(spec, P0 = V.makePose(), lead = "none") {
    const flight = B.stimulus(spec.kind, { az: spec.az, el: spec.el, speed: spec.speed }), pre = leadRows(spec, flight, lead), rows = [...pre, ...flight];
    return { rows, centres: rows.map((row) => V.bodyAt(P0, row.az, row.el, row.dist, DAY_THREAT.r).c), P0, leadFrames: pre.length };
}

/** The scene of one world frame: the ground off (a flat sky, as section 47's flights), the predator at its centre. Equal to flyEyeToFrame.sceneOf(P0, row) when the centre is bodyAt's. */
export const worldScene = (c, r = DAY_THREAT.r) => V.makeScene({ ground: false, balls: [{ c, r, kind: "ball" }] });

/**
 * The Giant Fiber, online: step(nAct) takes one frame's active count and returns { V, spiked, spikes } after that frame. Its arithmetic is flyEmdLplc2Gf's gfInput and lifRun in the same order,
 * so the spikes and potentials over a series are bit-equal to gfSimulate's (a gate row).
 */
export function createGfOnline(params = {}) {
    const P = { ...M.PARAMS, ...params }, sub = Math.round(P.step / P.rkStep), dt = P.rkStep, f = (v, I) => (-v + P.eLeak + P.R * I) / P.tauM;
    let v = P.eLeak, t = 0, prev = 0;
    const spikes = [], Vs = [];
    return {
        spikes, V: Vs,
        step(n) {
            const I = t === 0 ? 0 : P.w * (n / 1000) * ((n - prev) / 1000 / P.step);
            let spiked = false;
            for (let s = 0; s < sub; s++) {
                const k1 = f(v, I), k2 = f(v + 0.5 * dt * k1, I), k3 = f(v + 0.5 * dt * k2, I), k4 = f(v + dt * k3, I);
                v += (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
                if (v < P.vMin) v = P.vMin;
                if (v >= P.vTh) { spikes.push(t * P.step + (s + 1) * dt); v = P.vRe; spiked = true; }
            }
            Vs.push(v); prev = n; t++;
            return { V: v, spiked, spikes: spikes.length };
        },
    };
}

const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len3 = (a) => Math.hypot(a[0], a[1], a[2]);

/** The takeoff's velocity (cm/s, world), away from the predator's horizontal direction as seen from `eye`, climbing at DAY_THREAT.takeoff.climbDeg. World up is +y (flyEngineView's pose). */
export function takeoffVelocity(eye, predator, { speed = DAY_THREAT.takeoff.speed, climbDeg = DAY_THREAT.takeoff.climbDeg } = {}) {
    const d = sub3(eye, predator), h = Math.hypot(d[0], d[2]);
    const hx = h > 0 ? d[0] / h : -1, hz = h > 0 ? d[2] / h : 0, c = Math.cos(climbDeg * Math.PI / 180), s = Math.sin(climbDeg * Math.PI / 180);
    return [speed * c * hx, speed * s, speed * c * hz];
}

/**
 * One flight of the threat act. env = { spec, takeoff (true), values(view) -> cell values (async allowed), map (the bridge's), model (createModel or createFastModel's), nUnits (the model's units), now, onFrame(record, state) }.
 * The Giant Fiber is driven by N_act x w h / nUnits, flyChain.readNAct's scale, so a series gives the chain's spikes; `nAct` in the result is the unscaled count.
 * Returns { spec, frames, records: [{ k, eye, dist, theta, nAct, V, spikes, ms: { values, bridge, step, gf, frame } }], spikes (seconds), nAct, takeoffFrame, firstSpikeFrame, thetaLoom }.
 * thetaLoom is the predator's angle on the path's rows (what it would be without the takeoff). env.lead ("none", "sky", "runup"; section 7) puts DAY_THREAT.leadFrames lead rows before the flight;
 * every frame index (takeoffFrame, firstSpikeFrame, records) counts them.
 * env.sceneOf(c, k, P) (stage 5, section 13: the stealth toggle's striped predator) gives frame k's scene from the predator's centre c and the fly's pose P; absent, it is worldScene(c), and nothing else changes.
 */
export async function runThreat(env) {
    const { spec, takeoff = true, values, map, model, nUnits, lead = "none", w = B.FRAME.w, h = B.FRAME.h, now = () => 0, onFrame = null, gfParams = {}, sceneOf = null } = env || {};
    if (!spec || !DAY_THREAT.kinds.includes(spec.kind)) throw new Error("runThreat: spec -- threatSpec's");
    if (typeof values !== "function") throw new Error("runThreat: values(view) -- the eye's cell values for { eye, P, scene }");
    if (!map || typeof map !== "object") throw new Error("runThreat: map -- the bridge's (flyEyeToFrame.makeFrameMap)");
    if (!model || typeof model.step !== "function") throw new Error("runThreat: model -- a model with step(frame)");
    if (!Number.isInteger(nUnits) || nUnits < 1) throw new Error(`runThreat: nUnits ${nUnits} -- the model's unit count (the Giant Fiber is driven by N_act x w h / nUnits, as flyChain.readNAct)`);
    if (sceneOf !== null && typeof sceneOf !== "function") throw new Error("runThreat: sceneOf -- a function (c, k, P) -> the frame's scene, or absent");
    const scale = (w * h) / nUnits;
    const path = threatPath(spec, V.makePose(), lead), gf = createGfOnline(gfParams), r = DAY_THREAT.r, dtS = DAY_THREAT.step;
    let P = path.P0, vel = null, takeoffFrame = null, firstSpikeFrame = null;
    const records = [], nAct = [];
    for (let k = 0; k < path.rows.length; k++) {
        const t0 = now(), c = path.centres[k], scene = sceneOf ? sceneOf(c, k, P) : worldScene(c), view = { eye: P.eye, P, scene };
        const v = await values(view), t1 = now();
        const img = B.eyeFrame(map, v), t2 = now();
        const st = model.step(img), t3 = now();
        const g = gf.step(st.nAct * scale), t4 = now();   // flyChain.readNAct's scale: the lattice's count as the paper's unit density
        nAct.push(st.nAct);
        const dist = len3(sub3(c, P.eye)), theta = B.ballAngleDeg(r, dist);
        const rec = { k, eye: [P.eye[0], P.eye[1], P.eye[2]], dist, theta, nAct: st.nAct, V: g.V, spikes: g.spikes, ms: { values: t1 - t0,  /* values includes the world's scene for this frame */ bridge: t2 - t1, step: t3 - t2, gf: t4 - t3, frame: t4 - t0 } };
        if (g.spiked && firstSpikeFrame === null) firstSpikeFrame = k;
        if (takeoff && g.spiked && takeoffFrame === null) { takeoffFrame = k; vel = takeoffVelocity(P.eye, c); }
        records.push(rec);
        if (onFrame) await onFrame(rec, { P, scene, values: v, img, active: st.active, takeoffFrame });
        if (vel) P = V.makePose({ eye: [P.eye[0] + vel[0] * dtS, P.eye[1] + vel[1] * dtS, P.eye[2] + vel[2] * dtS] });
    }
    return { spec, lead, leadFrames: path.leadFrames, frames: records.length, records, spikes: gf.spikes.slice(), V: gf.V.slice(), nAct, takeoffFrame, firstSpikeFrame, thetaLoom: path.rows.map((row) => row.theta) };
}

/** D4 on one LOOM run with the takeoff: within DAY_THREAT.d4.frames after the takeoff frame, a frame whose angle step is at most ratio x the measuring flight's step there. { held, frame }. */
export function d4Of(run, { frames = DAY_THREAT.d4.frames, ratio = DAY_THREAT.d4.ratio } = {}) {
    if (run.takeoffFrame === null) return { held: false, frame: null };
    const th = run.records.map((x) => x.theta), tl = run.thetaLoom;
    for (let k = run.takeoffFrame + 1; k <= Math.min(th.length - 1, run.takeoffFrame + frames); k++) if (th[k] - th[k - 1] <= ratio * (tl[k] - tl[k - 1])) return { held: true, frame: k };
    return { held: false, frame: null };
}

/** D1 on one run: LOOM must take off (a spike, and the takeoff before the flight's last frame), RECEDE and PASS must not spike at all. */
export function d1Of(run) {
    if (run.spec.kind === "loom") return run.takeoffFrame !== null && run.takeoffFrame < run.frames - 1;
    return run.spikes.length === 0;
}

/** The registered experiment this module serves. */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_DAY_DEMO_WIP.md", section: 6, rows: Object.freeze(["D1", "D2", "D3", "D4"]) });
