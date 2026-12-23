// WebGLEngine/ui/aiFeeling.mjs -- 2026-12-23
//
// THE AI PICKS THE LOOK, IN THE SAME REPLY. Every provider behind /ai/chat (ai-bridge/aiProviders.js) takes a system
// prompt and gives back plain text, and none of them is given tools there. So the feeling is asked for as a tag at the
// front of the reply -- "[feeling: delighted] Hello!" -- which costs no second call and works on a small local model as
// well as a hosted one. readReply() takes the tag off before anyone reads or hears the text.
//
// *** NO TAG, OR A WORD THAT IS NOT ON THE LIST, IS NO FEELING. *** It is not guessed from the wording: a face moved by
// a guess would be saying something the model did not.
//
// *** ONE SIGNAL, FROM CLOSED SETS. *** askAi() announces on window as `swek:ai`, { activity, feeling }, and
// ui/avatarSwitch.js relays it into whichever avatar is mounted after cleanSignal() has dropped everything that is not
// one of the words below. The model's text itself never crosses into a frame.
"use strict";

export const FEELINGS = Object.freeze(["calm", "warm", "curious", "unsure", "delighted", "startled", "angry", "deflated", "docile", "disdainful", "neutral"]);
export const ACTIVITIES = Object.freeze(["idle", "listening", "thinking"]);   // speaking is not here: swek:talking says it, when a voice really starts
export const PROVIDERS = Object.freeze(["gemini", "claude", "openai", "grok", "ollama", "mlx", "hermes"]);

const KEY_ENV = { gemini: "GEMINI_API_KEY", claude: "ANTHROPIC_API_KEY", openai: "OPENAI_API_KEY", grok: "GROK_API_KEY" };   // ai-bridge/aiCreds.js's own names

export const SYSTEM = "You are the voice of the SweK Engine, shown to the user as an animated face. Begin every reply with one tag naming how the face should look " +
    "while saying it, exactly in this form: [feeling: NAME]. NAME is one of: " + FEELINGS.join(", ") + ". Choose the one that honestly fits what you are saying; " +
    "use neutral for plain facts. After the tag, reply in one to three short sentences of plain text, because it may be read aloud.";

const TAG = /^\s*[*_`]*\[\s*(?:feeling|feel|emotion|mood)\s*[:=]\s*([^\]\n]{0,40})\][*_`]*[ \t]*\n?/i;

/** { text, feeling }: the reply without its tag, and the feeling it named, or null. */
export function readReply(raw) {
    const s = String(raw == null ? "" : raw), m = TAG.exec(s);
    if (!m) return { text: s.trim(), feeling: null };
    const word = m[1].trim().toLowerCase().replace(/^["']|["']$/g, "");
    return { text: s.slice(m[0].length).trim(), feeling: FEELINGS.includes(word) ? word : null };
}

/** Only known words, or null when none is left. What a frame is sent, and what it takes. */
export function cleanSignal(d) {
    const activity = d && ACTIVITIES.includes(d.activity) ? d.activity : null, feeling = d && FEELINGS.includes(d.feeling) ? d.feeling : null;
    return activity || feeling ? { activity, feeling } : null;
}

/** What to tell a person about an error string from ai-bridge/aiProviders.js. */
export function explain(error, provider) {
    const e = String(error || "no reply");
    if (/^no_key_for_/.test(e)) return `there is no key for ${provider}. ` + (provider === "gemini" ? "Save one in Asset Studio (Windows), or set" : "Set") +
        ` ${KEY_ENV[provider] || "its key variable"} where the bridge starts, or pick another AI here.`;
    if (/^(ollama|mlx|hermes)_unreachable/.test(e)) return `${provider} is not running on the box that serves this page.`;
    return e;
}

/**
 * One question to the AI. Announces thinking, then the reply's feeling, or the error move every avatar already knows.
 * Returns { ok, text, feeling } or { ok: false, error }; never throws. `fetch` and `emit(type, detail)` are for a gate.
 */
export async function askAi(prompt, { provider = "gemini", model, fetch: f = globalThis.fetch, emit = (type, detail) => window.dispatchEvent(new CustomEvent(type, { detail })) } = {}) {
    emit("swek:ai", { activity: "thinking", feeling: null });
    let out;
    try {
        const body = { provider, prompt, system: SYSTEM };
        if (model) body.model = model;
        out = await (await f("/ai/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })).json();
    } catch (e) { out = { ok: false, error: "the bridge did not answer (" + ((e && e.message) || e) + ")" }; }
    const r = out && out.ok ? readReply(out.text) : null;
    if (!r || !r.text) {
        emit("swek:ai", { activity: "idle", feeling: null });
        emit("swek:move", { move: "error", from: "ai" });
        return { ok: false, error: explain(out && out.error, provider) };
    }
    emit("swek:ai", { activity: "idle", feeling: r.feeling });
    return { ok: true, text: r.text, feeling: r.feeling };
}
