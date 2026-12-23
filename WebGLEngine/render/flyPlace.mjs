// WebGLEngine/render/flyPlace.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyAvatarR-selfcheck.mjs. Described in docs/fly-body-interface.md.
//
// THE FLY BODY IN A WORLD (registered before this was written: docs/fly-avatar-r.md, section 2.3, RC1 to RC4). render/flyBody.mjs makes a fly in its own frame (+x forward,
// +y left, +z up; the body at the origin). A world that wants to show one needs three things, and this module is those three and nothing else:
//
//   placePrimitives(prims, placement)         the primitives of flyBody.primitivesOf(pose) in world coordinates: turned by `yaw` about the body's vertical, scaled by `scale`, moved to `pos`
//   placementOfFrame(frame, { up, scale })    the placement of one frame of brain/flyEscapeShow.mjs's episode ({ x, z, heading }): the body at the fly's place, facing the way the fly moves
//   bodyCameraOf(worldCam, placement)         the body-frame camera (render/flyPaint.mjs's kind) that sees the placed body the way `worldCam` does in the world
//   headingToYaw(heading, up), UP, DEFAULT_PLACEMENT, checkPlacement(placement)   the pieces
//
// A placement is { pos: [x, y, z] in the world's own axes, yaw: radians (the body turned counter-clockwise seen from above, +x toward +y of the BODY), scale: > 0, up: "z" | "y" }.
// up "z" keeps the body's axes (a z-up world: Blender, Unreal, this painter). up "y" is the right-handed y-up world three.js and the escape environment use: body x -> world X,
// body z (up) -> world Y, body y (left) -> world -Z, a rotation (determinant +1), so a mirror image stays a mirror image. The environment's own heading is atan2(dz, dx), from +X toward +Z, which is
// the body's yaw NEGATED in a y-up world, so that the body's forward (cos h, 0, sin h) is the direction the environment moves the fly in.
//
// WHAT THIS IS NOT, SAID PLAINLY: it is not a fly world, not a scene graph, not a three.js object and not a mesh. The world that the other chats are building was not in this tree when this was written
// (docs/fly-avatar-r.md section 1); this is read against the one fly world that is (the escape environment's frames), and whether another world can wear the body is not read.
// Pure arithmetic: no I/O, no clock, no random source, no DOM.
"use strict";

export const UP = Object.freeze({
    z: Object.freeze([Object.freeze([1, 0, 0]), Object.freeze([0, 1, 0]), Object.freeze([0, 0, 1])]),
    y: Object.freeze([Object.freeze([1, 0, 0]), Object.freeze([0, 0, 1]), Object.freeze([0, -1, 0])]),
});
export const DEFAULT_PLACEMENT = Object.freeze({ pos: Object.freeze([0, 0, 0]), yaw: 0, scale: 1, up: "z" });

export function checkPlacement(pl) {
    if (!pl || typeof pl !== "object") throw new Error("flyPlace: a placement is { pos, yaw, scale, up }");
    if (!Array.isArray(pl.pos) || pl.pos.length !== 3 || !pl.pos.every(Number.isFinite)) throw new Error("flyPlace: pos is three finite numbers");
    if (!Number.isFinite(pl.yaw)) throw new Error("flyPlace: yaw is a finite number of radians");
    if (!Number.isFinite(pl.scale) || !(pl.scale > 0)) throw new Error("flyPlace: scale is a positive number");
    if (pl.up !== "z" && pl.up !== "y") throw new Error(`flyPlace: up is "z" or "y" (got ${JSON.stringify(pl.up)})`);
    return pl;
}

/** The yaw that makes the body face the environment's heading (atan2(dz, dx), from +X toward +Z): the same in a z-up world (the ground's second axis is Y), negated in a y-up world. */
export const headingToYaw = (heading, up) => (up === "y" ? -heading : heading);

const mat = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2], M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2], M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2]];
const tmat = (M, v) => [M[0][0] * v[0] + M[1][0] * v[1] + M[2][0] * v[2], M[0][1] * v[0] + M[1][1] * v[1] + M[2][1] * v[2], M[0][2] * v[0] + M[1][2] * v[1] + M[2][2] * v[2]];

/** The primitives of a pose in world coordinates. Colours, shine and alpha are untouched; a unit normal is turned and not scaled; a radius is scaled. */
export function placePrimitives(prims, placement) {
    const pl = checkPlacement(placement), c = Math.cos(pl.yaw), s = Math.sin(pl.yaw), k = pl.scale, M = UP[pl.up];
    const turn = (v) => [c * v[0] - s * v[1], s * v[0] + c * v[1], v[2]];
    const vec = (v) => mat(M, turn(v).map((x) => x * k));
    const pt = (v) => { const w = vec(v); return [w[0] + pl.pos[0], w[1] + pl.pos[1], w[2] + pl.pos[2]]; };
    const dir = (v) => mat(M, turn(v));
    return prims.map((q) => {
        const o = { ...q };
        if (q.kind === "ell") { o.c = pt(q.c); o.a = q.a.map(vec); }
        else if (q.kind === "cap") { o.p0 = pt(q.p0); o.p1 = pt(q.p1); o.r = q.r * k; }
        else if (q.kind === "plate") { o.c = pt(q.c); o.u = vec(q.u); o.v = vec(q.v); o.n = dir(q.n); }
        else throw new Error(`flyPlace.placePrimitives: no primitive kind ${JSON.stringify(q.kind)}`);
        return o;
    });
}

/** The placement of an escape-environment frame ({ x, z, heading }: the fly's place on the ground, y up, and the way it last moved). */
export function placementOfFrame(frame, { up = "y", scale = 1 } = {}) {
    if (!frame || !Number.isFinite(frame.x) || !Number.isFinite(frame.z) || !Number.isFinite(frame.heading)) throw new Error("flyPlace.placementOfFrame: a frame has finite x, z and heading");
    return checkPlacement({ pos: up === "y" ? [frame.x, 0, frame.z] : [frame.x, frame.z, 0], yaw: headingToYaw(frame.heading, up), scale, up });
}

/** A world camera { az, el, dist, fov, target } (the orbit of render/flyPaint.mjs, in the world's own axes: `az` from +X toward the world's second ground axis, Y for up "z" and Z for up "y", `el` above the ground)
 *  as the body-frame camera that sees the placed body the same way: the picture of the body at the origin from the returned camera is the picture of the placed body from `worldCam`. */
export function bodyCameraOf(worldCam, placement) {
    const pl = checkPlacement(placement), M = UP[pl.up], c = Math.cos(pl.yaw), s = Math.sin(pl.yaw), ce = Math.cos(worldCam.el), se = Math.sin(worldCam.el);
    const off = pl.up === "z" ? [ce * Math.cos(worldCam.az), ce * Math.sin(worldCam.az), se] : [ce * Math.cos(worldCam.az), se, ce * Math.sin(worldCam.az)];
    const toBody = (v) => { const u = tmat(M, v), r = [c * u[0] + s * u[1], -s * u[0] + c * u[1], u[2]]; return [r[0] / pl.scale, r[1] / pl.scale, r[2] / pl.scale]; };
    const t = toBody([worldCam.target[0] - pl.pos[0], worldCam.target[1] - pl.pos[1], worldCam.target[2] - pl.pos[2]]);
    const o = toBody(off.map((x) => x * worldCam.dist));
    const dist = Math.hypot(o[0], o[1], o[2]);
    return { az: Math.atan2(o[1], o[0]), el: Math.asin(Math.max(-1, Math.min(1, o[2] / dist))), dist, fov: worldCam.fov, target: t };
}
