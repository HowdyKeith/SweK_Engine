// WebGLEngine/ui/flyReact.mjs -- 2026-12-27 -- THE FLY'S JUMP, FROM A PICTURE: something growing fast in a game's window fires it.
//
// The model is brain/flyEmdLplc2Gf.mjs's (motion detectors, LPLC2 units, the giant fibre; Zhao et al. 2023), fed the picture 152 pixels wide. It answers to things growing, not to things sliding or
// shrinking. It cannot tell a monster coming from you walking up to a wall: both grow. A reimplementation from a paper, not a fly.
"use strict";
import { createModel, PARAMS } from "../brain/flyEmdLplc2Gf.mjs";

export const WIDE = 152, STEP = 0.05, AGAIN = 0.8, RF = 60;
const DEG = 180 / Math.PI;

/**
 * For an eye that knows when it stands still (ui/flyQuake.js): `cells` averages the picture down to a fly's sharpness (16 across 90 degrees, 5.6 degrees each) before the model sees it.
 * Chosen by measuring, 2026-12-27, on 4 levels of LibreQuake with what was really there written down beside each picture, then tried on others: standing, with nothing alive in sight, it jumped 0 times in
 * 23 s where the settings below did 19 times. A sharper picture reads torches, water and the coarse steps of a dark wall as growth.
 */
export const STANDING = Object.freeze({ cells: 16, rf: 3.2, step: 1 / 15, more: Object.freeze({ L0: 10, L1: 10, w: 400 }) });

/** push(rgba, w, h, seconds) -> null, or { side: "left" | "ahead" | "right", az (degrees, right is positive), x, y (0..1 in the picture) } when it jumps. */
export function createReactor({ fov = 90, cells = 0, rf = RF, step = STEP, more = {} } = {}) {
    const P = { ...PARAMS, step, rfSide: rf, ...more };
    let model = null, size = "", V = PARAMS.eLeak, before = 0, owed = 0, quiet = 0, wide = fov;
    const settle = () => { V = PARAMS.eLeak; before = 0; if (model) model.reset(); };
    return {
        set fov(v) { wide = v; }, reset: settle,
        push(rgba, w, h, dt) {
            if (dt > 0.5) { settle(); owed = 0; return null; }   // the page stood still: what is new is not motion
            owed += dt; if (owed < step * 0.9) return null; const passed = owed; owed = 0; quiet = Math.max(0, quiet - passed);
            const n = cells ? w / cells : 1, sharp = w; if (cells && (n % 1 || h !== w)) throw new Error("flyReact: cells is for a square picture it divides"); w /= n; h /= n;
            if (w + "x" + h !== size) { size = w + "x" + h; model = createModel({ w, h, params: P }); settle(); }
            const data = new Float32Array(w * h); for (let y = 0; y < h * n; y++) for (let x = 0; x < sharp; x++) { const i = 4 * (y * sharp + x); data[Math.floor(y / n) * w + Math.floor(x / n)] += (0.2126 * rgba[i] + 0.7152 * rgba[i + 1] + 0.0722 * rgba[i + 2]) / (255 * n * n); }
            const r = model.step({ w, h, data }), count = r.nAct * n * n, current = P.w * (count / 1000) * ((count - before) / 1000 / step); before = count;
            const rest = PARAMS.eLeak + current; V = rest + (V - rest) * Math.exp(-step / P.tauM); if (V < PARAMS.vMin) V = PARAMS.vMin;
            if (V < PARAMS.vTh) return null; V = PARAMS.vRe; if (quiet > 0 || !r.nAct) return null; quiet = AGAIN;
            let x = 0, y = 0; for (let k = 0; k < r.active.length; k++) if (r.active[k]) { x += k % w; y += Math.floor(k / w); } x = (x / r.nAct + 0.5) / w; y = (y / r.nAct + 0.5) / h;
            const az = DEG * Math.atan((2 * x - 1) * Math.tan(wide / 2 / DEG));
            return { side: az < -12 ? "left" : az > 12 ? "right" : "ahead", az, x, y };
        },
    };
}

/** What a jump presses: away from the thing, or the jump key. */
export const KEYS = Object.freeze({ move: Object.freeze({ left: ["d"], right: ["a"], ahead: ["s"] }), jump: Object.freeze({ left: ["space"], right: ["space"], ahead: ["space"] }) });
