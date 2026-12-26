// WebGLEngine/ui/avatarChat.mjs -- 2026-12-24
//
// ONE QUESTION TO THE AVATAR, typed or spoken: server.html's chat box and its microphone both come through here. It puts who the avatar is and what it remembers
// (ui/avatarMind.mjs) and what it can do (ui/avatarActions.mjs) before the engine's own instructions, asks (ui/aiFeeling.mjs), keeps what was said and carries out
// the one wish the reply marked. A test it offered to run is waiting: the next thing said, if it is a plain yes or no, answers that and is not sent to the AI.
// And mountMind(), the panel behind the brain button: who it is, how it sounds, what it knows, and a button that forgets.
"use strict";
import { askAi, SYSTEM } from "./aiFeeling.mjs";
import { systemOf, promptOf, LIMITS } from "./avatarMind.mjs";
import { factsFor } from "./guide.mjs";
import { ACTIONS_SYSTEM, wishOf, carryOut, isYes, isNo } from "./avatarActions.mjs";

/** ask(text, { spoken, ...askAi's options }) -> { ok, text, more, buttons } or { ok: false, error }. `more` is what came of the wish, `buttons` what to press. */
export function createChat({ mind, hands, ask = askAi }) {
    // 2026-12-24 -- a guide: the pages that bear on what was said, in their own words, so that "what is there about the sea?" is answered from what is here
    const known = async (text) => { try { return factsFor(text, await hands.pages()); } catch (e) { return ""; } };
    let waits = null, here = [];   // here: this visit's lines, all there is when nothing is to be kept
    return {
        get waiting() { return !!waits; },
        /** The offer was pressed, or is over. */
        settle() { waits = null; },
        forget() { here = []; waits = null; mind.forget(); },
        async ask(text, { spoken = false, ...opts } = {}) {
            const w = waits; waits = null;
            if (w && isYes(text)) return { ok: true, text: "Running it now.", more: "", buttons: [], later: w.run() };
            if (w && isNo(text)) return { ok: true, text: "All right, I won't.", more: "", buttons: [] };
            const m = mind.reload(), r = await ask(promptOf(text, m.keep ? m.lines : here, spoken), { ...opts, system: systemOf(m) + (await known(text)) + ACTIONS_SYSTEM + SYSTEM }); if (!r.ok) return r;
            const did = await carryOut(wishOf(r.wish), hands); waits = did.waits;
            here = [...here, { you: text, ai: r.text }].slice(-LIMITS.lines); mind.said(text, r.text); const learned = mind.learn(r.remember || []);
            return { ok: true, text: r.text, more: did.text, buttons: did.buttons, learned };
        },
    };
}

/** The panel. host gets it, button opens it. onForget() is told when everything about the person goes. */
export function mountMind({ host, button, mind, onForget = () => mind.forget(), win = window }) {
    const doc = win.document, el = (tag, props = {}, ...kids) => { const e = Object.assign(doc.createElement(tag), props); e.append(...kids); return e; };
    const box = "background:#0c1410;color:var(--ink);border:1px solid var(--line);border-radius:5px;font:11px ui-monospace,monospace;padding:3px 6px;";
    const field = (id, label, node) => { node.id = id; node.style.cssText = box + "flex:1;min-width:0;"; return el("label", { style: "display:flex;gap:6px;align-items:center;" }, el("span", { textContent: label, style: "min-width:74px;color:var(--dim);" }), node); };
    const text = (max, hint) => el("input", { type: "text", maxLength: max, placeholder: hint });
    const name = text(LIMITS.name, "SweK"), about = text(LIMITS.about, "cheerful, curious, a little dramatic\u2026"), you = text(LIMITS.name, "what should it call you?"), voice = el("select"), pitch = el("input", { type: "range", min: 0.5, max: 2, step: 0.05 });
    const keep = el("input", { type: "checkbox", id: "mindKeep" }), list = el("div", { id: "mindFacts", style: "display:flex;flex-direction:column;gap:2px;" }), said = el("div", { id: "mindSaid", style: "color:var(--dim);" });
    const small = (label, id) => el("button", { type: "button", textContent: label, id, style: box + "cursor:pointer;" }), forget = small("Forget me", "mindForget"), hearIt = small("Hear it", "mindHear");
    const panel = el("div", { id: "mindPanel", hidden: true }, field("mindName", "Its name", name), field("mindAbout", "Who it is", about), field("mindVoice", "Its voice", voice), field("mindPitch", "Pitch", pitch), field("mindYou", "Your name", you),
        el("label", { style: "display:flex;gap:6px;align-items:center;" }, keep, "Remember me between visits"), list, said, el("div", { style: "display:flex;gap:5px;" }, hearIt, forget),
        el("div", { style: "color:var(--dim);", textContent: "Kept in this browser only. It is sent to the AI you pick, with your question, and to nobody else." }));
    host.append(panel); let sure = 0;
    const layout = () => { panel.style.cssText = panel.hidden ? "display:none;" : "display:flex;flex-direction:column;gap:5px;font-size:11px;border:1px solid var(--line);border-radius:6px;padding:7px;margin-bottom:5px;"; button.setAttribute("aria-expanded", String(!panel.hidden)); };
    const voices = () => { const all = win.speechSynthesis && win.speechSynthesis.getVoices ? win.speechSynthesis.getVoices() : []; voice.replaceChildren(new win.Option("this computer's own choice", ""), ...all.map((v) => new win.Option(`${v.name} (${v.lang})`, v.voiceURI))); voice.value = mind.now.voice.uri; if (voice.selectedIndex < 0) voice.value = ""; };
    function show() {
        const m = mind.now; for (const [e, v] of [[name, m.name], [about, m.about], [you, m.you], [pitch, m.voice.pitch]]) if (doc.activeElement !== e) e.value = v;
        keep.checked = m.keep; list.replaceChildren(...m.facts.map((f) => { const x = small("\u2715"); x.title = "Forget this"; x.setAttribute("aria-label", "Forget: " + f); x.onclick = () => { mind.drop(f); show(); }; return el("div", { style: "display:flex;gap:6px;align-items:center;" }, x, f); }));
        said.textContent = !m.keep ? "Nothing new is remembered, and what was is not used." : (m.facts.length ? "" : "It knows nothing about you yet. ") + (m.lines.length ? `It has your last ${m.lines.length} exchange${m.lines.length === 1 ? "" : "s"}.` : "You have not talked yet.");
        forget.textContent = sure ? "Really forget?" : "Forget me";
    }
    name.onchange = () => mind.set({ name: name.value }); about.onchange = () => mind.set({ about: about.value }); you.onchange = () => mind.set({ you: you.value }); keep.onchange = () => { mind.set({ keep: keep.checked }); show(); };
    voice.onchange = pitch.onchange = () => mind.set({ voice: { ...mind.now.voice, uri: voice.value, pitch: +pitch.value } });
    hearIt.onclick = () => { const u = new win.SpeechSynthesisUtterance(`Hello${mind.now.you ? ", " + mind.now.you : ""}. I am ${mind.now.name || "SweK"}.`); wearVoice(u, mind.now, win); win.speechSynthesis.cancel(); win.speechSynthesis.speak(u); };
    forget.onclick = () => { if (!sure) { sure = setTimeout(() => { sure = 0; show(); }, 4000); return show(); } clearTimeout(sure); sure = 0; onForget(); show(); };
    button.onclick = () => { panel.hidden = !panel.hidden; layout(); if (!panel.hidden) { mind.reload(); voices(); show(); } };
    if (win.speechSynthesis && win.speechSynthesis.addEventListener) win.speechSynthesis.addEventListener("voiceschanged", () => { if (!panel.hidden) voices(); });
    win.addEventListener("storage", () => { mind.reload(); if (!panel.hidden) show(); }); layout();
    return { show, panel };
}
/** Gives an utterance the avatar's own voice. */
export function wearVoice(u, m, win = window) {
    u.pitch = m.voice.pitch; u.rate = m.voice.rate; if (!m.voice.uri) return u;
    const v = win.speechSynthesis.getVoices().find((x) => x.voiceURI === m.voice.uri); if (v) { u.voice = v; u.lang = v.lang; } return u;
}
