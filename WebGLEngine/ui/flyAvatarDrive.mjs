// WebGLEngine/ui/flyAvatarDrive.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyAvatar-selfcheck.mjs
//
// WHAT MOVES THE FLY AVATAR (registered before this was written: docs/fly-avatar.md, Round Q): the two messages ui/avatarSwitch.js relays into its frame, turned into a
// state of render/flyBody.mjs. Pure: no DOM, no clock of its own -- every call is handed `now` in milliseconds -- so the gate drives it without a browser.
//
//   MOVE_STATE   swek:move -> state: idle rest, nod feed, wave groom, cheer flight, spin walk, dance sing, error takeoff. EVERY ROW OF THIS IS A CHOICE OF MINE, printed on the page.
//   TALKING      swek:talking on -> sing, off -> back; the courtship song is one wing held out and vibrated, used here as a metaphor only
//   HOLD_MS      how long a move holds before the fly goes back to what it was doing
//   createDrive() { message(msg, now), stateAt(now), wantReplay(now), startReplay(timeline, now), stopReplay(), replaying(now) }
//
// PRIORITY, highest first: an error (takeoff, for its hold), talking (sing), another move for its hold, a replay of a recorded episode, and at rest the idle schedule
// (a two-second groom every nine seconds, which is an ornament and said to be one). After IDLE_REPLAY_MS of idleness the drive says it WANTS a replay; the page then
// loads render/flyActivity.mjs and hands it a timeline. Nothing here invents a behaviour the host did not send or a recorded episode did not contain.
"use strict";

export const MOVE_STATE = Object.freeze({ idle: "rest", nod: "feed", wave: "groom", cheer: "flight", spin: "walk", dance: "sing", error: "takeoff" });
export const HOLD_MS = Object.freeze({ idle: 0, nod: 1400, wave: 2200, cheer: 2600, spin: 2600, dance: 3200, error: 2800 });
export const IDLE_GROOM = Object.freeze({ periodMs: 9000, startMs: 6000, lengthMs: 2400 });
export const IDLE_REPLAY_MS = 20000;
export const REPLAY_TICK_MS = 120;
const MESSAGE_TYPES = Object.freeze(["swek:move", "swek:talking"]);

export function createDrive() {
    let talking = false, talkingSince = 0, move = null, moveUntil = 0, idleSince = 0, replay = null;
    function desired(now) {
        if (move && now >= moveUntil) { idleSince = Math.max(idleSince, moveUntil); move = null; }
        if (move === "error") return { state: "takeoff", t0: moveUntil - HOLD_MS.error, gait: 1, source: "move", tick: -1 };
        if (talking) return { state: "sing", t0: talkingSince, gait: 1, source: "talking", tick: -1 };
        if (move) return { state: MOVE_STATE[move], t0: moveUntil - HOLD_MS[move], gait: 1, source: "move", tick: -1 };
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
            if (!msg || typeof msg !== "object" || !MESSAGE_TYPES.includes(msg.type)) return false;
            if (msg.type === "swek:talking") { const on = !!msg.on; if (on && !talking) talkingSince = now; if (!on && talking) idleSince = now; talking = on; if (on) replay = null; return true; }
            if (!Object.prototype.hasOwnProperty.call(MOVE_STATE, msg.move)) return false;
            if (msg.move === "idle") { move = null; moveUntil = 0; idleSince = now; return true; }
            move = msg.move; moveUntil = now + HOLD_MS[msg.move]; replay = null; return true;
        },
        /** { state, t0 (ms: when this state began), gait, source: "move" | "talking" | "replay" | "idle", tick } at `now`. */
        stateAt(now) { return desired(now); },
        /** True once the fly has been idle for IDLE_REPLAY_MS and no replay is running. */
        wantReplay(now) { return !replay && !talking && !(move && now < moveUntil) && now - Math.max(idleSince, move ? moveUntil : 0) >= IDLE_REPLAY_MS; },
        startReplay(timeline, now) { replay = { entries: timeline.entries, start: now }; },
        stopReplay(now = 0) { replay = null; idleSince = now; },
        replaying(now) { return !!replay && now - replay.start < replay.entries.length * REPLAY_TICK_MS; },
    };
}
