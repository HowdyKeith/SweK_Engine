// WebGLEngine/world/townVegas.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- THE PEDESTAL FOR A MODEL OUT OF FALLOUT: NEW VEGAS: where it stands in Avatar Town, and what its plaque says. Pure.
//
// The model is read out of the owner's own copy of the game (ai-bridge/vegasFiles.js, gfx/vegasModel.mjs) and drawn on the owner's page alone: friends, Town TV and a live broadcast see an empty pedestal, because the game's art is not ours to show round. Gate: tools/ship/vegasModel-selfcheck.mjs.
"use strict";
export const VEGAS = Object.freeze({ x: 8.4, z: -4.6, face: Math.atan2(-8.4, 4.6), r: 1.7, high: 0.5, near: 4.2, wake: 40 });
export const vegasWall = (x, z, r = 0) => Math.hypot(x - VEGAS.x, z - VEGAS.z) < VEGAS.r + r;
export const byVegas = (p) => Math.hypot(p.x - VEGAS.x, p.z - VEGAS.z) < VEGAS.near;
/** What people look for first; the panel offers those that find something. */
export const IDEAS = Object.freeze(["nuka", "vending", "slot machine", "jukebox", "robot", "sign", "statue", "globe"]);
/** size: how many times its own size it stands there. */
export const sizeOf = (size) => (Math.abs(size - 1) < 0.02 ? "In its own size" : size > 1 ? `Made ${size < 10 ? +size.toFixed(1) : Math.round(size)} times larger` : `Made ${1 / size < 10 ? +(1 / size).toFixed(1) : Math.round(1 / size)} times smaller`);
/** show: { name, size } or null; yours: this is the owner's page, in the owner's town. */
export const plaqueOf = (show, yours) => (show ? { title: show.name, small: ["Fallout: New Vegas, out of your own copy.", sizeOf(show.size) + ". Only you see it."] } : { title: "Out of the wasteland", small: yours ? ["For a model out of Fallout: New Vegas.", "Come closer and choose one."] : ["Whoever owns this town keeps", "something here that only they can see."] });
