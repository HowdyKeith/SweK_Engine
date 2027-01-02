// WebGLEngine/brain/flyAdapt.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyAdapt-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 27.
//
// AN EYE THAT GETS USED TO LIGHT, LENS BY LENS. A real fly's eye answers how much brighter or darker it gets than it has been, not how bright it is. Here every lens's light is divided by a power of what that lens has seen lately. So the dark underside of a garden is turned up and the bright sky
// turned down, each where it is, and a cloud before the sun goes unnoticed after a second or two.
// The two numbers are published: the time constant of the lamina's large monopolar cells in bright light, 1.38 s (Zheng et al. 2009, PLoS One 4(1):e4307, fig. 2E; 3.74 s in middling light, 5.42 s in dim), and the power 0.8 of Weber's law in insects (Howard's, as Clark et al. 2013, PLoS Comput Biol
// 9(11):e1003289, table 1 gives it). That one lens minds only itself, and where the light is brought to, `mid`, are this repo's choices. Pure: no node import, no DOM.
"use strict";
import * as B from "./flyEyeToFrame.mjs";

/** `tau` (s): how fast a lens gets used to a light; `power`: how much of the light level goes away (1: all); `mid`: the light that stays as it is; `floor`: no light counts as darker than this. */
export const ADAPT = Object.freeze({ tau: 1.38, power: 0.8, mid: 0.3, floor: 0.02 });

/** An eye of `n` lenses: step(values) -> what the lenses hand on (REUSED), one 10 ms frame after the last. The first frame it sees it is used to already. `seen`: what each lens is used to. reset(): the next frame is a first one again. */
export function createAdapting(n, { tau, power, mid, floor } = ADAPT, dt = B.STIM.step) {
    if (!(tau >= dt) || !(power >= 0) || !(mid > 0) || !(floor > 0)) throw new Error(`createAdapting: tau ${tau}, power ${power}, mid ${mid}, floor ${floor}`);
    const seen = new Float64Array(n), out = new Float32Array(n), part = dt / tau; let begun = false;
    return { seen, reset() { begun = false; }, step(values) {
        if (!values || values.length < n) throw new Error(`createAdapting: ${values ? values.length : "no"} values for ${n} lenses`);
        for (let i = 0; i < n; i++) { const v = values[i]; if (!begun) seen[i] = v; out[i] = v * Math.pow(mid / Math.max(floor, seen[i]), power); seen[i] += part * (v - seen[i]); } begun = true; return out;
    } };
}
/** A finished flight's values, frame by frame, as such an eye hands them on. */
export function adapted(values, rule = ADAPT) { if (!values.length) return []; const eye = createAdapting(values[0].length, rule); return values.map((v) => Float32Array.from(eye.step(v))); }
