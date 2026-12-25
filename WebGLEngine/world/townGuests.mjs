// WebGLEngine/world/townGuests.mjs -- 2026-12-24 -- WHO CAN COME TO AVATAR TOWN BESIDES PEOPLE: the creatures and machines whose brains run on somebody else's computer (town-brain.html).
//
// The bridge knows only people (ai-bridge/routes/town.js), so what a guest is travels in its word for what it is doing: "fly/rest", "car/wait". This is the one list of the kinds, read by
// the town that draws them and by every brain that has to see them. Pure. Gates: tools/ship/townBrain-selfcheck.mjs, townCar-selfcheck.mjs, townFish-selfcheck.mjs and townCrab-selfcheck.mjs.
"use strict";
/** half: half its height, and wide: half its width at its widest, in metres, as the others see it. box: what a walker cannot walk through, half its width and half its length. many: the word the town counts them by. */
export const PERSON = Object.freeze({ half: 0.85, wide: 0.35 });
const where = (here) => (here ? "Its brain runs on this page, for Town TV." : "Its brain runs on another computer.");
export const GUESTS = Object.freeze({
    fly: Object.freeze({ half: 0.35, wide: 0.5, many: "flies", hint: (s, here) => `A fly. ${where(here)} Rush at it and it jumps; hold C while you walk to creep up on it.` }),
    fish: Object.freeze({ half: 0.09, wide: 0.42, many: "fish", hint: (s, here) => (s === "look" ? `The fish has come to look at you. ${where(here)}` : s === "dart" || s === "hide" ? "You frightened the fish. Give it a moment." : `A fish. ${where(here)} Stand still at the edge and it comes to look; rush up and it darts off.`) }),
    crab: Object.freeze({ half: 0.16, wide: 0.45, many: "crabs", hint: (s, here) => (s === "run" ? "The crab saw you move, and runs from the side you came from." : s === "hide" ? "The crab is down its hole. Stand still, and after a while it looks out." : s === "peep" ? "The crab looks out to see whether it is safe. Keep still." : s === "dare" ? "The crab has nowhere to run, so it holds up its claws." : `A crab. ${where(here)} It sees all the way round: stand still and it goes about its business, move near it and it runs.`) }),
    car: Object.freeze({ half: 0.95, wide: 1.75, box: Object.freeze([0.94, 1.75]), many: "cars", hint: (s, here) => (s === "wait" || s === "honk" ? "The car is waiting for you to get out of its way. If you don't, it goes round." : `A car. ${where(here)} Step into the road and it stops for you.`) }),
});
/** "fly", "car", or "" for a person. */
export const kindOf = (p) => { const m = /^([a-z]+)\//.exec(String((p && p.doing) || "")); return m && Object.hasOwn(GUESTS, m[1]) ? m[1] : ""; };
export const stateOf = (p) => (kindOf(p) ? p.doing.split("/")[1] : "");
export const sizeOf = (p) => GUESTS[kindOf(p)] || PERSON;
/** Somebody of radius r at p, against a box at b facing b.head: how far to step to be out of it by the shortest way, or null when clear of it. */
export function aside(p, b, [w, l], r = 0.35) {
    const s = Math.sin(b.head), c = Math.cos(b.head), dx = p.x - b.x, dz = p.z - b.z, on = dx * s + dz * c, left = dx * c - dz * s, W = w + r, L = l + r; if (Math.abs(on) >= L || Math.abs(left) >= W) return null;
    const a = (left < 0 ? -1 : 1) * (W - Math.abs(left)), f = (on < 0 ? -1 : 1) * (L - Math.abs(on)); return Math.abs(a) <= Math.abs(f) ? { x: a * c, z: -a * s } : { x: f * s, z: f * c };
}
