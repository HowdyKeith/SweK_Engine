// ui/dockNotify.js -- UNNUMBERED (the version is chosen at ship time)
//
// THE DOCK'S NOTIFICATION CARDS (Keith, 2026-12-08: "In SweK Engine with the main render window, we could have a popup window notification that there was a request waiting for approval. that and any
// other notification window we want to pop up, we could send through the gauge/avatar mini dock that is on most pages, and is mostly expected to be on final pages ultimately.")
//
// One stack of cards hung just under whichever dock the page has -- #swekDockedGauges (the render view, ui/dockedGauges.js) or #swekPageGauges (every other page, ui/pageGauges.js); top-centre of the
// window when the page has neither or the dock is hidden -- and the dock's robot waves when a new card arrives. A card is a title, a few lines and its buttons. A button runs its action once (every
// button of the card waits while it runs) and the card shows what came back: it closes DONE_CLOSE_MS after an action that went through, and stays, with the words and its buttons, after one that did
// not. The x closes a card unanswered, and that key is not shown again on this page. A card is named by its key: show() with a key that is already up updates it in place (never while an action runs).
//
//   import { dockNotify } from "/ui/dockNotify.js";
//   dockNotify.show({ key, title, lines: ["..."], actions: [{ label, kind: "go" | "stop" | "plain", run: async () => ({ ok, text }) }] })
//   2026-12-11: and ticks: [{ id, label, checked, locked, title }] -- checkboxes above the buttons; each action's run() is handed { [id]: checked } (a tick the person changed keeps their choice
//   when the card is updated in place; a locked tick is shown checked as given and cannot be changed). The peer request card's RUN NOW is the first.
//   dockNotify.withdraw(key)   the source no longer has it: gone, and shown again if it comes back (a card mid-action or showing its answer stays)
//   dockNotify.dismiss(key)    gone, and not shown again on this page          dockNotify.keys()   the keys that are up
//
// The first source is ui/peerRequestNotify.js (a peer job request waiting for approval, with Approve and Reject).
"use strict";

export const STACK_ID = "swekDockNotify";
export const DONE_CLOSE_MS = 4000;
const GAP = 8;
const KIND = { go: "rgba(110,230,150,0.75)", stop: "rgba(255,120,120,0.75)", plain: "rgba(90,200,255,0.45)" };

const cards = new Map();   // key -> { key, el, titleEl, linesEl, ticksEl, actsEl, statusEl, buttons, ticks, busy, done }
const closed = new Set();  // keys closed on this page: never shown again here

const hasDom = () => typeof document !== "undefined" && !!document.body;
function dockEl() { return document.getElementById("swekDockedGauges") || document.getElementById("swekPageGauges"); }
function dockRobot() {
    try {
        if (document.getElementById("swekDockedGauges") && window.dockedGauges && window.dockedGauges.robot) return window.dockedGauges.robot();
        if (document.getElementById("swekPageGauges") && window.swekPageGauges && window.swekPageGauges.robot) return window.swekPageGauges.robot();
    } catch (e) {}
    return null;
}
/** Where the stack's top goes: GAP below the dock while it is shown, else 12 px from the top of the window. */
export function stackTop(dockRect) { return dockRect && dockRect.height > 0 ? Math.round(dockRect.bottom + GAP) : 12; }
function place() {
    const s = document.getElementById(STACK_ID); if (!s) return;
    const d = dockEl(), shown = d && d.style.display !== "none" && d.getClientRects().length > 0;
    s.style.top = stackTop(shown ? d.getBoundingClientRect() : null) + "px";
}
function stack() {
    let s = document.getElementById(STACK_ID);
    if (!s) {
        s = document.createElement("div"); s.id = STACK_ID; s.setAttribute("role", "region"); s.setAttribute("aria-label", "Notifications");
        Object.assign(s.style, { position: "fixed", left: "50%", transform: "translateX(-50%)", top: "12px", zIndex: "2147483000", display: "flex", flexDirection: "column", gap: GAP + "px",
            width: "min(440px, calc(100vw - 32px))", pointerEvents: "none" });
        document.body.appendChild(s);
        try { window.addEventListener("resize", place); } catch (e) {}
    }
    place();
    return s;
}
function button(label, kind) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = label;
    Object.assign(b.style, { cursor: "pointer", background: "rgba(20,40,58,0.95)", color: "#dff3ff", border: "1px solid " + (KIND[kind] || KIND.plain), borderRadius: "7px",
        padding: "5px 14px", font: "600 13px system-ui, sans-serif" });
    return b;
}
function build(key) {
    const el = document.createElement("div"); el.className = "swekDockCard"; el.dataset.key = key; el.setAttribute("role", "alertdialog");
    Object.assign(el.style, { pointerEvents: "auto", position: "relative", background: "rgba(12,26,38,0.97)", color: "#d8efff", border: "1px solid rgba(90,200,255,0.5)", borderRadius: "10px",
        padding: "10px 12px 10px", boxShadow: "0 6px 24px rgba(0,0,0,0.45)", font: "13px system-ui, sans-serif" });
    const x = document.createElement("button"); x.type = "button"; x.className = "swekDockCardClose"; x.textContent = "×"; x.title = "Close (not shown again on this page)"; x.setAttribute("aria-label", "Close");
    Object.assign(x.style, { position: "absolute", top: "4px", right: "6px", background: "none", border: "none", color: "#9cc8e6", font: "18px system-ui, sans-serif", cursor: "pointer", lineHeight: "1" });
    const titleEl = document.createElement("div"); titleEl.className = "swekDockCardTitle"; Object.assign(titleEl.style, { fontWeight: "700", margin: "0 22px 6px 0" });
    const linesEl = document.createElement("pre"); linesEl.className = "swekDockCardLines";
    Object.assign(linesEl.style, { margin: "0 0 8px", whiteSpace: "pre-wrap", wordBreak: "break-word", font: "12px ui-monospace, monospace", color: "#bfe6ff", maxHeight: "40vh", overflow: "auto" });
    const ticksEl = document.createElement("div"); ticksEl.className = "swekDockCardTicks"; Object.assign(ticksEl.style, { display: "flex", gap: "12px", flexWrap: "wrap", margin: "0 0 8px" });
    const actsEl = document.createElement("div"); actsEl.className = "swekDockCardActions"; Object.assign(actsEl.style, { display: "flex", gap: "8px", justifyContent: "flex-end" });
    const statusEl = document.createElement("div"); statusEl.className = "swekDockCardStatus"; Object.assign(statusEl.style, { marginTop: "6px", font: "12px ui-monospace, monospace", whiteSpace: "pre-wrap" });
    el.append(x, titleEl, linesEl, ticksEl, actsEl, statusEl);
    const c = { key, el, titleEl, linesEl, ticksEl, actsEl, statusEl, buttons: [], ticks: new Map(), busy: false, done: false };
    x.addEventListener("click", () => dismiss(key));
    return c;
}
async function runAction(c, a) {
    if (c.busy || c.done) return;
    c.busy = true; for (const b of c.buttons) b.disabled = true; for (const t of c.ticks.values()) t.input.disabled = true;
    c.statusEl.style.color = "#bfe6ff"; c.statusEl.textContent = a.label + " ...";
    let res = null;
    try { res = await a.run(tickState(c)); } catch (e) { res = { ok: false, text: String((e && e.message) || e) }; }
    if (!res || typeof res !== "object") res = { ok: false, text: "no answer" };
    c.busy = false;
    c.statusEl.style.color = res.ok ? "#8ff0a8" : "#ff9a9a"; c.statusEl.textContent = res.text || (res.ok ? "done" : "it did not go through");
    if (res.ok) { c.done = true; setTimeout(() => dismiss(c.key), DONE_CLOSE_MS); }
    else { for (const b of c.buttons) b.disabled = false; for (const t of c.ticks.values()) t.input.disabled = t.locked; }
}
/** What the card's ticks say now: { [id]: checked }. */
function tickState(c) { const o = {}; for (const [id, t] of c.ticks) o[id] = !!t.input.checked; return o; }
/** Draws the ticks; one the person already changed keeps their choice, a locked one is checked as given and disabled. */
function setTicks(c, ticks) {
    const before = c.ticks; c.ticksEl.textContent = ""; c.ticks = new Map();
    for (const t of ticks || []) {
        if (!t || typeof t.id !== "string" || !t.id) continue;
        const lab = document.createElement("label"); lab.className = "swekDockCardTick"; Object.assign(lab.style, { display: "inline-flex", alignItems: "center", gap: "5px", cursor: "pointer", font: "600 12px system-ui, sans-serif", color: "#ffd27a" });
        if (t.title) lab.title = String(t.title);
        const input = document.createElement("input"); input.type = "checkbox"; input.dataset.tick = t.id;
        const prev = before.get(t.id), locked = t.locked === true;
        input.checked = locked ? true : prev && prev.touched ? prev.input.checked : t.checked === true; input.disabled = locked;
        const rec = { input, locked, touched: !!(prev && prev.touched && !locked) };
        input.addEventListener("change", () => { rec.touched = true; });
        lab.append(input, document.createTextNode(String(t.label || t.id))); c.ticksEl.appendChild(lab); c.ticks.set(t.id, rec);
    }
    c.ticksEl.style.display = c.ticks.size ? "flex" : "none";
}
function setActions(c, actions) {
    c.actsEl.textContent = ""; c.buttons = [];
    for (const a of actions || []) { const b = button(a.label, a.kind); b.addEventListener("click", () => runAction(c, a)); c.actsEl.appendChild(b); c.buttons.push(b); }
}
/** Shows (or updates in place) the card named `key`; null when there is no page, no key, or the key was closed on this page. A NEW card makes the dock's robot wave. */
export function show({ key, title = "", lines = [], actions = [], ticks = [] } = {}) {
    if (!hasDom() || typeof key !== "string" || !key || closed.has(key)) return null;
    let c = cards.get(key);
    const fresh = !c;
    if (fresh) { c = build(key); cards.set(key, c); stack().appendChild(c.el); }
    if (!c.busy && !c.done) { c.titleEl.textContent = String(title); c.linesEl.textContent = (lines || []).map(String).join("\n"); setTicks(c, ticks); setActions(c, actions); }
    place();
    if (fresh) { try { const r = dockRobot(); if (r && r.play) r.play("wave"); } catch (e) {} }
    return c.el;
}
function remove(key) { const c = cards.get(key); if (!c) return; cards.delete(key); try { c.el.remove(); } catch (e) {} }
/** Closes the card and remembers it: that key is not shown again on this page. */
export function dismiss(key) { closed.add(key); remove(key); }
/** The source no longer has it: the card goes (unless an action is running or its answer is showing), and may be shown again later. */
export function withdraw(key) { const c = cards.get(key); if (!c || c.busy || c.done) return; remove(key); }
export function keys() { return [...cards.keys()]; }
export const dockNotify = { show, dismiss, withdraw, keys, place: () => { if (hasDom()) place(); } };
try { if (typeof window !== "undefined") window.swekDockNotify = dockNotify; } catch (e) {}
