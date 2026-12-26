// WebGLEngine/brain/fighterTrimAim.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE LEAGUE-TRAINED PILOT'S AIM, TRIMMED (2026-12-24, docs/BATTLESHIP-LEAGUE.md; Keith: "Put it on the page"). Strafing past a battleship that pilot's nose settles 0.06 rad off the ship, by a fixed angle in the fighter's own frame, and its trigger
// asks for 0.05: its fighters hardly fired, and seven of them won none of 512 fights against regular gunners. The rule: while a fighter strafes (brain/spaceArena.mjs: within 220 units and closing) its network is shown, for its turning and its
// thrust, the ship a little to one side, by TRIM about the fighter's own axes, and for whether to fire the ship as it is. Seven of them then win 304 of 512 and the ship 207, and a mix of eight that carries two of them 236 to 274, fair fights
// from every start. Eight are too many (466), and with a fifth less of the trim seven win 100. It was found for that pilot against that ship: another pilot has another offset. space-battleship.html flies its league-trained pilot so, alone and in
// the mix. The gate is tools/ship/battleshipLeague-selfcheck.mjs.
"use strict";
import { STRAFE_RANGE } from "./spaceArena.mjs";
import { rotateByQuat } from "../physics/mechanics/rigidBody6dof.mjs";

/** The angle, rad, about the fighter's own axes. */
export const TRIM = Object.freeze([0, -0.03, -0.055]);
/** What a strafing fighter's network is shown to steer by: the target moved by e x r, r the line to it and e `trim` in the fighter's own frame. The same object when the fighter does not strafe: spaceArena.fighterAim says it does by a standoff past
 * the strafing range. */
export function trimmedPoint(body, target, opts = {}, trim = TRIM) {
    if (!(opts.standoff > STRAFE_RANGE)) return target;
    const r = target.pos.map((v, k) => v - body.pos[k]), e = rotateByQuat(body.q, trim), moved = [e[1] * r[2] - e[2] * r[1], e[2] * r[0] - e[0] * r[2], e[0] * r[1] - e[1] * r[0]];
    return { ...target, pos: target.pos.map((v, k) => v + moved[k]) };
}
/** The pilot `fly` with its aim trimmed while it strafes, its trigger its own word on the target as it is; at any other time that pilot to the bit. A spaceArena craft's `pilot`. */
export const trimAim = (fly, trim = TRIM) => (body, target, opts = {}) => {
    const today = fly(body, target, opts), at = trimmedPoint(body, target, opts, trim);
    return at === target ? today : { ...fly(body, at, opts), firing: today.firing };
};
