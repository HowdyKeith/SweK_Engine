// WebGLEngine/ui/townAir.mjs -- 2026-12-25 -- AVATAR TOWN, LIVE FOR EVERYBODY: the small form that asks where to, with which key, and what may be on it.
//
// Keith took up my "With your account, it could go to YouTube or Twitch too" ("And item 4"). It lies in the camera's panel (ui/townFilm.mjs) and is fetched when somebody presses "Show it to everybody".
// Who may use it, where the key is kept and how the picture gets there: ai-bridge/webLive.js. THE KEY goes from here to the engine's own computer once and never comes back: this page is told only that
// there is one. NOTHING GOES OUT BEFORE THE SECOND PRESS, on "Go live". What is left out of a picture for everybody is said in the form, and kept by ui/townFilm.mjs and avatar-town.html.
// Gate: tools/ship/webLive-selfcheck.mjs.
"use strict";

/** Where it can go. site, open: the place's own page, and the words for it; key: where one finds the key there; trial: where a test that nobody sees can be looked at. */
export const PLACES = Object.freeze({
    youtube: Object.freeze({ name: "YouTube", site: "https://studio.youtube.com/", open: "Open YouTube Studio", key: "In YouTube Studio: Create, then Go live, then Stream. Your key is there, and there you choose who can see it. The first time, YouTube can take a day to switch streaming on." }),
    twitch: Object.freeze({ name: "Twitch", site: "https://dashboard.twitch.tv/", open: "Open your Twitch dashboard", key: "On your Twitch dashboard it is under Settings, then Stream.", trial: "https://inspector.twitch.tv/" }),
    other: Object.freeze({ name: "your other service", site: "", open: "", key: "Any service that takes a picture by RTMP or RTMPS. It gives you an address and a key." }),
});
/** The words before the press: who sees what. mic: whether your microphone is on it. */
export const FACTS = (mic) => "Everybody who watches sees and hears the town: you and what you write, Ada and Bo, and friends who are here. Your friends are told. Kept off it: what friends write, your lamps at home, and what is on the big screen." + (mic ? " Your microphone is on it, for you ticked that under Sound and size." : "");
/** Bits a second for the picture. Twitch takes six million at the most, and another service may be no different; YouTube takes what a TV gets. */
export const bitsFor = (size, id, own) => (id === "youtube" ? own : Math.min(own, String(size) === "1080" ? 6e6 : 4.5e6));
/** What the bridge calls it (ai-bridge/webLive.js). */
export const targetOf = (id, trial) => "web:" + id + (trial && PLACES[id].trial ? "+test" : "");
export const LAST = "swek.town.air";
const said = (s) => { const t = String(s || "no reason was given").replace(/[.\s]*$/, ""); return t[0].toUpperCase() + t.slice(1) + "."; };

const el = (tag, more = {}, ...kids) => { const { cls, on, ...rest } = more, e = Object.assign(document.createElement(tag), rest); if (cls) e.className = cls; for (const [k, f] of Object.entries(on || {})) e.addEventListener(k, f); e.append(...kids); return e; };
const ask = async (body) => { const r = await fetch("/tv/web", body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : { cache: "no-store" }); return r.json(); };

/**
 * root: the form, for the panel. open() -> what was chosen, { to, id, name, tv, screen, trial, look }, or null when it was put away; shut(): puts it away. mic(): whether your microphone is on. changed(): it has come up, or gone.
 */
export function createAirForm({ mic = () => false, changed = () => {}, store = globalThis.localStorage } = {}) {
    const keep = (v) => { try { return v === undefined ? store.getItem(LAST) : store.setItem(LAST, v); } catch (e) { return null; } };
    let list = [], id = Object.hasOwn(PLACES, keep() || "") ? keep() : "youtube", other = false, busy = false, done = null; const now = () => list.find((s) => s.id === id) || { id, set: false, server: "", test: false };
    // a browser would offer to save what is typed into a password's field as the password of this page: "one-time-code" keeps it from that
    const key = el("input", { type: "password", autocomplete: "one-time-code", spellcheck: false, ariaLabel: "Your stream key", placeholder: "paste it here" }), at = el("input", { type: "text", autocomplete: "off", spellcheck: false, ariaLabel: "The service's address", placeholder: "rtmps://..." }), trial = el("input", { type: "checkbox" }), tv = el("input", { type: "checkbox" }), screen = el("input", { type: "checkbox" });
    const ways = el("div", { cls: "ways", role: "group", ariaLabel: "Where to" }, ...Object.entries(PLACES).map(([k, p]) => el("button", { type: "button", value: k, textContent: k === "other" ? "Another" : p.name, on: { click: (e) => { id = k; other = false; key.value = ""; at.value = ""; place.open = k === "other"; tell(""); paint(); (now().set ? e.target : key).focus(); } } })));
    const how = el("p", { cls: "note" }), site = el("a", { target: "_blank", rel: "noopener" }), asks = el("label", { cls: "wide" }, "Key", key), kept = el("p", { cls: "note", textContent: "Your key is kept on the computer that runs the engine. It is not shown again." }), change = el("button", { type: "button", textContent: "Use another key", on: { click: () => { other = true; paint(); key.focus(); } } }), forget = el("button", { type: "button", textContent: "Forget it", on: { click: () => send({ id, key: "" }) } }), has = el("div", { cls: "row" }, change, forget);
    const place = el("details", {}, el("summary", { textContent: "The address" }), el("label", { cls: "wide" }, at)), test = el("label", {}, trial, el("span", { textContent: "Only try it: nobody sees it, and you can look at it on inspector.twitch.tv" })), also = el("label", {}, tv, el("span", { textContent: "On a TV of mine too" })), shows = el("label", {}, screen, el("span", { textContent: "What I put on the big screen too, but never what a friend shows" }));
    const facts = el("p", { cls: "note" }), bad = el("p", { cls: "note bad", role: "alert" }), go = el("button", { type: "submit", cls: "go" }), no = el("button", { type: "button", textContent: "Not now", on: { click: () => shut() } });
    const root = el("form", { id: "airform", hidden: true, autocomplete: "off", noValidate: true, on: { submit: (e) => { e.preventDefault(); live(); }, keydown: (e) => { if (e.key === "Escape") { e.stopPropagation(); shut(); } } } }, el("b", { textContent: "Show it to everybody" }), ways, kept, has, asks, how, site, place, test, also, shows, facts, bad, el("div", { cls: "row" }, go, no)); root.setAttribute("aria-label", "Show it to everybody"); ways.setAttribute("aria-label", "Where to"); ways.setAttribute("role", "group"); trial.addEventListener("change", () => paint());
    const tell = (t) => { bad.textContent = t; };
    function paint() {
        const s = now(), p = PLACES[id], typing = !s.set || other; for (const b of ways.children) b.setAttribute("aria-pressed", String(b.value === id)); asks.hidden = !typing; kept.hidden = has.hidden = typing; how.hidden = !typing; how.textContent = p.key; site.hidden = !p.site; site.href = p.site || "#"; site.textContent = p.open; test.hidden = !p.trial; if (!p.trial) trial.checked = false;
        if (document.activeElement !== at) at.value = at.value || s.server; facts.textContent = trial.checked ? "Nobody sees this but you. It shows whether your key and your line are good." : FACTS(mic()); go.textContent = trial.checked ? "Try it" : "Go live"; for (const b of [go, change, forget]) b.disabled = busy;
    }
    /** Tells the engine's computer something about a key. Gives whether it took it. */
    async function send(body) {
        if (busy) return false; busy = true; tell(""); paint(); let r; try { r = await ask(body); } catch (e) { r = { ok: false, error: "the engine cannot be reached" }; } busy = false; if (r.ok) { list = r.services || list; key.value = ""; at.value = ""; other = false; } else tell(said(r.error)); paint(); return !!r.ok;
    }
    async function live() {
        if (busy) return; const s = now(), k = key.value.trim(), a = at.value.trim(); if (!s.set && !k) { tell("It needs your key first."); return key.focus(); }
        if ((k || a !== s.server) && !(await send({ id, ...(k ? { key: k } : {}), ...(a !== s.server ? { server: a } : {}) }))) return; keep(id); const p = PLACES[id]; shut({ id, to: targetOf(id, trial.checked), name: p.name, tv: tv.checked, screen: screen.checked, trial: trial.checked, look: trial.checked ? p.trial : p.site, open: trial.checked ? "Open Twitch's inspector" : p.open });
    }
    function shut(what = null) { if (root.hidden) return; root.hidden = true; key.value = ""; other = false; tell(""); const d = done; done = null; changed(); if (d) d(what); }
    return { root, shut, get asking() { return !root.hidden; }, async open() {
        shut(); const r = await ask(); if (!r.ok) throw new Error(said(r.error)); list = r.services; at.value = ""; place.open = id === "other"; root.hidden = false; paint(); changed(); /* never on "Go live" itself: a key held a moment too long would press it */ (now().set ? ways.querySelector("[aria-pressed=true]") : key).focus(); return new Promise((ok) => { done = ok; });
    } };
}
