// WebGLEngine/render/flyActivity.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyAvatar-selfcheck.mjs
//
// THE FLY'S ACTIVITIES, REPLAYED (registered before this was written: docs/fly-avatar.md, Round Q). An episode that brain/flyEscapeShow.mjs recorded -- a hand-written
// fly in the escape environment, tick by tick -- becomes a timeline of the nine states of render/flyBody.mjs by a rule printed below, and nothing else in a frame is read.
//
//   RULE_LINES                   the rule, as lines a page shows (line 0, caught, and the register's five lines 1 to 5); tried IN THIS ORDER, the first that fits a frame wins
//   stateOfFrame(frame)          { state, gait, rule } for one frame: its `caught`, `mover`, `home` and `atFood`
//   timelineOf(episode)          { entries: [{ state, gait }], counts, hash, ticks }
//   EPISODES                     the twelve episodes the avatar goes through when it is idle (four hand-written flies on seeds 1 to 3), in a fixed order
//   recordEpisode(kind, seed)    the episode itself (imports brain/flyEscapeShow.mjs, so a page loads this file only when it wants a replay)
//
// WHAT THIS IS NOT, SAID PLAINLY: the fly is not driven by the Giant Fiber circuit or by any trained fly; these are four rules a person wrote (freeze, hide, fleeAll, reflex),
// run in a grid-world escape environment, and the pictures are of what those rules did. "Going home" is the environment's own word for the action's sign.
"use strict";

export const KINDS = Object.freeze(["reflex", "fleeAll", "freeze", "hide"]);
export const SEEDS = Object.freeze([1, 2, 3]);
export const EPISODES = Object.freeze(SEEDS.flatMap((seed) => KINDS.map((kind) => Object.freeze({ kind, seed }))));
export const FAST = 2;   // the gait of a flee, against a walk's 1

export const RULE_LINES = Object.freeze([
    "0. the frame says the fly was caught: caught",
    "1. no mover and the fly is at its food: feed",
    "2. a mover is in the sky and the fly is going home: flee (a walk at twice the pace)",
    "3. no mover and the fly is going home: walk home",
    "4. a mover is in the sky and the fly is not going home: freeze",
    "5. none of those: walk",
]);

export function stateOfFrame(f) {
    if (f.caught) return { state: "caught", gait: 1, rule: 0 };
    if (!f.mover && f.atFood) return { state: "feed", gait: 1, rule: 1 };
    if (f.mover && f.home) return { state: "walk", gait: FAST, rule: 2 };
    if (!f.mover && f.home) return { state: "walk", gait: 1, rule: 3 };
    if (f.mover && !f.home) return { state: "freeze", gait: 1, rule: 4 };
    return { state: "walk", gait: 1, rule: 5 };
}

const STATE_INDEX = Object.freeze({ rest: 0, groom: 1, walk: 2, feed: 3, freeze: 4, sing: 5, takeoff: 6, flight: 7, caught: 8 });
export function timelineOf(ep) {
    const entries = [], counts = {}; let h = 0x811c9dc5;
    for (const f of ep.frames) {
        const s = stateOfFrame(f); entries.push({ state: s.state, gait: s.gait });
        const key = s.gait === FAST ? "flee" : s.state; counts[key] = (counts[key] || 0) + 1;
        h ^= STATE_INDEX[s.state] * 4 + s.gait; h = Math.imul(h, 0x01000193) >>> 0;
    }
    return { entries, counts, ticks: entries.length, hash: (h >>> 0).toString(16).padStart(8, "0") };
}

export async function recordEpisode(kind, seed) {
    const M = await import("../brain/flyEscapeShow.mjs");
    return M.episode(M.flyOf(kind, {}), seed);
}
