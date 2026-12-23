// WebGLEngine/ui/visiDrive.mjs -- 2026-12-23
//
// WHAT DRIVES THE VISI FACE IN SWEK: the events this tree already has, turned into calls on a visi store
// (joshkim456/visi's createVisi, vendored). No DOM and no clock of its own -- every call is handed `now` in
// milliseconds -- so tools/ship/visiAvatar-selfcheck.mjs drives it, against the real store, without a browser.
//
//   on the page's own window (when /visi-avatar.html is opened by itself, beside the voice layer):
//     engine:wakeState  idle -> idle; capturing -> listening, with a soft nod; busy -> thinking
//     engine:voiceTranscript -> thinking
//     engine:voiceReply      -> speaking for REPLY_MS, then idle and a warm look
//     engine:voiceError      -> startled
//   relayed into the frame by ui/avatarSwitch.js (it carries only these two, by design -- see its relay block):
//     swek:talking on/off    -> speaking while on; on -> off is idle and a warm look
//     swek:move              error -> startled; cheer or dance -> delighted; wave -> warm; nod -> warm, and a soft nod
//                            where visi plays gestures (listening, speaking); idle -> idle, resting mood; spin -> nothing
//
// Visi's "working" activity (it gathers into a ball) is never set: SweK sends no such signal into the frame, and
// inventing it would be drawing a state nothing caused. visi.voice() is not called for the same reason -- no level is
// relayed -- so the face speaks to upstream's own rhythm.
"use strict";

export const REPLY_MS = 3000;
export const LOOK_S = 2.5;   // how long a passing look is held before the resting mood returns, seconds
export const MOVE_FEELINGS = Object.freeze({ error: "startled", cheer: "delighted", dance: "delighted", wave: "warm", nod: "warm" });

export function createVisiDrive(visi) {
    let replyUntil = null, talking = false;
    const look = (feeling) => visi.feel(feeling, { hold: LOOK_S });
    const finish = () => { replyUntil = null; visi.idle(); look("warm"); };
    return {
        wakeState(state) {
            if (!["idle", "capturing", "busy"].includes(state)) return;
            replyUntil = null;
            if (state === "idle") visi.idle();
            else if (state === "capturing") { visi.listen(); visi.accent("soft-nod"); }
            else visi.think();
        },
        transcript() { replyUntil = null; visi.think(); },
        reply(now) { replyUntil = now + REPLY_MS; visi.speak(); },
        error() { look("startled"); },
        talking(on) {
            if (on) { talking = true; replyUntil = null; visi.speak(); }
            else if (talking) { talking = false; finish(); }
        },
        move(name) {
            if (name === "idle") { talking = false; replyUntil = null; visi.idle(); visi.feel(null); return; }
            if (!Object.prototype.hasOwnProperty.call(MOVE_FEELINGS, name)) return;
            look(MOVE_FEELINGS[name]);
            if (name === "nod") visi.accent("soft-nod");
        },
        /** Ends a reply whose time is up. The page calls it a few times a second. */
        tick(now) { if (replyUntil !== null && now >= replyUntil) finish(); },
    };
}
