// WebGLEngine/brain/flyGunnerAim.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE FRUIT FLY GUNNER'S AIM, PUT RIGHT (2026-12-25, docs/BATTLESHIP-FLY-AIM.md; Keith: "Put it on the page"). A trained seat gunner (brain/seatGunnerPolicy.mjs) adds a correction to its sight's aim. The battleship's fruit fly
// (brain/seatGunnerWeightsDefault.json) adds all but the same one whatever it sees, 0.03 rad up and about 0.01 to one side: it was trained behind a sight whose hand shakes by 0.06, which hides it. Behind a steadier one it sends every round to the
// same place beside the target, so a sharper sight made it worse, 209 wins of 512 at regular and 76 at ace. Three weights hold the correction. With them out its seats point where the sight says, its trigger as trained: 267 at middle, 435 at regular
// and 512 at ace, and four fair fights at the GPU Brain's sights and numbers. space-battleship.html flies it so. The gate is tools/ship/battleshipFlyAim-selfcheck.mjs.
"use strict";
import * as SG from "./seatGunnerPolicy.mjs";

const OUTS = SG.FEATURES * SG.HIDDEN + SG.HIDDEN + SG.REC_EDGES, BIAS = OUTS + SG.HIDDEN * SG.OUTPUTS;
/** Where the correction is in the fruit fly's weights: from its first hidden unit to the yaw, and the biases of the yaw and the pitch. */
export const AIM_WEIGHTS = Object.freeze([OUTS, BIAS, BIAS + 1]);
/** `w` with those three taken from `from`, or nought: the trained network mended, or another one given its correction. */
export const withAim = (w, from = null) => { const o = Float32Array.from(w); for (const i of AIM_WEIGHTS) o[i] = from ? from[i] : 0; return o; };
