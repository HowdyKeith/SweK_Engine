// WebGLEngine/ui/townMinds.mjs -- 2026-12-30 -- WHAT ADA AND BO REMEMBER OF YOU BETWEEN VISITS TO AVATAR TOWN. Each has a memory of their own: what you told Bo, Ada does not know.
//
// It is ui/avatarMind.mjs's memory twice more, under a key each, with its limits and its rule that what is remembered is data and no order. Your name and the choice "Remember me between visits" are
// the ones of the avatar in the SweK chat, so there is one switch for all three; and "Forget me" there empties these two as well. It stays in this browser. A question to Ada carries what Ada
// remembers, so that reaches the AI you picked and nobody else. With the switch off they know what was said since the page opened and no more.
// Gate: tools/ship/townAsk-selfcheck.mjs.
"use strict";
import { createMind, systemOf, TOWN_KEYS } from "./avatarMind.mjs";

const SHORT = 8;   // how many exchanges a question carries
export function createTownMinds({ store = null, mind, names }) {
    const own = names.map((_, i) => createMind({ store: store && { getItem: () => store.getItem(TOWN_KEYS[i]), setItem: (k, v) => store.setItem(TOWN_KEYS[i], v) } })), here = names.map(() => []), of = (who) => ({ ...own[who].reload(), keep: mind.reload().keep, you: mind.now.you, name: "", about: "" });
    return {
        names, of,
        /** Has this one met you before, on an earlier visit? */
        knows: (who) => { const m = of(who); return m.keep && (m.lines.length > 0 || m.facts.length > 0); }, you: () => { const m = mind.reload(); return m.keep ? m.you : ""; },
        lines: (who) => { const m = of(who); return (m.keep ? m.lines : here[who]).slice(-SHORT); },
        system: (who) => systemOf(of(who)),
        said(who, you, ai, facts = []) { here[who].push({ you, ai }); if (!mind.reload().keep) return []; own[who].reload(); own[who].said(you, ai); return own[who].learn(facts || []); },
        drop: (who, fact) => own[who].drop(fact), keep: (on) => mind.set({ keep: !!on }),
        forget(who) { here[who].length = 0; own[who].forget(); },
    };
}

/** The small panel under what you say: what this one remembers, a cross at each, and a button that forgets. */
export function mountTownMinds({ host, minds, doc = document }) {
    const el = (tag, more = {}, ...kids) => { const e = Object.assign(doc.createElement(tag), more); e.append(...kids); return e; }, title = el("summary"), list = el("div"), told = el("p", { className: "note" }), keep = el("input", { type: "checkbox" }), forget = el("button", { type: "button" }), all = el("details", {}, title, list, told, el("label", {}, keep, " Remember me between visits"), forget); let who = 0, sure = 0; told.setAttribute("role", "status"); host.replaceChildren(all);
    function show(n = who) {
        if (n !== who) { clearTimeout(sure); sure = 0; } who = n; const m = minds.of(who), name = minds.names[who]; title.textContent = `What ${name} remembers`; keep.checked = m.keep; forget.textContent = sure ? "Really forget?" : `Forget me, ${name}`; forget.hidden = !m.facts.length && !m.lines.length;
        list.replaceChildren(...m.facts.map((f) => { const x = el("button", { type: "button", textContent: "\u2715", title: "Forget this" }); x.setAttribute("aria-label", "Forget: " + f); x.onclick = () => { minds.drop(who, f); show(); }; return el("div", { className: "fact" }, el("span", { textContent: f }), x); }));
        told.textContent = !m.keep ? "Nothing new is remembered, and what was is not used." : (m.facts.length ? "" : "Nothing about you yet. ") + (m.lines.length ? `The last ${m.lines.length === 1 ? "thing" : m.lines.length + " things"} you two said ${m.lines.length === 1 ? "is" : "are"} kept in this browser, and go${m.lines.length === 1 ? "es" : ""} to the AI you pick here with each question.` : "");
    }
    keep.onchange = () => { minds.keep(keep.checked); show(); }; forget.onclick = () => { if (!sure) { sure = setTimeout(() => { sure = 0; show(); }, 4000); return show(); } clearTimeout(sure); sure = 0; minds.forget(who); show(); };
    show(0); return { show, close: () => { all.open = false; } };
}
