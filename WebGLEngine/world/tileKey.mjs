// WebGLEngine/world/tileKey.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/tileKey-selfcheck.mjs. Register: docs/stray-slow-frames.md section 9.
//
// THE TEXT A TILE OF LAND IS KEPT UNDER, "cx,cz", BUILT ONCE AND KEPT. The world is asked for thousands of blocks in a frame, and each question used to build this text anew; clearing those away held a frame up
// every ten seconds or so. Only the text is kept, never the tile: a tile that is dropped, put back or replaced is seen at once.
//   tileKeys() -> (cx, cz) => `${cx},${cz}`      for any two numbers; whole ones within 32 bits are remembered, in 4096 places, the newest in each
"use strict";
const SIDE = 64;

export function tileKeys() {
    const X = new Int32Array(SIDE * SIDE), Z = new Int32Array(SIDE * SIDE), text = new Array(SIDE * SIDE).fill("");
    return (cx, cz) => {
        const i = (cx & (SIDE - 1)) * SIDE + (cz & (SIDE - 1));
        if (X[i] === cx && Z[i] === cz && text[i] !== "") return text[i];
        const s = `${cx},${cz}`;
        if ((cx | 0) === cx && (cz | 0) === cz) { X[i] = cx; Z[i] = cz; text[i] = s; }
        return s;
    };
}
