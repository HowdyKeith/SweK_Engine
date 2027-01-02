// WebGLEngine/world/townOwnGate.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-30 -- THE GATE TO THE OWNER'S REAL TOWN (my-town.html), in Avatar Town. Keith: "yes, start on the gate to my own town".
//
// It is no door of world/townPlaces.mjs, because those are everybody's: this one shows where somebody lives. It stands only on the owner's own page, and is gone while a picture goes out (Town TV, a camera on the air, the fly's eyes).
// Nothing about it is sent to anybody: the house is kept in the owner's browser, and my-town.html reads it there. Pure. ui/townOwnGate.mjs draws it. Gate: tools/ship/townOwnGate-selfcheck.mjs.
"use strict";
export const OWN = Object.freeze({ id: "mine", page: "/my-town.html", open: "?start=walk", name: "Your own town", sign: "MY TOWN", about: "Your real town, from the open map: walk or drive down your own street, or take the tour.", x: -7, z: 31, face: Math.PI / 2, color: 0xc9872b, reach: 2.4, keep: 2.2 });
/** Whether it stands there. yours: the bridge says this page is its owner's; away: this page is in a friend's town; out: a picture of the town goes out now. */
export const stands = ({ yours = false, away = false, out = false } = {}) => yours === true && !away && !out;
export const ownNear = (p) => Math.hypot(p.x - OWN.x, p.z - OWN.z) < OWN.reach;
/** house: what render/cityPick.mjs's home() says. Its address is not said here: the line at the foot of the page may be read by whoever sits beside you. */
export const ownHint = (house) => (house && house.chosen ? "Your own town. Press Enter, or tap, to walk down your street. Only you see this gate." : "Your own town. Press Enter, or tap, to find your house. Only you see this gate.");
