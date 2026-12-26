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
//   relayed into the frame by ui/avatarSwitch.js (it carries only these three, by design -- see its relay block):
//     swek:ai                -> what the AI is doing (thinking, idle) and the feeling it named for its own reply
//                            (ui/aiFeeling.mjs). That feeling is held AI_LOOK_S if nothing is spoken; if a voice starts
//                            in that time it is held for as long as the voice lasts, and LOOK_S after
//     swek:talking on/off    -> speaking while on; on -> off is idle and a warm look, or the AI's own feeling
//     swek:move              error -> startled; cheer or dance -> delighted; wave -> warm; nod -> warm, and a soft nod
//                            where visi plays gestures (listening, speaking); idle -> idle, resting mood; spin -> nothing
//
// Visi's "working" activity (it gathers into a ball) is never set: SweK sends no such signal into the frame, and
// inventing it would be drawing a state nothing caused. visi.voice() gets the relayed level (swek:mouth); when none has come
// lately the face speaks to upstream's own rhythm.
"use strict";
import { moveOf } from "./avatarFeelings.mjs";

export const REPLY_MS = 3000, VOICE_MS = 250;
export const LOOK_S = 2.5;   // how long a passing look is held before the resting mood returns, seconds
export const AI_LOOK_S = 8;    // and the AI's own feeling, which a reader needs time to see beside the text
export const MOVE_FEELINGS = Object.freeze({ error: "startled", cheer: "delighted", dance: "delighted", wave: "warm", nod: "warm" });

export function createVisiDrive(visi) {
    let replyUntil = null, talking = false, ai = null, aiUntil = 0, heardAt = null;   // ai: the feeling the AI named, until it is spoken or runs out
    const look = (feeling) => visi.feel(feeling, { hold: LOOK_S });
    const finish = () => { replyUntil = null; visi.idle(); look(ai || "warm"); ai = null; };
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
            if (on) { talking = true; replyUntil = null; visi.speak(); if (ai) visi.feel(ai); }
            else if (talking) { talking = false; finish(); }
        },
        mouth(level, now) { if (!talking || !Number.isFinite(level)) return; heardAt = now; visi.voice(Math.max(0, Math.min(1, level))); },
        ai({ activity, feeling, move }, now) {
            if (activity === "thinking") { ai = null; replyUntil = null; visi.think(); }
            else if (activity === "listening") visi.listen();
            else if (activity === "idle" && !talking) visi.idle();
            if (feeling) { ai = feeling; aiUntil = now + AI_LOOK_S * 1000; visi.feel(feeling, { hold: AI_LOOK_S }); }
            const nod = moveOf(move, "visi"); if (nod) visi.accent(nod);
        },
        move(name) {
            if (name === "idle") { talking = false; replyUntil = null; ai = null; visi.idle(); visi.feel(null); return; }
            if (!Object.prototype.hasOwnProperty.call(MOVE_FEELINGS, name)) return;
            if (ai && name !== "error") return;   // the SVG robot's moves come at random; the AI's own feeling outranks them
            look(MOVE_FEELINGS[name]);
            if (name === "nod") visi.accent("soft-nod");
        },
        /** Ends a reply whose time is up, and lets go of an AI feeling nobody spoke. The page calls it a few times a second. */
        tick(now) {
            if (replyUntil !== null && now >= replyUntil) finish();
            if (ai && !talking && now >= aiUntil) ai = null;
            if (heardAt !== null && (!talking || now - heardAt > VOICE_MS)) { heardAt = null; visi.voice(null); }
        },
    };
}
