// WebGLEngine/ui/flyReact.mjs -- 2026-12-27 -- THE FLY'S JUMP, FROM A PICTURE: something growing fast in a game's window fires it.
//
// The model is brain/flyEmdLplc2Gf.mjs's (motion detectors, LPLC2 units, the giant fibre; Zhao et al. 2023), fed the picture 152 pixels wide. It answers to things growing, not to things sliding or
// shrinking. It cannot tell a monster coming from you walking up to a wall: both grow. A reimplementation from a paper, not a fly.
"use strict";
import { createModel, PARAMS } from "../brain/flyEmdLplc2Gf.mjs";

export const WIDE = 152, STEP = 0.05, AGAIN = 0.8, RF = 60;
const DEG = 180 / Math.PI;

/** push(rgba, w, h, seconds) -> null, or { side: "left" | "ahead" | "right", az (degrees, right is positive), x, y (0..1 in the picture) } when it jumps. */
export function createReactor({ fov = 90 } = {}) {
    let model = null, size = "", V = PARAMS.eLeak, before = 0, owed = 0, quiet = 0, wide = fov;
    const settle = () => { V = PARAMS.eLeak; before = 0; if (model) model.reset(); };
    return {
        set fov(v) { wide = v; }, reset: settle,
        push(rgba, w, h, dt) {
            if (dt > 0.5) { settle(); owed = 0; return null; }   // the page stood still: what is new is not motion
            owed += dt; if (owed < STEP * 0.9) return null; const passed = owed; owed = 0; quiet = Math.max(0, quiet - passed);
            if (w + "x" + h !== size) { size = w + "x" + h; model = createModel({ w, h, params: { step: STEP, rfSide: RF } }); settle(); }
            const data = new Float32Array(w * h); for (let i = 0; i < data.length; i++) data[i] = (0.2126 * rgba[4 * i] + 0.7152 * rgba[4 * i + 1] + 0.0722 * rgba[4 * i + 2]) / 255;
            const r = model.step({ w, h, data }), current = PARAMS.w * (r.nAct / 1000) * ((r.nAct - before) / 1000 / STEP); before = r.nAct;
            const rest = PARAMS.eLeak + current; V = rest + (V - rest) * Math.exp(-STEP / PARAMS.tauM); if (V < PARAMS.vMin) V = PARAMS.vMin;
            if (V < PARAMS.vTh) return null; V = PARAMS.vRe; if (quiet > 0 || !r.nAct) return null; quiet = AGAIN;
            let x = 0, y = 0; for (let k = 0; k < r.active.length; k++) if (r.active[k]) { x += k % w; y += Math.floor(k / w); } x = (x / r.nAct + 0.5) / w; y = (y / r.nAct + 0.5) / h;
            const az = DEG * Math.atan((2 * x - 1) * Math.tan(wide / 2 / DEG));
            return { side: az < -12 ? "left" : az > 12 ? "right" : "ahead", az, x, y };
        },
    };
}

/** What a jump presses: away from the thing, or the jump key. */
export const KEYS = Object.freeze({ move: Object.freeze({ left: ["d"], right: ["a"], ahead: ["s"] }), jump: Object.freeze({ left: ["space"], right: ["space"], ahead: ["space"] }) });
