# The fly body as something a world can wear

Written for Round R (docs/fly-avatar-r.md, section 2.3 and rows RC1 to RC4). One page, ASCII, and checked by `tools/ship/flyAvatarR-selfcheck.mjs`: every name listed below exists in
`render/flyPlace.mjs` or in the body's records, and every export of `render/flyPlace.mjs` is listed.

The body is `render/flyBody.mjs`. It makes a **pose record** (43 joint numbers, `poseAt(state, t)`) and its **primitives** (`primitivesOf(pose)`: ellipsoids, capsules and wing plates)
in the body's own frame: +x forward, +y left, +z up, the body at the origin, the unit being the thorax's half length about 0.58. A world places those primitives; it does not need the joints.

## What a world does

    import { primitivesOf, poseAt } from "/render/flyBody.mjs";
    import { placePrimitives, placementOfFrame } from "/render/flyPlace.mjs";
    const prims = placePrimitives(primitivesOf(poseAt("walk", t)), placementOfFrame(frame, { up: "y", scale: 0.05 }));

`prims` are the same objects in the world's coordinates; draw them with whatever draws ellipsoids, capsules and plates (render/flyPaint.mjs does, in software, from a pose).

## Module exports (render/flyPlace.mjs)

- `placePrimitives` : (primitives, placement) -> primitives in world coordinates. Turns by `yaw`, scales by `scale`, moves to `pos`, maps the axes to `up`. Colour, shine and alpha are untouched.
- `placementOfFrame` : (frame, { up, scale }) -> a placement. `frame` is one frame of an escape episode (`brain/flyEscapeShow.mjs`): `x`, `z`, `heading`. Default `up` is "y" and `scale` is 1.
- `bodyCameraOf` : (worldCam, placement) -> the body-frame camera that sees the placed body the way `worldCam` does. Geometry (mask, part, depth) is identical; shading is not, see below.
- `headingToYaw` : (heading, up) -> the yaw that faces the body the way the environment moves the fly. Equal to the heading in a z-up world, minus the heading in a y-up world.
- `checkPlacement` : throws on a placement that is not `{ pos: [3 numbers], yaw, scale > 0, up: "z" or "y" }`.
- `UP` : the two axis maps, `z` (the identity) and `y` (body x to X, body z to Y, body y to -Z; a rotation, determinant +1).
- `DEFAULT_PLACEMENT` : the identity placement, with `up` "z".

## Fields the interface relies on

Placement (the argument): `pos`, `yaw`, `scale`, `up`.
Escape frame (what placementOfFrame reads): `x`, `z`, `heading` (the way the fly last moved, `atan2(dz, dx)`, from +X toward +Z, y up).
Primitive (what placePrimitives moves): `kind` ("ell", "cap" or "plate"), `part`, `c` (the centre of an ellipsoid or a plate), `a` (an ellipsoid's three half-axis vectors), `p0` and `p1` (a capsule's ends), `r` (its radius),
`u` and `v` (a plate's half-axis vectors), `n` (a plate's unit normal), and `color`, `shine`, `alpha` (passed through).
Pose (what the body adds first): `bodyX`, `bodyY`, `bodyZ`, `bodyYaw`. They are the body's own bob and turn inside its frame; a placement is applied on top of them and does not read them.

## Conventions a world must agree with

1. The yaw is counter-clockwise seen from above, in the BODY's frame. The environment's heading is `atan2(dz, dx)` from +X toward +Z, which in a y-up world is a clockwise turn seen from above, hence the sign in `headingToYaw`.
2. `scale` multiplies positions, axis vectors and radii. A unit normal is turned and not scaled.
3. A mirror image stays a mirror image: `up` "y" is a rotation of `up` "z", never a reflection.
4. The painter's light is fixed in the WORLD, not on the body. A placed body that is turned is lit from a different side than the same body turned back, so two pictures of one placed body from two equivalent cameras agree
   in shape (mask, part, depth) and not in shading, unless the turn is zero. A world with its own light does not meet this.

## What this is not

It is not a fly world, a scene graph, a three.js object or a mesh. The fly world the other chats are building was not in the tree when this was written, so whether it can wear this body is not read.
