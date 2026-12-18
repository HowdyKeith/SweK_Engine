// WebGLEngine/tools/ship/takeStanding.mjs -- UNNUMBERED (FOLLOW-UP 33 [SERIES B])
//
// Prints the standing arm of the series-B mission line and, with --fly, flies one DEV mission with it.
//   node tools/ship/takeStanding.mjs [--fly]
// *** NO EXPORTS ON PURPOSE: a command-line entry point, so brain/subStandingNav.mjs has a caller that is not a gate. ***
"use strict";
import * as S from "../../brain/subStandingNav.mjs";
import * as A from "../../brain/subAvoidEdgeCheapMissionNav.mjs";
import * as E from "../../brain/subEnergyNav.mjs";
import * as AP from "../../brain/autopilotSub.mjs";

console.log(`standing arm: ${S.STANDING} (previous: ${S.PREVIOUS}); comparators: ${S.ARMS.join(", ")}`);
if (process.argv.includes("--fly")) {
    const m = E.missions(A.DEV_FIRST, 1).placed[0], r = S.flyStanding((s, t, c) => AP.decide(s, t, c), m, { seconds: 450 });
    console.log(`DEV seed ${m.seed}, 450 s: ${r.status}, ${r.legs} legs, ${r.ticks} ticks, fires ${r.fires}`);
}
