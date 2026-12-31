// WebGLEngine/brain/flySteps.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyBlind-selfcheck.mjs. Registered in brain/FLY_RAIN_WORLD_WIP.md section 25; written inside brain/flyBlind.mjs and moved here, word for word, when the page took it (25.8).
//
// THE ROAMING FLY TURNS IN SMALL STEPS. Its looming cells start afresh in every step of a quick turn, so while it turns far in one go it sees nobody come. With a rest after every 15 degrees they get time to see. Pure: no node import, no DOM.
"use strict";
import { ROAM } from "./flyRoam.mjs";

const DEG = Math.PI / 180;
/** Small steps: after so many degrees of quick turn a rest of so many ticks. */
export const STEPS = Object.freeze({ by: 15, still: 8 });

/**
 * A fly's steps with rests in its quick turns. S: its state (brain/flyRoam.mjs); go(...): one tick of it. After `by` degrees of quick turn without a break the next `still` calls leave it as it is, with S.turned 0.
 * { step(...) -> S, free(): ends a rest and forgets the turn so far, resting() }
 */
export function inSteps(S, go, { by, still } = STEPS) {
    let rest = 0, far = 0; const line = by * DEG - 1e-9;
    return { step(...a) { if (rest > 0) { rest--; S.turned = 0; return S; } go(...a); const t = Math.abs(S.turned); if (t > ROAM.turn) { far += t; if (far >= line) { rest = still; far = 0; } } else far = 0; return S; }, free() { rest = far = 0; }, resting: () => rest > 0 };
}
/** createRoamer's fly, turning in small steps: { S, step(ring, wind), startle(side) }, to be handed to createGuest in its place. A jump ends a rest at once. */
export function stepping(roamer, how = STEPS) { const s = inSteps(roamer.S, roamer.step, how); return { S: roamer.S, step: s.step, startle(side) { const jumps = roamer.startle(side); if (jumps) s.free(); return jumps; } }; }
