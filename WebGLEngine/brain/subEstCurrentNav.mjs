// WebGLEngine/brain/subEstCurrentNav.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 16 [SERIES B]" of brain/SUB_FIELD_NAV_WIP.md, the gate is brain/subEstCurrentNav-selfcheck.mjs)
//
// A CURRENT THE VESSEL HAS TO ESTIMATE: FOLLOW-UP 7's crab arm, but the mean current the crab formula is given is not told: once a second the vessel measures (ground velocity minus water velocity), which is the true current at that instant plus a
// sensor error of SIGMA_V on each axis, and the estimate is the average of the last W measurements (the measurements not yet taken counted as ZERO; the `w` arms divide by the number taken so far until W are in). brain/subCurrentNav.mjs (the scenario at
// a strength, the crab formula), brain/subHardNav.mjs (the plan, the field, the vessel) and brain/subNoiseNav.mjs (the deterministic error) are CALLED, not copied and not edited; only the flight loop is written out again.
// OPTIMISTIC, said plainly: the current is uniform in space and varies only in time, the sensor error is white and unbiased, the weight error is not estimated, the plan is made once and only the nose is told the estimate, and the pilot still receives the true
// instantaneous current each tick (as in every flight of this series).
"use strict";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as ST from "./subTask.mjs";
import * as MT from "./missionTask.mjs";
import * as N from "./subFieldNav.mjs";
import * as H from "./subHardNav.mjs";
import * as C from "./subCurrentNav.mjs";
import * as NZ from "./subNoiseNav.mjs";

export const SIGMA_V = 0.07, STREAM = 9000, LATE_S = 90;
export const EST_ARMS = Object.freeze(["any", "any+crab", "est@1", "est@30", "est@90", "est@30w"]), DESIGNATED = "est@30", REFERENCE = "any", CEILING = "any+crab";
export const HELD16 = Object.freeze(N.range(17001, 17060)), SETS = Object.freeze({ dev: H.HARD_SETS.dev, held16: HELD16 });
let MODEL = null;
const navModel = () => MODEL || (MODEL = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })));

/** An arm name -> { kind: "any" | "told" | "est", window, warm } or null: the two fixed names, `est@W` and `est@Ww` for a whole number of seconds W of 1 or more. */
export function parseArm(name) {
    if (name === "any") return { kind: "any", window: 0, warm: false };
    if (name === "any+crab") return { kind: "told", window: 0, warm: false };
    const m = typeof name === "string" ? /^est@([1-9]\d*)(w?)$/.exec(name) : null;
    return m ? { kind: "est", window: Number(m[1]), warm: m[2] === "w" } : null;
}
/** The measurement j (0, 1, ...) of the horizontal current `cur` = [cx, cy] in the scenario of `seed`: the current plus an error of SIGMA_V on each axis (deterministic; its own stream). */
export const measure = (seed, j, cur) => NZ.observe(seed, STREAM, j, [cur[0], cur[1]], SIGMA_V);
/** The estimate from the measurements taken so far (a list of [x, y]): the sum of the last `window` of them over `window` (zero-filled), or over the number there are, at most `window` (warm); [0, 0] before the first. */
export function estimate(taken, window, warm) {
    if (!taken.length) return [0, 0];
    const last = taken.slice(-window), n = warm ? last.length : window;
    return [last.reduce((a, z) => a + z[0], 0) / n, last.reduce((a, z) => a + z[1], 0) / n];
}
const median = (xs) => NZ.quantile(xs, 0.5);

/**
 * Fly one hard-current scenario (at a strength) under `armName`: flyCurrent's flight (the plan once at t = 0 with the ordinary ladder; the field's heading; the crab formula) with the mean current the crab formula is given chosen by the arm: none (`any`), the scenario's own
 * mean (`any+crab`), or the estimate. The record of flyCurrent plus { window, warm, measurements, errMed, errLate } (the estimate's distance from the true mean, the median over the measurements and over those at LATE_S or later; null without any).
 */
export function flyEst(pilot, seed, strength, armName, { seconds = H.SECONDS_HARD, dt = S.DT, model = navModel() } = {}) {
    const A = parseArm(armName); if (!A) throw new Error(`subEstCurrentNav.flyEst: unknown arm "${armName}" (${EST_ARMS.join(", ")})`);
    const sc = C.currentScenario(seed, strength), mean = C.meanOf(sc), st = sc.start, total = Math.round(seconds / dt), obsTicks = Math.max(1, Math.round(NZ.OBS_S / dt));
    const field = H.buildLadderField(H.planShapes(sc, 0, { mode: "now" }), sc.goal, st, { ladder: H.MARGIN_LADDER });
    const sc0 = N.cellOf(field, st.x, st.y), noRoute = !(sc0 && field.dist[sc0.i] < N.BIG);
    let s = S.createState({ pos: [st.x, st.y, -st.depth], speed: st.speed, heading: st.heading, pitch: st.pitch, bank: st.bank, gamma: 0, w: [0, 0, 0], model });
    const clearAt = (x, y, depth, tt) => sc.obstacles.reduce((m, o) => Math.min(m, H.gapTo(o, x, y, depth, tt)), Infinity);
    const taken = [], errs = [], lateErrs = []; let est = [0, 0];
    let status = "timeout", path = 0, minClear = clearAt(st.x, st.y, st.depth, 0), ticks = 0, t = null;
    for (let i = 0; i < total; i++) {
        let target = H.hardTarget("any", s, field, sc.goal, null);
        if (A.kind === "told") target = { ...target, heading: C.crabHeading(target.heading, mean) };
        else if (A.kind === "est") target = { ...target, heading: C.crabHeading(target.heading, est) };
        const cv = ST.currentAt(sc.current, i * dt), cmd = pilot(s, target, cv), res = S.stepSub(model, s, cmd, dt, cv, sc.weightError), px = s.pos[0], py = s.pos[1];
        s = res.state; ticks++;
        if (res.status !== "submerged") { status = res.status; break; }
        const x = s.pos[0], y = s.pos[1], now = (i + 1) * dt;
        if (A.kind === "est" && (i + 1) % obsTicks === 0) {
            taken.push(measure(seed, taken.length, ST.currentAt(sc.current, now))); est = estimate(taken, A.window, A.warm);
            const e = Math.hypot(est[0] - mean[0], est[1] - mean[1]); errs.push(e); if (now >= LATE_S) lateErrs.push(e);
        }
        path += Math.hypot(x - px, y - py);
        const clear = clearAt(x, y, -s.pos[2], now);
        if (clear < minClear) minClear = clear;
        if (clear < 0) { status = "collided"; break; }
        if (x < N.REGION.x0 || x > N.REGION.x1 || y < N.REGION.y0 || y > N.REGION.y1) { status = "left"; break; }
        if (MT.reached(s, sc.goal)) { status = "reached"; t = now; break; }
    }
    return { arm: armName, kind: "hard-current", strength, seed, currentMean: sc.currentMean, status, reached: status === "reached", t, path, chord: Math.hypot(sc.goal.x - st.x, sc.goal.y - st.y), minClearance: minClear, ticks, margin: field.margin, noRoute,
        window: A.window, warm: A.warm, measurements: taken.length, errMed: errs.length ? median(errs) : null, errLate: lateErrs.length ? median(lateErrs) : null };
}
