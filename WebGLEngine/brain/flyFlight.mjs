// WebGLEngine/brain/flyFlight.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyFlight-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 32.
//
// A FLY THAT FLIES IN THE RAIN GARDEN (stage 14a). A guest of the garden's loop (brain/flyRainLife.mjs's setGuest): it flies level and straight, and turns 90 degrees at a time away from what its eyes say is coming.
//   * THE FLOW (createFlow): motion from front to back over each eye, summed from pairs of lenses by the kind of motion detector Tammero and Dickinson (2002, doi 10.1242/jeb.205.3.327) modelled. A published kind of model, not a circuit of this tree.
//   * THE FLY (createFlyer): turns on the garden's own Giant Fiber (the looming cells' alarm) and on the flow. Its speed, height and level flight are ours; it has no wings and no weight.
//   * HOW CLOSE (nearestPart): from a point to the nearest leaf or wood of the birch.
// Units: cm, ticks of 10 ms, radians counterclockwise from above. Pure: no node import, no DOM, no Math.random.
"use strict";
import * as F from "./flyEyeView.mjs";
import * as V from "./flyEngineView.mjs";
import { PART } from "../world/swayTree.mjs";

const DEG = Math.PI / 180, DT = 0.01, share = (tau) => 1 - Math.exp(-DT / tau);
/** Section 32.2's fixed choices. */
export const FLIGHT = Object.freeze({
    speed: 25, turn: 90 * DEG, alarmTicks: 5, flowTicks: 10, rest: 10, settle: 50,   // cm/s; a saccade, and the ticks it takes on an alarm and on the flow; ticks after it without one; ticks at the start without one
    threshold: 12, scale: 1e4, slow: 0.25, delay: 0.035, smooth: 0.05, floor: 0.05,   // the flow it turns at, both eyes together; its unit; s: a lens's own slow mean, the detector's delay, the smoothing; what is added to the mean it is divided by
    from: 15, to: 130, level: 45, near: 3, far: 9, apart: 5.5, off: 4,   // degrees: the lenses in use, how far round and how far from level; a pair's distance, least, most and wished for; how far from the wish it may be
});
/** The four flies: which of the two signals each turns on, and which way. */
export const FLIES = Object.freeze({ BLIND: Object.freeze({ alarm: false, flow: false, way: 1 }), LOOM: Object.freeze({ alarm: true, flow: false, way: 1 }), BOTH: Object.freeze({ alarm: true, flow: true, way: 1 }), WRONG: Object.freeze({ alarm: true, flow: true, way: -1 }) });

/** The pairs of lenses of both eyes (brain/flyBothEyes.mjs's bothEyes): [front lens, the one behind it, eye (0 the right, 1 the left)]. */
export function flowPairs(eye, q = FLIGHT) {
    const half = eye.n / 2, at = Array.from({ length: eye.n }, (_, c) => F.azelOf(eye.dirs.subarray(3 * c, 3 * c + 3))), out = [];
    for (let c = 0; c < eye.n; c++) {
        const e = c < half ? 0 : 1, side = e ? -1 : 1, round = at[c].az * side; if (Math.abs(at[c].el) > q.level || round < q.from || round > q.to) continue; let best = Infinity, b = -1;
        for (let d = e * half; d < (e + 1) * half; d++) { const back = (at[d].az * side - round) * Math.cos(at[c].el * DEG); if (back < q.near || back > q.far) continue; const miss = Math.hypot(back - q.apart, 2 * (at[d].el - at[c].el)); if (miss < best) { best = miss; b = d; } }
        if (best < q.off) out.push([c, b, e]);
    }
    return out;
}

/** The flow over both eyes: { step(values) -> [right, left] (REUSED), fresh() }. Front to back counts up. After fresh() the next values are taken as what it has always seen. */
export function createFlow(eye, q = FLIGHT, pairs = flowPairs(eye, q)) {
    const n = eye.n, count = [0, 0], mean = new Float64Array(n), sharp = new Float64Array(n), late = new Float64Array(n), out = [0, 0], a = share(q.slow), b = share(q.delay), s = share(q.smooth); let begun = false; for (const p of pairs) count[p[2]]++;
    return {
        fresh() { begun = false; },
        step(v) {
            if (!begun) { begun = true; for (let c = 0; c < n; c++) mean[c] = v[c]; sharp.fill(0); late.fill(0); out[0] = out[1] = 0; return out; }
            for (let c = 0; c < n; c++) { mean[c] += a * (v[c] - mean[c]); sharp[c] = (v[c] - mean[c]) / (mean[c] + q.floor); }
            const sum = [0, 0]; for (const [f, g, e] of pairs) sum[e] += late[f] * sharp[g] - sharp[f] * late[g];
            for (let c = 0; c < n; c++) late[c] += b * (sharp[c] - late[c]); for (const e of [0, 1]) out[e] += s * ((q.scale * sum[e]) / count[e] - out[e]); return out;
        },
    };
}

/**
 * The flying fly, a guest for createRainLife: createFlyer({ eye, start: [x, y, z], heading, fly, speed }) -> { S, step }. S: k (ticks flown), at (its eye), th (which way it flies and faces), turns [{ k, by ("alarm" or "flow"), side (what it turned on: "right" or "left"), flow }], flow (what it last had,
 * null while it is not read), left (ticks of the turn still to come), wait. step answers with the pose of its eye now and the turn it has just made.
 */
export function createFlyer({ eye, start, heading, fly = "BOTH", speed = FLIGHT.speed, q = FLIGHT }) {
    const how = FLIES[fly]; if (!how) throw new Error(`createFlyer: ${fly} -- ${Object.keys(FLIES).join(", ")}`); if (!(speed > 0)) throw new Error(`createFlyer: speed ${speed} -- above 0 cm/s`); if (!(start[1] > 0)) throw new Error(`createFlyer: height ${start[1]} -- above the ground`);
    const flow = how.flow || how.alarm ? createFlow(eye, q) : null, S = { k: 0, at: [...start], th: heading, turns: [], flow: null, left: 0, wait: 0 }; let each = 0;
    const begin = (by, side, ticks) => { each = ((side === "right" ? 1 : -1) * how.way * q.turn) / ticks; S.left = ticks; S.turns.push({ k: S.k, by, side, flow: S.flow && [...S.flow] }); };
    const decide = (alarm) => {
        const f = S.flow; if (S.k < q.settle) return;
        if (alarm && how.alarm) begin("alarm", alarm !== "both" ? alarm : f && f[1] > f[0] ? "left" : "right", q.alarmTicks); else if (how.flow && f && f[0] + f[1] > q.threshold) begin("flow", f[0] > f[1] ? "right" : "left", q.flowTicks);
    };
    return {
        S,
        step({ values = null, alarm = null }) {
            if (S.left === 0) { if (flow && S.wait === 0 && values) S.flow = [...flow.step(values)]; else { S.flow = null; if (flow) flow.fresh(); } decide(alarm); if (S.left === 0 && S.wait > 0) S.wait--; }
            let turned = 0; if (S.left > 0) { turned = each; S.th += each; if (--S.left === 0) S.wait = q.rest; }
            if (S.k > 0) { S.at[0] += Math.cos(S.th) * speed * DT; S.at[2] -= Math.sin(S.th) * speed * DT; } S.k++;
            return { P: poseOf(S.at, S.th), turned };
        },
    };
}
/** The pose of an eye at `at` that faces level, th counterclockwise from +x. */
export const poseOf = (at, th) => V.makePose({ eye: at, forward: [Math.cos(th), 0, -Math.sin(th)] });

/** How far a point is from the nearest part of a posed birch (world/swayTree.mjs's poseTree), cm: from a leaf's axis, or from the outside of a piece of wood. */
export function nearestPart(parts, at) {
    let best = Infinity; for (let o = 0; o < parts.length; o += PART) {
        const x = at[0] - parts[o], y = at[1] - parts[o + 1], z = at[2] - parts[o + 2], H = parts[o + 3], u = Math.max(-H, Math.min(H, x * parts[o + 4] + y * parts[o + 5] + z * parts[o + 6]));
        const d = Math.sqrt((x - u * parts[o + 4]) ** 2 + (y - u * parts[o + 5]) ** 2 + (z - u * parts[o + 6]) ** 2) - (parts[o + 12] > 0.5 ? parts[o + 7] : 0); if (d < best) best = d;
    } return best;
}
