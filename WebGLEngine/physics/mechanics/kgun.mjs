// WebGLEngine/physics/mechanics/kgun.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE SIDE-THROWN DEPTH CHARGE (Keith, 2026-11-30: "a side-throwing depth-charge launcher"). A boat that shadows a ship inside its turning circle (brain/shipHelm.mjs, "THE
// HIDER, TRIED") is never under the stern, where charges roll off, and never 200 m ahead, where the Hedgehog lands. The wartime K-gun threw a depth charge out to the
// side. Here:
//
//   THE THROW    one depth charge (physics/mechanics/depthCharge.mjs: it sinks, goes off at its set depth, the same blast) entering the water `range` m abeam of the ship's
//                centre -- to STARBOARD (side +1, the way the heading grows) or to PORT (side -1)
//   THE SHIP     carries `throws` charges for its K-guns, one each `reload` s from either side
// Scaled like everything in this arena, said plainly: not a model of the real weapon's numbers.
// Pure: no DOM, no Math.random, no clock.
"use strict";
import * as DC from "./depthCharge.mjs";

export const KGUN = Object.freeze({ range: 60, throws: 8, reload: 8 });

/** Starboard, as a unit vector, for a ship heading `heading` (the arena's convention: forward [cos, -sin]; the heading grows turning to starboard). */
export const starboardOf = (heading) => [-Math.sin(heading), -Math.cos(heading)];
/** A charge thrown from a ship at `pos` [x, y] heading `heading`, to `side` (+1 starboard, -1 port), set to `depth` m: a depth charge `range` m abeam. */
export function throwCharge(pos, heading, side, depth, { id = 0, owner = 0 } = {}, P = KGUN) {
    if (side !== 1 && side !== -1) throw new Error(`kgun.throwCharge: side is +1 (starboard) or -1 (port), not ${side}`);
    const s = starboardOf(heading);
    return DC.drop([pos[0] + s[0] * P.range * side, pos[1] + s[1] * P.range * side], depth, { id, owner });
}
export function reportLines() {
    const P = KGUN;
    return [`[kgun] a depth charge thrown ${P.range} m abeam, to either side; ${P.throws} throws, ${P.reload} s apart`];
}
