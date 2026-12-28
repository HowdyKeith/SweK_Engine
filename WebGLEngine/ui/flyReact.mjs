// WebGLEngine/ui/flyReact.mjs -- 2026-12-27 -- THE FLY'S JUMP, FROM A PICTURE: something growing fast in a game's window fires it.
//
// The model is brain/flyEmdLplc2Gf.mjs's (motion detectors, LPLC2 units, the giant fibre; Zhao et al. 2023), fed the picture 152 pixels wide. It answers to things growing, not to things sliding or
// shrinking. Whoever walks makes everything grow, so it is listened to only while the one whose eye it is stands still: STANDING where a game says so (ui/flyQuake.js), PICTURE where only the picture can.
// A reimplementation from a paper, not a fly.
"use strict";
import { createModel, PARAMS } from "../brain/flyEmdLplc2Gf.mjs";

export const WIDE = 128, STEP = 0.05, AGAIN = 0.8, RF = 60;
const DEG = 180 / Math.PI;

/**
 * For an eye that knows when it stands still (ui/flyQuake.js): `block` averages squares of so many pixels, down to a fly's sharpness (128 pixels across 90 degrees and 8: 5.6 degrees each), before the model sees it.
 * Chosen by measuring, 2026-12-27, on 4 levels of LibreQuake with what was really there written down beside each picture, then tried on others: standing, with nothing alive in sight, it jumped 0 times in
 * 23 s where the settings below did 19 times. A sharper picture reads torches, water and the coarse steps of a dark wall as growth.
 */
export const STANDING = Object.freeze({ block: 8, rf: 3.2, step: 1 / 15, more: Object.freeze({ L0: 10, L1: 10, w: 400 }) });

/** For a game's window, where nobody says whether you stand still: that is read off the picture (shifted, below), and the model is listened to only then. 128 pixels wide.
 * Measured 2026-12-27 on Quake's own screen (LibreQuake, a pretend player, the game's list of what lives there beside each picture). Chosen on 5 recordings and scored on 6 others, twice: the flash was taken out in between,
 * for a torch in the check, not for them. At something alive 22 of 26 jumps (before: 108 of 161), where something alive was in view 70% of the time; with everything alive taken out, 3.5 jumps a minute (before: 29).
 * It notices less: 12 of 65 comings, before 48. Moving is taken for standing 24% of the time, most in one level (61%). A picture too plain to tell gives no jumps.
 * Then on Doom's (ViZDoom, Freedoom's levels, the same player), with nothing changed for it: with everything alive taken out 1.5 and 2.0 jumps a minute on 6 and 5 levels (before: 24.8 and 20.8); with monsters, on 7 levels,
 * 45 of 52 jumps at something alive (before: 147 of 203), something alive in view 77% of the time, 5 of 19 comings noticed (before: 7). A slower eye with a stronger response (L 10, w 1600, rf 14) did better on the
 * levels it was picked on, and no better on others, so it was left. Not tried: a game with smooth modern lighting, such as Skyrim or Fallout. */
export const PICTURE = Object.freeze({ block: 4, rf: 10, step: STEP, more: Object.freeze({ L0: 3, L1: 3, w: 400 }), watch: Object.freeze({ share: 0.4, calm: 1 }) });

/**
 * How much of a picture has moved since another, 0..1: patches of 16 pixels that are found again better somewhere up to 4 pixels away than where they were, less their own brightness, so that a torch's flicker moves
 * none. Counted at the left and at the right of the picture, and the calmer side told: walking or looking about moves both, something coming leaves one alone. 1 where it is too plain to say. grey: 0..255.
 */
export function shifted(a, b, w, h) {
    const B = 16, R = 4; const seen = [0, 0, 0], moved = [0, 0, 0];
    for (let by = R; by + B + R <= h; by += 12) for (let bx = R; bx + B + R <= w; bx += 13) {
        let mean = 0, vary = 0; for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) mean += a[(by + y) * w + bx + x]; mean /= B * B; for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) vary += (a[(by + y) * w + bx + x] - mean) ** 2;
        if (vary / (B * B) < 4) continue; const side = Math.min(2, Math.floor(3 * (bx + B / 2) / w)); seen[side]++; let here = 0, best = Infinity;
        for (let oy = -R; oy <= R; oy++) for (let ox = -R; ox <= R; ox++) {
            let s = 0, q = 0; for (let y = 0; y < B; y += 2) for (let x = (y >> 1) & 1; x < B; x += 2) { const d = a[(by + y) * w + bx + x] - b[(by + y + oy) * w + bx + x + ox]; s += d; q += d * d; }
            const e = q / 64 - (s / 64) ** 2; if (!ox && !oy) here = e; else if (e < best) best = e;
        }
        if (here > 1 && best < 0.8 * here) moved[side]++;
    }
    const calmer = [0, 2].filter((i) => seen[i] >= 3).map((i) => moved[i] / seen[i]); return calmer.length ? Math.min(...calmer) : 1;
}

/** push(rgba, w, h, seconds) -> null, or { side: "left" | "ahead" | "right", az and up (degrees, right and up are positive), x, y (0..1 in the picture) } when it jumps. */
export function createReactor({ fov = 90, block = 1, rf = RF, step = STEP, more = {}, watch = null } = {}) {
    const P = { ...PARAMS, step, rfSide: rf, ...more };
    let model = null, size = "", V = PARAMS.eLeak, before = 0, owed = 0, quiet = 0, wide = fov;
    let first = null;
    const settle = () => { first = null; V = PARAMS.eLeak; before = 0; if (model) model.reset(); };
    // whether the one whose eye it is stands still, from the picture alone
    let past = [], calm = 0;
    function stands(grey, w, h) {
        past.push(grey); if (past.length > 3) past.shift(); if (past.length < 3 || past[0].length !== grey.length) { if (past[0].length !== grey.length) past = [grey]; calm = 0; return false; }
        calm = shifted(grey, past[0], w, h) < watch.share ? calm + 1 : 0; return calm >= watch.calm;
    }
    return {
        get still() { return calm > 0; },
        set fov(v) { wide = v; }, reset: settle,
        push(rgba, w, h, dt) {
            if (dt > 0.5) { settle(); owed = 0; quiet = Math.max(0, quiet - dt); return null; }   // the page stood still: what is new is not motion
            owed += dt; if (owed < step * 0.9) return null; const passed = owed; owed = 0; quiet = Math.max(0, quiet - passed);
            const n = block, sharp = w, tall = h; w = Math.floor(w / n); h = Math.floor(h / n); if (w < 4 || h < 4) return null;   // 2026-12-28 -- a window more than eight times as wide as it is high: too little of a picture for the model, which said so by throwing, in the town's own loop
            if (w + "x" + h !== size) { size = w + "x" + h; model = createModel({ w, h, params: P }); settle(); }
            const grey = new Float32Array(sharp * tall), data = new Float32Array(w * h); for (let i = 0; i < grey.length; i++) grey[i] = 0.2126 * rgba[4 * i] + 0.7152 * rgba[4 * i + 1] + 0.0722 * rgba[4 * i + 2];
            if (watch && !stands(grey, sharp, tall)) { settle(); return null; }
            for (let y = 0; y < h * n; y++) for (let x = 0; x < w * n; x++) data[Math.floor(y / n) * w + Math.floor(x / n)] += grey[y * sharp + x] / (255 * n * n);
            if (watch) {   // a flash or a flicker of the whole picture is taken out: the middle one of the cells' own changes of brightness since it began to listen
                if (!first) first = Float32Array.from(data); const by = Float32Array.from(data, (v, i) => (v + 0.004) / (first[i] + 0.004)).sort()[data.length >> 1]; for (let i = 0; i < data.length; i++) data[i] /= by;
            }
            const r = model.step({ w, h, data }), count = r.nAct * n * n, current = P.w * (count / 1000) * ((count - before) / 1000 / step); before = count;
            const rest = PARAMS.eLeak + current; V = rest + (V - rest) * Math.exp(-step / P.tauM); if (V < PARAMS.vMin) V = PARAMS.vMin;
            if (V < PARAMS.vTh) return null; V = PARAMS.vRe; if (quiet > 0 || !r.nAct) return null; quiet = AGAIN;
            let x = 0, y = 0; for (let k = 0; k < r.active.length; k++) if (r.active[k]) { x += k % w; y += Math.floor(k / w); } x = (x / r.nAct + 0.5) / w; y = (y / r.nAct + 0.5) / h;
            const az = DEG * Math.atan((2 * x - 1) * Math.tan(wide / 2 / DEG));
            return { up: DEG * Math.atan((1 - 2 * y) * (h / w) * Math.tan(wide / 2 / DEG) * Math.cos(az / DEG)), side: az < -12 ? "left" : az > 12 ? "right" : "ahead", az, x, y };
        },
    };
}

/** Which way the views ahead, left and right look, in degrees to the left. */
export const ASKEW = Object.freeze([0, 90, -90]);
/** WHERE MOST MOVES, for a fly that shoots (ui/flyDoom.mjs, ui/flyQuake.js); not the brain's. The three views lie side by side at the left of a picture `wide` of them across, each `side` pixels across and 90 degrees; seen are `tall` rows of it from `top`.
 * push(rgba) -> null, or { left, up } in degrees: the place where most has changed since `lag` pushes ago, by more than `by` and `share` of what it was. While it stands and nothing flickers, that is something alive, a door, or a wall with a
 * moving picture on it. least: of cells 1/32 across. fresh: a cell that has changed before while it stood is left out, for a torch flickers where it is and what lives goes on; it then looks twice before it says anything. */
export function createMover({ side = 128, top = 0, tall = side, lag = 3, least = 3, by = 5, share = 0.05, fresh = false } = {}) {
    const N = 32, cell = side / N; let past = [], looks = 0; const stale = new Uint8Array(3 * N * N);
    return { reset() { past = []; looks = 0; stale.fill(0); }, push(rgba, wide = 5) {
        const now = new Float32Array(3 * N * N); for (let i = 0; i < 3; i++) for (let y = top; y < top + tall; y++) for (let x = 0; x < side; x++) now[(i * N + Math.floor(y / cell)) * N + Math.floor(x / cell)] += rgba[4 * (y * wide * side + i * side + x) + 1] / (cell * cell);
        past.push(now); if (past.length <= lag) return null; const old = past.shift(); let best = 0, found = null; looks++;
        for (let i = 0; i < 3; i++) {
            const cols = new Float32Array(N), rows = new Float32Array(N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = (i * N + y) * N + x; if (!(Math.abs(now[k] - old[k]) > by + share * old[k])) continue; if (!stale[k]) { cols[x]++; rows[x] += y + 0.5; } if (fresh) stale[k] = 1; }
            for (let x = 0; x < N; x++) { let n = 0, at = 0, high = 0; for (let j = Math.max(0, x - 2); j <= Math.min(N - 1, x + 2); j++) { n += cols[j]; at += cols[j] * (j + 0.5); high += rows[j]; } if (n > best) { best = n; const a = Math.atan(2 * at / n / N - 1); found = { left: ASKEW[i] - a * DEG, up: Math.atan((1 - 2 * high / n / N) * Math.cos(a)) * DEG, n }; } }
        }
        return best >= least && (!fresh || looks > 2) ? found : null;
    } };
}

/** What a jump presses: away from the thing, or the jump key. */
export const KEYS = Object.freeze({ move: Object.freeze({ left: ["d"], right: ["a"], ahead: ["s"] }), jump: Object.freeze({ left: ["space"], right: ["space"], ahead: ["space"] }) });
