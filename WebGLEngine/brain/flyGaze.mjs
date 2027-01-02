// WebGLEngine/brain/flyGaze.mjs -- 2027-01-01 -- A HEAD THAT HOLDS STILL: the sitting fly's gaze while the branch turns its body. Registered: brain/FLY_RAIN_WORLD_WIP.md section 30. Gate: tools/ship/flyGaze-selfcheck.mjs.
//
// The branch turns the fly and shifts it. A neck can take the turning back and not the shifting. This one turns the head against its body's turn away from how it sat in still air, by GAZE.share of it, as the body stood GAZE.lag seconds ago, and no
// further than a neck goes. The share is that of flesh flies on the move, for a roll put on them (Neobellieria, J. Exp. Biol. 201:2735, 1998: about 90 %); the limits are the blowfly's (Hengstenberg: yaw and pitch 20 degrees, roll 90). MOTIONLESS flesh flies in the
// same paper let the turn stand, so a sitting fly that does this is a supposition and not a finding. Pure: no node import, no DOM.
"use strict";
import { makePose } from "./flyEngineView.mjs";

export const GAZE = Object.freeze({ share: 0.9, lag: 0.01, yaw: 20, pitch: 20, roll: 90 });   // of the turn; s; degrees to either side, about the body's own up, left and front
const DEG = Math.PI / 180, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** The turn that takes pose A to pose B: its axis times its angle (radians), in the world. */
export function turnBetween(A, B) {
    const m = (i, j) => B.f[i] * A.f[j] + B.l[i] * A.l[j] + B.u[i] * A.u[j], s = [m(2, 1) - m(1, 2), m(0, 2) - m(2, 0), m(1, 0) - m(0, 1)], sin = Math.hypot(...s) / 2, angle = Math.atan2(sin, (m(0, 0) + m(1, 1) + m(2, 2) - 1) / 2); return sin < 1e-12 ? [0, 0, 0] : s.map((x) => (x / (2 * sin)) * angle);
}
/** v turned by such a turn. */
export function turned(v, w) { const a = Math.hypot(...w); if (a < 1e-12) return [...v]; const k = w.map((x) => x / a), c = Math.cos(a), s = Math.sin(a), x = cross(k, v), d = dot(k, v) * (1 - c); return v.map((y, i) => y * c + x[i] * s + k[i] * d); }
/** The turn a head makes on its body, in the world, when the body has turned from `rest` to `was`: back by the share, within the neck's limits about the body's own axes. */
export function headTurn(rest, was, q = GAZE) { const w = turnBetween(rest, was).map((x) => -q.share * x), within = (axis, most) => Math.max(-most * DEG, Math.min(most * DEG, dot(w, axis))), [r, p, y] = [within(was.f, q.roll), within(was.l, q.pitch), within(was.u, q.yaw)]; return [0, 1, 2].map((i) => r * was.f[i] + p * was.l[i] + y * was.u[i]); }
/** How the eye stands: where the body has carried it, `now`, and turned by the head, which answers to how the body was, `was` (GAZE.lag ago). */
export function gazePose(rest, now, was, q = GAZE) { const w = headTurn(rest, was, q); return makePose({ eye: now.eye, forward: turned(now.f, w), up: turned(now.u, w) }); }
