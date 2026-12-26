// WebGLEngine/face/headTurn.mjs -- 2026-12-24. A head turned toward someone, over whatever clip is playing. Out of face/avatarStage.js so that it can be tested with a bone
// that is not upright. Gate: tools/ship/avatarSees-selfcheck.mjs.
"use strict";
const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
/** local (x, y, z, w) is changed in place: yaw about the MODEL's up and pitch about its side, both brought into the parent's frame, because a bone's own axes point anywhere.
 *  parent is the parent bone's matrix in the model's frame, columns first, or null for none; it may carry a scale. */
export function turnHead(local, parent, yaw, pitch) {
    for (const [row, angle] of [[1, yaw], [0, pitch]]) {
        const axis = parent ? [0, 1, 2].map((c) => parent[c * 4 + row] / (Math.hypot(parent[c * 4], parent[c * 4 + 1], parent[c * 4 + 2]) || 1)) : [row === 0 ? 1 : 0, row, 0], s = Math.sin(angle / 2), r = mul([axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)], local);
        for (let i = 0; i < 4; i++) local[i] = r[i];
    } return local;
}
