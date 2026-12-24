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
//   TRAINED, TRAINED_EPISODES, trainedEpisode(baked, key)   ROUND R: six trained episodes read from a baked file, not from the weights (below)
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

// ---- ROUND R: the trained flies (docs/fly-avatar-r.md, RA1 to RA6) ----------------------------------------------------------------------------------------------
// Six trained episodes join the twelve: FLY draw 1 of round 3 (brain/flyEscapeFreshRound.jsonl) and GF draw 1 of round 5 (brain/flyEscapeVisionRound.jsonl), seeds 1 to 3.
// The page does NOT read those result files: tools/ship/flyAvatarBake.mjs records the six episodes in node from the committed weights and writes render/flyTrainedEpisodes.json
// (per tick the four fields the rule reads as one number, and for a GF episode the 42 cells' activity in thousandths), and the gate re-records them and requires the file to equal them.
// The rule is applied to a trained frame exactly as to a hand-written one; nothing in it is extended.
export const TRAINED = Object.freeze([
    Object.freeze({ kind: "FLY", round: 3, draw: 1, file: "brain/flyEscapeFreshRound.jsonl", what: "trained: the fly's wiring (round 3, draw 1)" }),
    Object.freeze({ kind: "GF", round: 5, draw: 1, file: "brain/flyEscapeVisionRound.jsonl", what: "trained: the real Giant Fiber circuit, 42 cells (round 5, draw 1)" }),
]);
export const TRAINED_EPISODES = Object.freeze(TRAINED.flatMap((t) => SEEDS.map((seed) => Object.freeze({ kind: t.kind, seed }))));
// TWO EXTRAS, ADDED AFTER THE REGISTER AND AFTER LOOKING: on seeds 1 to 3 five of the six registered trained episodes are exactly the hand-written reflex's (the same episode hash; a trained fly
// here starts AT the reflex and its network overrules the rule only when its output passes 0.5). Over seeds 1 to 30 FLY draw 1 differs from the reflex on 14 and GF draw 1 on 4. Seed 4 is the
// first seed where both differ, so FLY/4 and GF/4 are in the file and the picker, labelled as chosen for that. No registered row forecast them.
export const TRAINED_EXTRAS = Object.freeze([Object.freeze({ kind: "FLY", seed: 4 }), Object.freeze({ kind: "GF", seed: 4 })]);
export const TRAINED_PICKER = Object.freeze([...TRAINED_EPISODES, ...TRAINED_EXTRAS]);
export const TRAINED_FILE = "/render/flyTrainedEpisodes.json";
export const MASK = Object.freeze({ caught: 1, mover: 2, home: 4, atFood: 8 });
export const isTrained = (kind) => TRAINED.some((t) => t.kind === kind);
export const episodeKey = (e) => `${e.kind}/${e.seed}`;
export const maskOf = (f) => (f.caught ? MASK.caught : 0) | (f.mover ? MASK.mover : 0) | (f.home ? MASK.home : 0) | (f.atFood ? MASK.atFood : 0);
/** A baked episode as the frames the rule reads (and, for a GF episode, each frame's 42 activities in thousandths; null for a FLY one). */
export function trainedEpisode(baked, key) {
    const e = baked && baked.episodes && Object.hasOwn(baked.episodes, key) ? baked.episodes[key] : null;
    if (!e) throw new Error(`flyActivity.trainedEpisode: no baked episode ${key}`);
    const frames = e.masks.map((m, k) => ({ caught: (m & MASK.caught) !== 0, mover: (m & MASK.mover) !== 0, home: (m & MASK.home) !== 0, atFood: (m & MASK.atFood) !== 0, units: e.units ? e.units[k] : null }));
    return { kind: key.split("/")[0], seed: e.seed, ticks: frames.length - 1, hash: e.hash, frames, trained: true };
}

export async function recordEpisode(kind, seed) {
    const M = await import("../brain/flyEscapeShow.mjs");
    return M.episode(M.flyOf(kind, {}), seed);
}
