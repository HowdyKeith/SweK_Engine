// WebGLEngine/render/afterstrikeCues.mjs -- 2026-12-21
//
// WHICH AFTERSTRIKE ATTACK PLAYS ON WHICH FIGHT EVENT, in bomber.html. Pure: it reads brain/dogfightArena.mjs's
// events and the arena's crafts and returns cast requests; it touches no scene, so
// tools/ship/afterstrikeBomber-selfcheck.mjs can run it on a real fight without a browser.
//
// The attacks are vendor/nightglass-afterstrike's (kevintngo/nightglass-afterstrike, MIT): eleven "characterless"
// Three.js effects, each a few seconds long. They are SPECTACLE, NOT PHYSICS -- nothing here changes the fight;
// the arena has already decided every hit, engine, kill and ram before a cue is read. The pairing is a choice, by
// look and by name, and is written down here rather than implied:
//
//   an engine shot out            fault-engine  (II)   "a molten cube locks together and slams" -- at that engine
//   a fighter destroyed           silk-reaver   (II)   "two red sweeps followed by a diagonal cleave" -- at the fighter
//   the bomber destroyed          crownfall     (III)  "a bronze crown drops and splits" -- at the bomber
//   a collision (a ram)           split-second  (III)  "crescent blades shear" -- at the first craft of the pair, once
//
// Hits are NOT cued: a fight has hundreds, the attacks last seconds, and the page already flashes every hit.
// Sizes are in the arena's metres: the attacks are drawn about ten metres across at scale 1, so a cue's scale is
// the size of what it marks over ten -- the bomber's span, a fighter's span, an engine's part radius.
"use strict";

export const CUES = Object.freeze({
    engine: Object.freeze({ set: "ii", id: "fault-engine" }),
    fighterKill: Object.freeze({ set: "ii", id: "silk-reaver" }),
    bomberKill: Object.freeze({ set: "iii", id: "crownfall" }),
    collision: Object.freeze({ set: "iii", id: "split-second" }),
});
/** The attack ids each vendored collection holds, as its own catalog names them. */
export const ATTACK_IDS = Object.freeze({ ii: Object.freeze(["silk-reaver", "choir-rail", "paper-tempest", "fault-engine", "thorn-rush", "star-manta"]),
    iii: Object.freeze(["crownfall", "razor-noon", "slipstitch", "split-second", "afterbell"]) });
export const ATTACK_SIZE_M = 10;   // an attack's footprint at scale 1, roughly; see the header
export const FIGHTER_SPAN_M = 9;   // the trainer-class fighter, wing tip to wing tip, roughly; a jet is drawn the same size in bomber.html

const heading = (v) => Math.atan2(v[1], v[0]);

/**
 * The cast requests for one tick's events. `crafts` is arena.crafts; `partCentre(craft, partIndex)` returns a world
 * position for a bomber part (bomber.html passes physics/mechanics/bomber.mjs's partCentres); `bomberSpan(craft)`
 * its span in metres. Each request: { cue, set, id, at: [x, y, z] world metres, scale, yaw (the craft's heading) }.
 */
export function cuesFor(events, crafts, { partCentre, bomberSpan }) {
    const out = [], byId = (id) => crafts.find((c) => c.id === id);
    for (const e of events || []) {
        if (e.type === "engine") {
            const c = byId(e.craft); if (!c) continue;
            const p = partCentre(c, e.part), r = c.bomber && c.bomber.parts[e.part] ? c.bomber.parts[e.part].radius : 1;
            out.push({ cue: "engine", ...CUES.engine, at: [p[0], p[1], p[2]], scale: Math.max(0.15, (2 * r) / ATTACK_SIZE_M), yaw: heading(c.state.vel) });
        } else if (e.type === "kill") {
            const c = byId(e.craft); if (!c) continue;
            const cue = c.bomber ? "bomberKill" : "fighterKill";
            const span = c.bomber ? bomberSpan(c) : FIGHTER_SPAN_M;
            out.push({ cue, ...CUES[cue], at: [...c.state.pos], scale: span / ATTACK_SIZE_M, yaw: heading(c.state.vel) });
        } else if (e.type === "collision") {
            if (!(e.craft < e.with)) continue;   // the arena reports a ram once per craft; cue it once per pair
            const c = byId(e.craft); if (!c) continue;
            const other = byId(e.with), span = (c.bomber || (other && other.bomber)) ? bomberSpan(c.bomber ? c : other) : FIGHTER_SPAN_M;
            out.push({ cue: "collision", ...CUES.collision, at: [...c.state.pos], scale: span / ATTACK_SIZE_M, yaw: heading(c.state.vel) });
        }
    }
    return out;
}

/**
 * Z-up (the arena's world: x east, y north, z up) to the attacks' Y-up frame, inside a group rotated +90 degrees
 * about X, which maps local (x, y, z) to world (x, -z, y); so local = (X, Z, -Y). A heading h (radians from +X
 * toward +Y) needs no sign change as a yaw: a positive yaw about local +Y turns local +X toward local -Z, which is
 * world +Y. The gate checks both against a real Three.js group.
 */
export const toYUp = ([X, Y, Z]) => [X, Z, -Y];
