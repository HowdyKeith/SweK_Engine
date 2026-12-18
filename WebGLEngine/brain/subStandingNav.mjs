// WebGLEngine/brain/subStandingNav.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 33 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md; the gate is brain/subStandingNav-selfcheck.mjs)
//
// THE STANDING ARM of the series-B submarine mission line. FOLLOW-UP 32's registered rule returned PROMOTE for
// avoidedge0@2.5 over avoid@2.5 (180 missions: completions 153 against 137, 17 gained to 1 lost, collisions 16
// against 16, energy-out 6 against 6). This module gives later rounds ONE name for the baseline they compare with.
//
// It changes NO historical `DESIGNATED` constant (about 60 gates assert their own module's) and nothing at runtime
// imports it: the series is a study line. STANDING is READ from subAvoidEdgeCheapMissionNav.DESIGNATED, not retyped.
// Pure: no clock, no Math.random.
"use strict";
import * as A from "./subAvoidEdgeCheapMissionNav.mjs";
import * as E from "./subEnergyNav.mjs";

export const STANDING = A.DESIGNATED, PREVIOUS = A.REFERENCE_AVOID;
/** The comparators later rounds need: the standing arm, the previous standing arm, the fixed cap and the uncapped reference. */
export const ARMS = Object.freeze([STANDING, PREVIOUS, E.armOf(A.BASE_CAP), E.REFERENCE]);
/** Fly one mission with the standing arm (the cheap module's flyArm). `opts` as flyArm's. */
export const flyStanding = (pilot, mission, opts = {}) => A.flyArm(pilot, mission, STANDING, opts);
