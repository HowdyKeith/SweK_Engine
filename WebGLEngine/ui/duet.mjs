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
export const systemFor = (me, other, guest = "Guest") => `You are ${me.name}. ${me.about} You are talking with ${other.name}, face to face, and you both have bodies. A person called ${guest} is with you and may speak; when they have just spoken, answer them before anything else. ` + SYSTEM +
    ` Say only your own next line, never ${other.name}'s or ${guest}'s, and do not put your name in front of it. About once in four lines, when it fits, end with one more tag for something you two do together: [together: NAME], ` +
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

/** Two people as someone described them, or the usual two where nothing was written. */
export function castOf(d) {
    const line = (v, n) => String(typeof v === "string" ? v : "").replace(/\s+/g, " ").trim().slice(0, n), c = CAST.map((x, i) => ({ name: line(d && d[i] && d[i].name, 30) || x.name, about: line(d && d[i] && d[i].about, 400) || x.about }));
    if (c[0].name.toLowerCase() === c[1].name.toLowerCase()) c[1].name += " 2"; return c;
}
/** Which of the two a line is said to: the one it names, or null when it names neither or both. */
export function spokenTo(text, cast) {
    const has = cast.map(({ name }) => new RegExp("(^|[^\\p{L}\\p{N}])" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}\\p{N}])", "iu").test(text)); return has[0] === has[1] ? null : has[0] ? 0 : 1;
}

/**
 * One conversation. ask(who, system, prompt) -> { ok, text } or { ok: false, error }, text still tagged; say(who, line) resolves when the line is
 * over; act(name, who) does a thing together. run() returns { lines, error }; stop() ends it after what is happening now.
 * A PERSON MAY JOIN IN. join(text) puts their words next, whatever is being said, and the one they name answers first (else whoever was next); at least two more
 * lines follow, so that both can answer. It returns false when nobody is talking: then run(topic, 2, { more: true }) takes the same conversation up again.
 * hold() keeps the next line back until release(), for as long as the person is speaking.
 */
export function createDuet({ cast = CAST, ask, say, act, onThink = () => {}, guest = "Guest" }) {
    let stopped = false, running = false, lines = [], next = 0, said = [], held = null, letGo = null;
    const now = () => (typeof cast === "function" ? cast() : cast), waiting = async () => { while (held && !stopped) await held; };
    const deliver = async (who, raw) => {
        const l = readLine(raw); if (!l.text) return false;
        lines.push({ who, name: now()[who].name, ...l }); await say(who, l); if (l.together && !stopped && !said.length) await act(TOGETHER[l.together], who); return true;
    };
    const release = () => { held = null; if (letGo) letGo(); };
    return {
        get lines() { return lines; }, get running() { return running; }, release,
        hold() { if (!held) held = new Promise((r) => { letGo = r; }); },
        stop() { stopped = true; said = []; release(); },
        join(text) { const t = String(text ?? "").replace(/\s+/g, " ").trim().slice(0, 500); if (!t) return running; said.push(t); return running && !stopped; },
        async run(topic, turns = 6, { more = false } = {}) {
            stopped = false; running = true; if (!more) { lines = []; next = 0; }
            try {
                for (let n = Math.max(1, Math.min(MAX_TURNS, turns | 0)); n > 0 && !stopped; n--, next = 1 - next) {
                    const heard = () => { for (const t of said.splice(0)) { lines.push({ who: -1, name: guest, text: t }); next = spokenTo(t, now()) ?? next; n = Math.max(n, 2); } };
                    await waiting(); heard(); const c = now(); let r = null, from = 0;
                    do { from = lines.length; onThink(next, true); r = await ask(next, systemFor(c[next], c[1 - next], guest), promptFor(topic, lines, c[next])); onThink(next, false); await waiting(); heard(); } while (!stopped && lines.length > from);   // spoken to meanwhile: that answer came too late
                    if (stopped) break;
                    if (!r || !r.ok) return { lines, error: (r && r.error) || "no reply" };
                    if (!(await deliver(next, r.text))) return { lines, error: c[next].name + " had nothing to say" };
                    if (said.length && n === 1) n = 2;
                }
                return { lines, error: null };
            } finally { running = false; }
        },
        async demo(script = DEMO) { stopped = false; lines = []; said = []; for (const [who, raw] of script) { if (stopped) break; await deliver(who, raw); } return { lines, error: null }; },
    };
}
