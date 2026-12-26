// WebGLEngine/ui/flyAvatarDrive.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyAvatar-selfcheck.mjs
//
// WHAT MOVES THE FLY AVATAR (registered before this was written: docs/fly-avatar.md, Round Q): the two messages ui/avatarSwitch.js relays into its frame, turned into a
// state of render/flyBody.mjs. Pure: no DOM, no clock of its own -- every call is handed `now` in milliseconds -- so the gate drives it without a browser.
//
//   MOVE_STATE   swek:move -> state: idle rest, nod feed, wave groom, cheer flight, spin walk, dance sing, error takeoff. EVERY ROW OF THIS IS A CHOICE OF MINE, printed on the page.
//   TALKING      swek:talking on -> sing, off -> back; the courtship song is one wing held out and vibrated, used here as a metaphor only
//   HOLD_MS      how long a move holds before the fly goes back to what it was doing
//   createDrive({ neural }) { message(msg, now), stateAt(now), wantReplay(now), startReplay(timeline, now), stopReplay(), replaying(now) }
//   NEURAL_MN9, NEURAL_HOLD_MS   ROUND R (docs/fly-avatar-r.md, RB6): with { neural: true } a { type: "swek:neural", mn9: 0 to 1 } message is read: mn9 at or above NEURAL_MN9 holds `feed` for NEURAL_HOLD_MS after the LAST such message
//
// PRIORITY, highest first: an error (takeoff, for its hold), talking (sing), another move for its hold, (ROUND R, only with { neural: true }) a neural feed for its hold, a replay of a recorded episode, and at rest the idle schedule
// (a two-second groom every nine seconds, which is an ornament and said to be one). After IDLE_REPLAY_MS of idleness the drive says it WANTS a replay; the page then
// loads render/flyActivity.mjs and hands it a timeline. Nothing here invents a behaviour the host did not send or a recorded episode did not contain.
"use strict";

export const MOVE_STATE = Object.freeze({ idle: "rest", nod: "feed", wave: "groom", cheer: "flight", spin: "walk", dance: "sing", error: "takeoff" });
export const HOLD_MS = Object.freeze({ idle: 0, nod: 1400, wave: 2200, cheer: 2600, spin: 2600, dance: 3200, error: 2800 });
export const IDLE_GROOM = Object.freeze({ periodMs: 9000, startMs: 6000, lengthMs: 2400 });
export const IDLE_REPLAY_MS = 20000;
export const REPLAY_TICK_MS = 120;
export const NEURAL_MN9 = 0.5;      // MN9 is the proboscis-extension (feeding) motor neuron the live fly-brain page watches; at or above this the fly feeds
export const NEURAL_HOLD_MS = 1000;
const MESSAGE_TYPES = Object.freeze(["swek:move", "swek:talking"]);

export function createDrive({ neural = false } = {}) {
    let talking = false, talkingSince = 0, move = null, moveUntil = 0, idleSince = 0, replay = null, feedSince = 0, feedUntil = 0;
    function desired(now) {
        if (move && now >= moveUntil) { idleSince = Math.max(idleSince, moveUntil); move = null; }
        if (neural && feedUntil && now >= feedUntil) { idleSince = Math.max(idleSince, feedUntil); feedUntil = 0; }
        if (move === "error") return { state: "takeoff", t0: moveUntil - HOLD_MS.error, gait: 1, source: "move", tick: -1 };
        if (talking) return { state: "sing", t0: talkingSince, gait: 1, source: "talking", tick: -1 };
        if (move) return { state: MOVE_STATE[move], t0: moveUntil - HOLD_MS[move], gait: 1, source: "move", tick: -1 };
        if (neural && feedUntil && now < feedUntil) return { state: "feed", t0: feedSince, gait: 1, source: "neural", tick: -1 };
        if (replay) {
            // a requestAnimationFrame stamp is the frame's START, so it can be a hair behind the performance.now() the replay was started at; that frame shows the first tick rather than dropping the replay
            const k = Math.max(0, Math.floor((now - replay.start) / REPLAY_TICK_MS));
            if (k < replay.entries.length) {
                // the pose clock restarts where the state changes, so a state is always seen from its own beginning
                let j = k; while (j > 0 && replay.entries[j - 1].state === replay.entries[k].state && replay.entries[j - 1].gait === replay.entries[k].gait) j--;
                const e = replay.entries[k];
                return { state: e.state, t0: replay.start + j * REPLAY_TICK_MS, gait: e.gait, source: "replay", tick: k };
            }
            replay = null; idleSince = now;
        }
        const ph = (now - idleSince) % IDLE_GROOM.periodMs;
        if (ph >= IDLE_GROOM.startMs && ph < IDLE_GROOM.startMs + IDLE_GROOM.lengthMs) return { state: "groom", t0: now - (ph - IDLE_GROOM.startMs), gait: 1, source: "idle", tick: -1 };
        return { state: "rest", t0: idleSince, gait: 1, source: "idle", tick: -1 };
    }
    return {
        /** Hand it a message of the relay: { type: "swek:move", move } or { type: "swek:talking", on }. Anything else is ignored and returns false. */
        message(msg, now) {
            if (neural && msg && typeof msg === "object" && msg.type === "swek:neural") {
                // ROUND R: a well-formed message is a number from 0 to 1; anything else is ignored, and a number under NEURAL_MN9 is read and does nothing (it does not end a feed already held)
                if (typeof msg.mn9 !== "number" || !Number.isFinite(msg.mn9) || msg.mn9 < 0 || msg.mn9 > 1) return false;
                if (msg.mn9 >= NEURAL_MN9) { if (now >= feedUntil) feedSince = now; feedUntil = now + NEURAL_HOLD_MS; replay = null; }
                return true;
            }
            if (!msg || typeof msg !== "object" || !MESSAGE_TYPES.includes(msg.type)) return false;
            if (msg.type === "swek:talking") { const on = !!msg.on; if (on && !talking) talkingSince = now; if (!on && talking) idleSince = now; talking = on; if (on) replay = null; return true; }
            if (!Object.prototype.hasOwnProperty.call(MOVE_STATE, msg.move)) return false;
            if (msg.move === "idle") { move = null; moveUntil = 0; idleSince = now; return true; }
            move = msg.move; moveUntil = now + HOLD_MS[msg.move]; replay = null; return true;
        },
        /** { state, t0 (ms: when this state began), gait, source: "move" | "talking" | "neural" | "replay" | "idle", tick } at `now`. */
        stateAt(now) { return desired(now); },
        /** True once the fly has been idle for IDLE_REPLAY_MS and no replay is running. */
        wantReplay(now) { return !replay && !talking && !(move && now < moveUntil) && now - Math.max(idleSince, move ? moveUntil : 0, neural ? feedUntil : 0) >= IDLE_REPLAY_MS; },
        startReplay(timeline, now) { replay = { entries: timeline.entries, start: now }; },
        stopReplay(now = 0) { replay = null; idleSince = now; },
        replaying(now) { return !!replay && now - replay.start < replay.entries.length * REPLAY_TICK_MS; },
    };
}
