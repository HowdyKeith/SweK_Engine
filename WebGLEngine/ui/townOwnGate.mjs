// WebGLEngine/ui/townOwnGate.mjs -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-30 -- THE GATE TO YOUR OWN TOWN, FOR THE TOWN'S PAGE: world/townOwnGate.mjs says where it is and whose, world/townScene.mjs draws it like the others. Gate: tools/ship/townOwnGate-selfcheck.mjs.
"use strict";
import { OWN, stands, ownNear, ownHint } from "../world/townOwnGate.mjs"; import { buildDoor } from "../world/townScene.mjs";
/** yours(), away(), out(): see stands(). home(): the house kept in this browser, or null. */
export function createOwnGate({ scene, data = {}, yours, away, out, home, ground = 0.4 }) {
    let made = null, here = false; const see = () => stands({ yours: yours(), away: away(), out: out() });
    return { get here() { return here; }, get made() { return made; },
        /** The gate, when p is at it. */ at: (p) => (here && ownNear(p) ? OWN : null), hint: () => ownHint(home()),
        step(t, p) { here = see(); if (here && !made) { made = buildDoor(OWN, ground); scene.add(made.group); } if (made) { made.group.visible = here; if (here) { const u = made.glow.material.uniforms; u.t.value = t; u.near.value = ownNear(p) ? 1 : 0; } } data.ownGate = here ? "here" : ""; },
        /** Asked again right before a picture is drawn, so that not one frame of it goes out. */ veil() { if (made && made.group.visible && !see()) made.group.visible = here = false; } };
}
