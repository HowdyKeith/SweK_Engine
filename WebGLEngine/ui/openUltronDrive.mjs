// WebGLEngine/ui/openUltronDrive.mjs -- 2026-12-21
//
// WHAT DRIVES THE ULTRON ORB IN SWEK: the events this tree already has, turned into the inputs the vendored orb
// (vendor/openultron/orbStates.mjs's resolveOrbState) takes. Pure: no DOM, no clock of its own -- every call is
// handed `now` in milliseconds -- so tools/ship/openUltronOrb-selfcheck.mjs can drive it without a browser.
//
// Upstream, the HUD feeds the orb from its own voice pipeline (phase, effort, tools running, the wake word, the
// finished reply, a failure). SweK has no such pipeline inside a framed avatar, so this maps what it DOES have:
//
//   on the page's own window (when /openultron-orb.html is opened by itself, beside the voice layer):
//     engine:wakeState  idle -> idle; capturing -> listening, and the wake beat; busy -> thinking
//     engine:voiceTranscript -> thinking
//     engine:voiceReply      -> speaking, for REPLY_MS, then the success beat
//     engine:voiceError      -> the error beat
//   relayed into the frame by ui/avatarSwitch.js (it carries only these three, by design -- see its relay block):
//     swek:talking on/off    -> speaking while on; on -> off is the success beat
//     swek:move              error -> the error beat; cheer -> the success beat; wave or nod -> the wake beat;
//                            idle -> idle; spin and dance change nothing (the orb has no move for them)
//     swek:ai                -> the AI's thinking, listening and idle (ui/aiFeeling.mjs). The feeling it names is a colour,
//                            which is the page's (ui/avatarFeelings.mjs's createOrbTint), not this drive's
//
// Effort stays "normal" and no tool ever runs: SweK sends neither, and inventing them would be drawing a
// state nothing caused. The voice level while speaking is synthetic, upstream's own formula for browser voices
// that expose no audio stream (0.35 + 0.25 sin(t/90) sin(t/233)).
"use strict";

export const REPLY_MS = 3000;
export const MOVE_BEATS = Object.freeze({ error: "error", cheer: "done", wave: "wake", nod: "wake", idle: "idle" });

/** A drive. Every method takes `now` (ms, the page's performance.now()). */
export function createUltronDrive() {
    const s = { phase: "idle", wakeAt: -Infinity, doneAt: -Infinity, errorAt: -Infinity, replyUntil: -Infinity, talking: false };
    const settle = (now) => { if (s.phase === "speaking" && !s.talking && now >= s.replyUntil) { s.phase = "idle"; s.doneAt = s.replyUntil; } };
    return {
        wakeState(state, now) {
            settle(now);
            if (state === "idle") s.phase = "idle";
            else if (state === "capturing") { s.phase = "listening"; s.wakeAt = now; }
            else if (state === "busy") s.phase = "thinking";
        },
        transcript(now) { settle(now); s.phase = "thinking"; },
        reply(now) { s.phase = "speaking"; s.replyUntil = now + REPLY_MS; },
        error(now) { settle(now); s.errorAt = now; },
        talking(on, now) {
            settle(now);
            if (on) { s.talking = true; s.phase = "speaking"; s.replyUntil = -Infinity; }
            else if (s.talking) { s.talking = false; s.phase = "idle"; s.doneAt = now; }
        },
        ai(activity, now) {
            settle(now);
            if (s.phase === "speaking" && s.talking) return;
            if (activity === "thinking" || activity === "listening" || activity === "idle") s.phase = activity;
        },
        move(name, now) {
            settle(now);
            const beat = Object.prototype.hasOwnProperty.call(MOVE_BEATS, name) ? MOVE_BEATS[name] : null;
            if (beat === "error") s.errorAt = now;
            else if (beat === "done") s.doneAt = now;
            else if (beat === "wake") s.wakeAt = now;
            else if (beat === "idle") { s.phase = "idle"; s.talking = false; }
        },
        /** The orb's inputs at `now`: resolveOrbState's argument, plus the voice levels and the beat clocks. */
        inputs(now) {
            settle(now);
            const speaking = s.phase === "speaking";
            return {
                orb: { phase: s.phase, effort: "normal", tools: 0, wakeAt: s.wakeAt, doneAt: s.doneAt, errorAt: s.errorAt, now },
                amp: speaking ? 0.35 + 0.25 * Math.sin(now / 90) * Math.sin(now / 233) : 0,
                listen: 0,
                sinceWake: (now - s.wakeAt) / 1000,
                sinceDone: (now - s.doneAt) / 1000,
            };
        },
    };
}
