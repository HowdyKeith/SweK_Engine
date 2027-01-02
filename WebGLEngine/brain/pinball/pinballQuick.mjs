// WebGLEngine/brain/pinball/pinballQuick.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE PINBALL TABLES OF ROUNDS 6 TO XR, STEPPED IN WEBASSEMBLY (brain/pinball/pinballQuick.cpp), for trainings. A simulation stays the object it was, with every field where it was; only its tick is worked out
// elsewhere, to the same bit (tools/ship/quickLives-selfcheck.mjs). Where it cannot be had -- no WebAssembly, or an engine whose Math.hypot is not V8's -- the simulation is handed back as it came.
//
//   quickTable(sim)     the same sim, its tick replaced, for a PinballSimV, PinballSimX or PinballSimXR (not for a class made from one: it may step another way); any other sim as it came
//   quickPinball(env)   the same environment, whose sims go through quickTable as it makes them (the environments of rounds 8 on keep theirs in `sim`)
//   inUse()             whether the built file can be used here
//   PINBALL_SHA, PINBALL_WASM   the first 16 hex digits of the sha-256 of the source it was built from, and the built file as text
// BUILD (clang 18, from brain/pinball): the command of brain/rl/quickLives.mjs, without -msimd128. Pure: no I/O, no clock, no Math.random.
"use strict";
import * as P from "./pinballSim.mjs";
import { LANE_GRACE } from "./pinballTable2.mjs";
import { PinballSimV } from "./pinballVariant.mjs";
import { PinballSimX, MAX_SPEED_X } from "./pinballVariantX.mjs";
import { PinballSimXR, CATCH } from "./pinballVariantXR.mjs";

export const PINBALL_SHA = "b0c0123798f0b3cc";
const MAX_WALLS = 128, MAX_BUMPERS = 16, N = 25, ENDS = [null, "drain", "still", "time", "rest"];   // N: the numbers of a state (the source's SN)

let kernel;   // undefined: not tried; null: cannot be had here
const have = () => {
    if (kernel !== undefined) return kernel;
    try {
        const X = new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob(PINBALL_WASM), (c) => c.charCodeAt(0))), { js: { cos: Math.cos, sin: Math.sin } }).exports, at = (p, n) => new Float64Array(X.memory.buffer, p, n);
        kernel = { X, S: at(X.stateAt(), N), C: at(X.constAt(), 37), W: at(X.wallsAt(), 4 * MAX_WALLS), B: at(X.bumpersAt(), 3 * MAX_BUMPERS), holds: null };
        for (let i = 1, a = 0.37, b = 0.91; i <= 400; i++) { a = (a * 7.13 + 0.1) % 3; b = (b * 5.71 + 0.3) % 0.6; if (!Object.is(Math.hypot(a, -b), X.hypotOf(a, -b)) || !Object.is(Math.hypot(b, a), X.hypotOf(b, a))) { kernel = null; break; } }
    } catch { kernel = null; }
    return kernel;
};
/** See the header. */
export const inUse = () => have() !== null;
/** See the header. */
export function quickTable(sim) {
    const kind = sim && sim.constructor, xr = kind === PinballSimXR; if ((kind !== PinballSimV && kind !== PinballSimX && !xr) || Object.hasOwn(sim, "tick") || !have()) return sim;
    const T = sim.table, [f, g] = T.flippers; if (T.flippers.length !== 2 || T.walls.length > MAX_WALLS || T.bumpers.length > MAX_BUMPERS) return sim;
    const K = kernel, { X, S, C, W, B } = K, again = Object.create(sim); again.launch();   // what a ball that falls back down the lane is launched at; the first launch has been
    const consts = [T.g, xr ? sim.omegaXR : P.FLIP_OMEGA, xr ? sim.capXR : kind === PinballSimX ? MAX_SPEED_X : P.MAX_SPEED, again.vy, sim.bumpersOn ? 1 : 0, xr && sim.catching ? 1 : 0, T.walls.length, T.bumpers.length, sim.playLimit, sim.timeLimit,
        f.x, f.y, f.dir, g.x, g.y, g.dir, xr ? 1 : 0, P.R, P.WALL_E, P.BUMPER_E, P.BUMPER_KICK, P.POINTS_BUMPER, P.FLIP_R, P.FLIP_E, P.FLIP_LEN, P.FLIP_REST, P.FLIP_UP, P.HOLD_LIMIT, P.LANE_X, P.STILL_LIMIT, P.STILL_SPEED, LANE_GRACE,
        CATCH.reach, CATCH.speed, CATCH.upFrac, CATCH.quietS, P.DT];
    sim.tick = (left, right) => {
        if (K.holds !== sim) { C.set(consts); T.walls.forEach((w, i) => W.set(w, 4 * i)); T.bumpers.forEach((b, i) => { B[3 * i] = b.x; B[3 * i + 1] = b.y; B[3 * i + 2] = b.r; }); X.table(); K.holds = sim; }
        const [a, b] = sim.flip;
        S[0] = sim.x; S[1] = sim.y; S[2] = sim.vx; S[3] = sim.vy; S[4] = sim.t; S[5] = sim.points; S[6] = sim.bumperHits; S[7] = sim.launches; S[8] = sim.still; S[9] = sim.play; S[10] = sim.done ? 1 : 0; S[11] = 0; S[12] = xr && sim.caught !== null ? sim.caught : -1;
        S[13] = a.ang; S[14] = a.omega; S[15] = a.held; S[16] = a.locked ? 1 : 0; S[18] = b.ang; S[19] = b.omega; S[20] = b.held; S[21] = b.locked ? 1 : 0; if (xr) { S[23] = sim.upAt[0]; S[24] = sim.upAt[1]; }
        const p = X.tick(left ? 1 : 0, right ? 1 : 0, P.ACT_EVERY);
        sim.x = S[0]; sim.y = S[1]; sim.vx = S[2]; sim.vy = S[3]; sim.t = S[4]; sim.points = S[5]; sim.bumperHits = S[6]; sim.launches = S[7]; sim.still = S[8]; sim.play = S[9]; if (S[11] !== 0) { sim.done = true; sim.end = ENDS[S[11]]; } if (xr && S[12] >= 0) sim.caught = S[12];
        a.ang = S[13]; a.omega = S[14]; a.held = S[15]; a.locked = S[16] === 1; b.ang = S[18]; b.omega = S[19]; b.held = S[20]; b.locked = S[21] === 1; if (xr) { sim.upAt[0] = S[23]; sim.upAt[1] = S[24]; }
        return p;
    };
    return sim;
}
/** See the header. */
export function quickPinball(env) {
    let held = env.sim === undefined ? null : env.sim;
    Object.defineProperty(env, "sim", { configurable: true, enumerable: true, get: () => held, set: (s) => { held = s ? quickTable(s) : s; } });
    return env;
}
const PINBALL_WASM = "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";
export { PINBALL_WASM };
