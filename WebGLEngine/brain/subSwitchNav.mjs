// WebGLEngine/brain/subSwitchNav.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 15" of brain/SUB_FIELD_NAV_WIP.md, written before this file; the study is
// tools/ship/subSwitchStudy.mjs; the gate is brain/subSwitchNav-selfcheck.mjs)
//
// A BELIEF THAT FOLLOWS THE SHIP'S BEHAVIOUR. brain/subNoiseNav.mjs found that no fixed belief about a ship is best in every world: the original schedule is best where ships hold course (and loses where they
// stop), a Kalman filter of the noisy observations is best where they stop (and costs flights where the schedule is true). Here the belief is chosen SHIP BY SHIP, at every observation, between those two: an
// unflagged ship is believed to be where its schedule puts it, a flagged ship where the filter puts it. A ship is flagged when the position residual of its observation against the schedule exceeds DETECT_C x sigma
// at DETECT_M observations in a row (a chi-squared level, derived, not tuned) and stays flagged. The ORACLE arm flags a ship when its TRUE position is ORACLE_M from the schedule: the ceiling of any detector. The
// ships, their rules, the observation, the filter, the scenario, the plan, the field, the yield test and the vessel are subReactNav's, subNoiseNav's and subHardNav's, CALLED, not copied; a fourth behaviour,
// react-mixed (the even ships wait for the vessel, the others hold course), is written here. Only the flight loop is written out again, as subNoiseNav wrote its own, because the BELIEF is what changes.
// OPTIMISTIC, said plainly: the noise is Gaussian, independent, once a second, the same for every ship, nothing is missed; the schedule the detector tests against is the original route told exactly; the vessel's own
// position is exact. No clock, no Math.random.
"use strict";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as ST from "./subTask.mjs";
import * as MT from "./missionTask.mjs";
import * as N from "./subFieldNav.mjs";
import * as H from "./subHardNav.mjs";
import * as R from "./subReactNav.mjs";
import * as NZ from "./subNoiseNav.mjs";

export const DETECT_C = 3.72, DETECT_M = 2, THRESHOLD_FLOOR = 1e-6, ORACLE_M = 5, FALSE_M = 5;
export const BEHAVIOURS = Object.freeze([...R.BEHAVIOURS, "react-mixed"]);
export const NOMINAL = NZ.NOMINAL, EXACT = NZ.EXACT, REFERENCE = NZ.REFERENCE;
export const SWITCH_ARMS = Object.freeze([REFERENCE, NOMINAL, EXACT, "kf@3", "switch@1.5", "switch@3", "switch@6", "oracle@3"]), DESIGNATED = "switch@3";
export const HELD15 = Object.freeze(N.range(16001, 16060)), SETS = Object.freeze({ dev: H.HARD_SETS.dev, held15: HELD15 });
let MODEL = null;
const navModel = () => MODEL || (MODEL = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })));
export const median = (xs) => { if (!xs.length) return null; const a = xs.slice().sort((p, q) => p - q), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };

/** The detector's threshold on the residual's length for an observation error of `sigma`: DETECT_C x sigma, never below THRESHOLD_FLOOR (the control, sigma 0). */
export const threshold = (sigma) => Math.max(DETECT_C * sigma, THRESHOLD_FLOOR);
/** One step of the detector for a ship: `state` is { run (exceedances in a row), flagged }, `d` the length of the residual of the new observation against the schedule. A flagged ship stays flagged. */
export function detectStep(state, d, sigma) {
    if (state.flagged) return state;
    const run = d > threshold(sigma) ? state.run + 1 : 0;
    return { run, flagged: run >= DETECT_M };
}
/** The behaviour of the ship with index `k` among the scenario's ships in a world: react-mixed makes the even ships wait for the vessel (react-stop) and the odd ones hold course (react-none). */
export const shipBehaviour = (behaviour, k) => (behaviour === "react-mixed" ? (k % 2 === 0 ? "react-stop" : "react-none") : behaviour);
/** The arm a name stands for: { kind ("replan", "nominal", "exact", "kf", "switch", "oracle"), sigma }; `kf@s`, `switch@s` and `oracle@s` take any s of 0 or more. Null when it is none of them. */
export function parseArm(name) {
    if (name === REFERENCE) return { kind: "replan", sigma: 0 };
    if (name === NOMINAL) return { kind: "nominal", sigma: 0 };
    if (name === EXACT) return { kind: "exact", sigma: 0 };
    const m = /^(kf|switch|oracle)@(\d+(?:\.\d+)?)$/.exec(String(name));
    return m ? { kind: m[1], sigma: Number(m[2]) } : null;
}
const hardArm = (kind) => (kind === "replan" ? "any+replan" : NOMINAL);
/**
 * How one ship's flag is scored: { falseFlag, delay }. `flagged` is whether the detector (or the oracle) flagged it, `flagAt` the time of the observation that did, `devAt` the time of the first observation at which its TRUE
 * position was more than FALSE_M from its schedule (null if it never was). A flag is FALSE when the ship had not yet left its schedule by FALSE_M (it never did, or it did only later); its delay is the seconds from that
 * departure to the flag, null for a ship that was not flagged or whose flag was false.
 */
export function scoreFlag({ flagged, flagAt, devAt }) {
    if (!flagged) return { falseFlag: false, delay: null };
    const left = devAt !== null && devAt <= flagAt;
    return { falseFlag: !left, delay: left ? flagAt - devAt : null };
}

/**
 * Fly one hard-traffic scenario with `pilot` under `armName` (SWITCH_ARMS, or any `kf@s`, `switch@s`, `oracle@s`) and a ship `behaviour` (BEHAVIOURS). Returns subNoiseNav.flyNoise's record with { ships (the scenario's),
 * flagged (the ships flagged by the end), falseFlags (flagged while their true position was within FALSE_M of the schedule), deviated (the ships whose true position left the schedule by more than FALSE_M at some
 * observation), delay (the median seconds from that moment to the flag, over the ships that did both; null if none) }; the switch and oracle arms flag, every other arm reports 0 flagged.
 */
export function flySwitch(pilot, sc, armName, behaviour, { seconds = H.SECONDS_HARD, dt = S.DT, model = navModel(), ladder = H.MARGIN_LADDER, yieldSpeed = H.YIELD_SPEED, horizon = H.HORIZON_S } = {}) {
    if (!BEHAVIOURS.includes(behaviour)) throw new Error(`subSwitchNav.flySwitch: unknown behaviour "${behaviour}" (${BEHAVIOURS.join(", ")})`);
    const A = parseArm(armName); if (!A) throw new Error(`subSwitchNav.flySwitch: unknown arm "${armName}" (${SWITCH_ARMS.join(", ")})`);
    const { kind, sigma } = A, arm = hardArm(kind), spec = H.ARM_SPEC[arm], total = Math.round(seconds / dt), st = sc.start, every = Math.max(1, Math.round(H.REPLAN_S / dt)), obsTicks = Math.max(1, Math.round(NZ.OBS_S / dt));
    const mode = spec.replan === "predict" ? "predict" : "now", ships = sc.obstacles.map((o) => (o.type === "ship" ? R.shipStart(o) : null)), hist = sc.obstacles.map((o, k) => (ships[k] ? [[o.x, o.y]] : null));
    const closed = behaviour === "react-none", idx = new Map(sc.obstacles.map((o, k) => [o, k]));
    const shipIdx = new Map(); let ns = 0; sc.obstacles.forEach((o, k) => { if (ships[k]) shipIdx.set(k, ns++); });
    const filtered = kind === "kf" || kind === "switch" || kind === "oracle";
    // the trackers: every observation of every ship (observation 0 at the start), the filter's two axes after the last one, the detector's state, the flag time and the first time the ship truly left its schedule
    const trk = sc.obstacles.map((o, k) => (ships[k] ? { obs: [NZ.observe(sc.seed, k, 0, [o.x, o.y], sigma)], kf: null, det: { run: 0, flagged: false }, flagAt: null, devAt: null } : null));
    const kfOf = (k) => { const T = trk[k]; if (!T.kf) T.kf = [NZ.kfInit(T.obs[0][0], ships[k].nvx, sigma), NZ.kfInit(T.obs[0][1], ships[k].nvy, sigma)]; return T.kf; };
    if (filtered) sc.obstacles.forEach((o, k) => { if (ships[k]) kfOf(k); });
    let now = 0, tick = 0;
    const actualAt = (o, tt) => (ships[idx.get(o)] && !closed ? (tt === now ? [ships[idx.get(o)].x, ships[idx.get(o)].y] : H.posAt(o, tt)) : H.posAt(o, tt));
    const kfBelief = (k, tt) => { const f = trk[k].kf, tObs = (trk[k].obs.length - 1) * NZ.OBS_S; return [f[0].p + f[0].v * (tt - tObs), f[1].p + f[1].v * (tt - tObs)]; };
    const beliefAt = (o, tt) => {
        const k = idx.get(o);
        if (!ships[k]) return H.posAt(o, tt);
        if (kind === "replan") return actualAt(o, tt);
        if (kind === "nominal") return H.posAt(o, tt);
        const sh = ships[k];
        if (kind === "exact") { const v = R.estimateVel(hist[k], tick, dt, [sh.nvx, sh.nvy]); return [sh.x + v[0] * (tt - now), sh.y + v[1] * (tt - now)]; }
        if (kind === "kf") return kfBelief(k, tt);
        return trk[k].det.flagged ? kfBelief(k, tt) : H.posAt(o, tt);   // switch and oracle
    };
    const planAt = kind === "replan" ? actualAt : beliefAt;
    let field = spec.field ? H.buildLadderField(H.planShapes(sc, 0, { mode, blind: spec.blind, horizon }), sc.goal, st, { ladder, edgeExtra: spec.edge }) : null, replans = 0;
    const field0 = field, sc0 = field ? N.cellOf(field, st.x, st.y) : null, noRoute = field ? !(sc0 && field.dist[sc0.i] < N.BIG) : false;
    let s = S.createState({ pos: [st.x, st.y, -st.depth], speed: st.speed, heading: st.heading, pitch: st.pitch, bank: st.bank, gamma: 0, w: [0, 0, 0], model });
    const clearAt = (x, y, depth, tt) => sc.obstacles.reduce((m, o) => Math.min(m, H.gapTo(o, x, y, depth, tt, actualAt)), Infinity);
    let status = "timeout", path = 0, minClear = clearAt(st.x, st.y, st.depth, 0), ticks = 0, t = null, hit = null;
    for (let i = 0; i < total; i++) {
        now = i * dt; tick = i;
        if (spec.replan !== "none" && i > 0 && i % every === 0) { field = H.buildLadderField(H.planShapes(sc, now, { mode, blind: spec.blind, horizon, at: planAt }), sc.goal, { x: s.pos[0], y: s.pos[1] }, { ladder, own: { x: s.pos[0], y: s.pos[1] }, edgeExtra: spec.edge }); replans++; }
        const target = H.hardTarget(arm, s, field, sc.goal, { obstacles: sc.obstacles, t: now, at: planAt, minDepth: sc.minDepth, yieldSpeed }), cv = ST.currentAt(sc.current, now), cmd = pilot(s, target, cv), res = S.stepSub(model, s, cmd, dt, cv, sc.weightError);
        const px = s.pos[0], py = s.pos[1], vel = R.vesselVel(s), vessel = { x: px, y: py, vx: vel[0], vy: vel[1] };
        s = res.state; ticks++;
        if (!closed) sc.obstacles.forEach((o, k) => { if (ships[k]) { ships[k] = R.stepShip(ships[k], shipBehaviour(behaviour, shipIdx.get(k)), o.r, vessel, dt); hist[k].push([ships[k].x, ships[k].y]); } });
        else sc.obstacles.forEach((o, k) => { if (ships[k]) { const q = H.posAt(o, (i + 1) * dt); ships[k] = { ...ships[k], x: q[0], y: q[1] }; hist[k].push(q); } });
        if ((i + 1) % obsTicks === 0) sc.obstacles.forEach((o, k) => {
            if (!ships[k]) return;
            const T = trk[k], j = T.obs.length, tObs = j * NZ.OBS_S, z = NZ.observe(sc.seed, k, j, [ships[k].x, ships[k].y], sigma), sched = H.posAt(o, tObs);
            T.obs.push(z);
            if (filtered) T.kf = [NZ.kfStep(kfOf(k)[0], z[0], NZ.OBS_S, NZ.SIGMA_A, sigma), NZ.kfStep(kfOf(k)[1], z[1], NZ.OBS_S, NZ.SIGMA_A, sigma)];
            const dev = Math.hypot(ships[k].x - sched[0], ships[k].y - sched[1]);   // the TRUTH, for the oracle and the scoring
            if (T.devAt === null && dev > FALSE_M) T.devAt = tObs;
            if (kind === "switch") { const was = T.det.flagged; T.det = detectStep(T.det, Math.hypot(z[0] - sched[0], z[1] - sched[1]), sigma); if (!was && T.det.flagged) T.flagAt = tObs; }
            else if (kind === "oracle" && !T.det.flagged && dev > ORACLE_M) { T.det = { run: DETECT_M, flagged: true }; T.flagAt = tObs; }
        });
        if (res.status !== "submerged") { status = res.status; break; }
        const x = s.pos[0], y = s.pos[1], nowT = (i + 1) * dt;
        path += Math.hypot(x - px, y - py);
        now = nowT;
        const clear = clearAt(x, y, -s.pos[2], nowT);
        if (clear < minClear) minClear = clear;
        if (clear < 0) { status = "collided"; hit = (sc.obstacles.find((o) => H.gapTo(o, x, y, -s.pos[2], nowT, actualAt) < 0) || {}).type || null; break; }
        if (x < N.REGION.x0 || x > N.REGION.x1 || y < N.REGION.y0 || y > N.REGION.y1) { status = "left"; break; }
        if (MT.reached(s, sc.goal)) { status = "reached"; t = nowT; break; }
    }
    const T_ = trk.filter(Boolean), scored = T_.map((T) => scoreFlag({ flagged: T.det.flagged, flagAt: T.flagAt, devAt: T.devAt })), delays = scored.filter((x) => x.delay !== null).map((x) => x.delay);
    return { arm: armName, behaviour, kind: sc.kind, seed: sc.seed, gap: sc.gapWidth, shipSpeed: sc.shipSpeed, currentMean: sc.currentMean, blocked: sc.blocked, status, hit, reached: status === "reached", t, path, chord: Math.hypot(sc.goal.x - st.x, sc.goal.y - st.y),
        minClearance: minClear, ticks, margin: field0 ? field0.margin : null, marginLast: field ? field.margin : null, noRoute, replans, sigma, filter: kind, ships: T_.length, flagged: T_.filter((T) => T.det.flagged).length,
        falseFlags: scored.filter((x) => x.falseFlag).length, deviated: T_.filter((T) => T.devAt !== null).length, delay: median(delays) };
}
