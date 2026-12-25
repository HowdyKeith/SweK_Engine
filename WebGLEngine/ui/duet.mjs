// WebGLEngine/ui/duet.mjs -- 2026-12-23
//
// TWO AVATARS IN CONVERSATION: who speaks, what each is told, and the six things vendor/emotes's figures do together. The page is
// avatar-duet.html. Each speaker is one question to /ai/chat through ui/aiFeeling.mjs, with the conversation so far as the prompt, so the two may
// be two different AIs. A line may carry one more tag, [together: duel], and that is done when the line has been said.
// Every turn is a paid call on a hosted AI, so a conversation has an end: MAX_TURNS, and a button. Pure: the page passes in ask, say and act.
// Gate: tools/ship/avatarDuet-selfcheck.mjs.
"use strict";
import { SYSTEM, readReply } from "./aiFeeling.mjs";

/** What the two do together, by the clip pair that does it. The speaker is A. */
export const TOGETHER = Object.freeze({ highfive: "HighFlyers", lefthanging: "LeftHanging", duel: "QuickDraw", fistbump: "Shockwave", puppet: "StringTheory", spar: "NearMiss" });
export const MAX_TURNS = 12;
const TAG = /[*_`]*\[\s*together\s*[:=]\s*([^\]\n]{0,40})\][*_`]*/gi;

/** { text, feeling, move, together } of one reply. */
export function readLine(raw) {
    let together = null;
    const r = readReply(String(raw == null ? "" : raw).replace(TAG, (_, w) => { const k = w.trim().toLowerCase().replace(/[\s_-]/g, ""); if (!together && Object.prototype.hasOwnProperty.call(TOGETHER, k)) together = k; return ""; }));
    return { ...r, together };
}
export const systemFor = (me, other) => `You are ${me.name}. ${me.about} You are talking with ${other.name}, face to face, and you both have bodies. ` + SYSTEM +
    ` Say only your own next line, never ${other.name}'s, and do not put your name in front of it. About once in four lines, when it fits, end with one more tag for something you two do together: [together: NAME], ` +
    `where NAME is one of: ${Object.keys(TOGETHER).join(", ")}.`;
export function promptFor(topic, lines, me) {
    return `The conversation is about: ${topic}\n` + (lines.length ? "So far:\n" + lines.map((l) => `${l.name}: ${l.text}`).join("\n") + `\n\n${me.name}, your next line:` : `\n${me.name}, you speak first.`);
}

export const CAST = Object.freeze([
    { name: "Ada", about: "You are quick, curious and a little too sure of yourself." },
    { name: "Bo", about: "You are dry, patient and hard to impress." },
]);
/** For a box with no AI: who speaks, then a reply as a model would give it. */
export const DEMO = Object.freeze([
    [0, "[feeling: delighted] [move: wave] Bo! Every test passed this morning."],
    [1, "[feeling: unsure] [move: shrug] They passed yesterday too, and then we found the bug."],
    [0, "[feeling: warm] Fine. High five first, bugs after? [together: lefthanging]"],
    [1, "[feeling: disdainful] [move: clap] Smooth. Let us settle it properly. [together: duel]"],
    [0, "[feeling: curious] [move: bow] You are faster than you look."],
    [1, "[feeling: delighted] So are you. All right, a real one this time. [together: highfive]"],
]);

/**
 * One conversation. ask(who, system, prompt) -> { ok, text } or { ok: false, error }, text still tagged; say(who, line) resolves when the line is
 * over; act(name, who) does a thing together. run() returns { lines, error }; stop() ends it after what is happening now.
 */
export function createDuet({ cast = CAST, ask, say, act, onThink = () => {} }) {
    let stopped = false;
    const deliver = async (who, raw, lines) => {
        const l = readLine(raw); if (!l.text) return false;
        lines.push({ who, name: cast[who].name, ...l }); await say(who, l); if (l.together && !stopped) await act(TOGETHER[l.together], who); return true;
    };
    return {
        stop() { stopped = true; },
        async run(topic, turns = 6) {
            stopped = false; const lines = []; let who = 0;
            for (let n = Math.max(1, Math.min(MAX_TURNS, turns | 0)); n > 0 && !stopped; n--, who = 1 - who) {
                onThink(who, true); const r = await ask(who, systemFor(cast[who], cast[1 - who]), promptFor(topic, lines, cast[who])); onThink(who, false);
                if (stopped) break;
                if (!r || !r.ok) return { lines, error: (r && r.error) || "no reply" };
                if (!(await deliver(who, r.text, lines))) return { lines, error: cast[who].name + " had nothing to say" };
            }
            return { lines, error: null };
        },
        async demo(script = DEMO) { stopped = false; const lines = []; for (const [who, raw] of script) { if (stopped) break; await deliver(who, raw, lines); } return { lines, error: null }; },
    };
}
