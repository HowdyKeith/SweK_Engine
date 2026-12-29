// WebGLEngine/ui/flyCupGuests.mjs -- 2026-12-28 -- FRIENDS IN THE FLIES' CUP: they cheer for a fly, or enter one with habits they have set, and see the table in their own town. Keith: "Do all six" (5: friends in the cup).
//
// What goes over the direct link between the two pages (ui/screenLink.mjs), beside a friend's hands on the second fly (ui/flyQuakeHands.mjs):
//   from a friend   "cheer:2" (for the third of the four, "cheer:-1" for none), "enter:{...}" a name and five habits, "out"
//   to a friend     {"cup":{...}} what is played, the table, how many cheer for whom, and what they themselves have done: when something has changed
// WHOEVER SHOWS THE CUP DECIDES: a fly is taken only while the box for it is ticked, and habits are held to what habits may be, with the same price for all (ui/flyBreed.mjs: who shoots sooner aims worse). A fly comes in with the next cup, in the place of one of the
// four; never more than SEATS of them. Its name is a friend's own word on your screen, so it is short, and letters and figures only. Cheering changes nothing in the game. Without a direct link a friend sees the picture, with the table in it, and no more.
//   createGuests({ tell, nameOf, clock })   at the page that shows; toldCup(text)   at the friend's; createCupBox(...)   what both see in the panel
// The first two are pure. Gate: tools/ship/flyCupGuests-selfcheck.mjs.
"use strict";
import { GENES, habitsOf, temperOf } from "./flyBreed.mjs"; import { FOUR } from "./flyCup.mjs";
export const SEATS = 3, LONGEST = 400, EVERY = 400;   // letters in what a friend may say; ms between two things told to one friend
export const plainName = (v) => String(typeof v === "string" ? v : "").normalize("NFC").replace(/[^\p{L}\p{N} ]/gu, "").replace(/ +/g, " ").trim().slice(0, 14).trim();
/** What a friend says, or null: { cheer }, { enter: { name, habits } } or { out }. */
export function heard(d) {
    if (typeof d !== "string" || d.length > LONGEST) return null; const c = /^cheer:(-1|[0-3])$/.exec(d); if (c) return { cheer: +c[1] }; if (d === "out") return { out: true }; if (!d.startsWith("enter:")) return null;
    try { const o = JSON.parse(d.slice(6)); return o && typeof o === "object" && !Array.isArray(o) && plainName(o.name) ? { enter: { name: plainName(o.name), habits: habitsOf(o) } } : null; } catch (e) { return null; }
}
/** you: whoever shows the cup is number 0 and is asked nothing. */
export function createGuests({ tell = () => {}, clock = () => performance.now(), onChange = () => {} } = {}) {
    let open = false, cup = null, playing = new Map(); const here = new Set(), cheers = new Map(), waiting = new Map(), told = new Map(), at = new Map();
    /** No two flies of one name on one table. */
    const alone = (name, taken) => { let t = name; for (let k = 2; taken.has(t.toLowerCase()); k++) t = `${name.slice(0, 11)} ${k}`; taken.add(t.toLowerCase()); return t; };
    const G = {
        get open() { return open; }, /** Whether friends may enter a fly. */ allow(on) { open = !!on; if (!open) for (const n of [...waiting.keys()]) if (n) waiting.delete(n); G.say(true); onChange(); },
        /** The cup that is played, or null. */ set cup(c) { cup = c; }, get waiting() { return waiting.size; }, get names() { return [...waiting.values()].map((e) => e.name); },
        come(n) { here.add(n); told.delete(n); G.say(); }, go(n) { here.delete(n); cheers.delete(n); waiting.delete(n); told.delete(n); at.delete(n); onChange(); },
        /** True when it was for the cup. */
        hear(n, d) {
            const h = heard(d); if (!h || !cup) return !!h; if ("cheer" in h) { if (h.cheer < 0) cheers.delete(n); else cheers.set(n, cup.flies[h.cheer].name); }
            else if (h.out) waiting.delete(n); else if ((open || n === 0) && (waiting.has(n) || playing.has(n) || new Set([...waiting.keys(), ...playing.keys()]).size < SEATS)) waiting.set(n, h.enter); G.say(true); onChange(); return true;
        },
        /** The four of the next cup: whoever is waiting, or played in the last and has not gone, and the house's own flies in the other places, the last of them first to stand back. */
        four() { const next = new Map(); for (const [n, e] of playing) if ((n === 0 || here.has(n)) && !out.has(n)) next.set(n, e); for (const [n, e] of waiting) next.set(n, e); out.clear(); waiting.clear(); playing = new Map([...next].slice(0, SEATS)); const taken = new Set(), own = FOUR.slice(0, 4 - playing.size); for (const f of own) taken.add(f.name.toLowerCase()); return [...own, ...[...playing.values()].map((e) => temperOf({ ...e.habits, name: alone(e.name, taken) }))]; },
        /** How many cheer for each of the four. */ cheers: () => (cup ? cup.flies.map((f) => [...cheers.values()].filter((x) => x === f.name).length) : [0, 0, 0, 0]),
        /** What somebody is told. */
        state(n) { if (!cup) return null; const count = G.cheers(), flies = cup.flies.map((f) => f.name); return { cup: { says: cup.says(), then: cup.then(), flies, cheers: count, table: cup.table().map((r) => [r.i, r.won, r.drawn, r.lost, r.shot, r.hit, r.points]), won: cup.champion, open: open || n === 0, you: { cheer: flies.indexOf(cheers.get(n)), waits: waiting.has(n) ? waiting.get(n).name : "", plays: playing.has(n) && !out.has(n) } } }; },
        /** To each of them, if there is news, and not too often. */
        say(now = false) { for (const n of here) { const t = clock(); if (!now && t - (at.get(n) ?? -1e9) < EVERY) continue; const s = JSON.stringify(G.state(n)); if (s === "null" || s === told.get(n)) continue; told.set(n, s); at.set(n, t); tell(n, s); } },
        end() { cup = null; here.clear(); cheers.clear(); waiting.clear(); playing.clear(); out.clear(); told.clear(); },
    }, out = new Set(), hear = G.hear; G.hear = (n, d) => { if (d === "out" && playing.has(n)) out.add(n); else if (typeof d === "string" && d.startsWith("enter:")) out.delete(n); return hear(n, d); }; return G;
}
const word = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f<>]/g, "").slice(0, n) : ""), whole = (v, lo, hi) => (Number.isInteger(v) ? Math.max(lo, Math.min(hi, v)) : lo);
/** What the page that shows says of its cup, or null: held to what can be so, for it comes from somebody else's page. */
export function toldCup(d) {
    if (typeof d !== "string" || d.length > 3000 || !d.startsWith('{"cup"')) return null; let c = null; try { c = JSON.parse(d).cup; } catch (e) { return null; } if (!c || typeof c !== "object" || !Array.isArray(c.flies) || c.flies.length !== 4 || !Array.isArray(c.table) || c.table.length !== 4 || !c.table.every(Array.isArray)) return null; const you = c.you && typeof c.you === "object" ? c.you : {};
    return { says: word(c.says, 120), then: word(c.then, 120), flies: c.flies.map((f) => word(f, 20) || "Fly"), cheers: [0, 1, 2, 3].map((i) => whole(Array.isArray(c.cheers) ? c.cheers[i] : 0, 0, 99)), table: c.table.map((r) => [whole(r[0], 0, 3), ...[1, 2, 3, 4, 5, 6].map((k) => whole(r[k], -99, 99))]), won: whole(c.won, -1, 3), open: c.open === true, you: { cheer: whole(you.cheer, -1, 3), waits: word(you.waits, 14), plays: you.plays === true } };
}
export const ASKS = Object.freeze([["hunts", "Goes after the other", "never", "always"], ["haste", "Shoots", "slowly, and hits", "fast, and misses"], ["hold", "Each burst", "short", "long"], ["wings", "Flies", "never", "most of the time"], ["shy", "Runs away", "never", "at the first scratch"]]);
/** What is in the panel, at both pages: who plays, the table, whom to cheer for, and a fly of one's own. send(text). kept: the browser's storage. */
export function createCupBox({ send, kept = null, back = () => {}, doc = document }) {
    const el = (tag, more = {}, ...kids) => { const { on, ...rest } = more, e = Object.assign(doc.createElement(tag), rest); for (const [k, f] of Object.entries(on || {})) e.addEventListener(k, f); e.append(...kids); return e; }, KEPT = "swek.fly.mine", get = (k) => { try { return JSON.parse(kept.getItem(k)); } catch (e) { return null; } };
    const was = get(KEPT) || {}, name = el("input", { type: "text", maxLength: 14, value: plainName(was.name), placeholder: "Its name", ariaLabel: "The name of your fly" }), H = habitsOf({ hunts: 0.7, haste: 0.4, hold: 1, wings: 0.2, shy: 20, ...was }), slides = ASKS.map(([k, t, lo, hi]) => { const [a, b] = GENES[k], i = el("input", { type: "range", min: a, max: b, step: (b - a) / 100, value: H[k] }); i.style.cssText = "width:100%;min-width:0"; i.setAttribute("aria-label", `${t}: from ${lo} to ${hi}`); const l = el("label", {}, Object.assign(el("span", { textContent: t }), { style: "grid-column:1/-1" }), el("small", { textContent: lo }), i, Object.assign(el("small", { textContent: hi }), { style: "text-align:right" })); l.style.cssText = "display:grid;grid-template-columns:5.6em 1fr 5.6em;gap:0 .5em;align-items:center"; return [k, i, l]; });
    const mine = () => ({ name: plainName(name.value), ...Object.fromEntries(slides.map(([k, i]) => [k, +i.value])) }), said = el("p", { className: "note" }), table = el("table"), who = el("div", { className: "row" }), cheer = el("p", { className: "note", textContent: "Cheer for:" }), note = el("p", { className: "note" }); said.setAttribute("role", "status"); note.setAttribute("role", "status"); who.setAttribute("role", "group"); who.setAttribute("aria-label", "Cheer for");
    const enter = el("button", { type: "button", textContent: "Enter it", on: { click: () => { const m = mine(); if (!m.name) { note.textContent = "It needs a name first, of letters or figures."; name.focus(); return; } try { kept && kept.setItem(KEPT, JSON.stringify(m)); } catch (e) {} send("enter:" + JSON.stringify(m)); back(); } } }), leave = el("button", { type: "button", textContent: "Take it out", on: { click: () => { send("out"); back(); } } });
    const best = el("button", { type: "button", textContent: "Take the best I have bred", on: { click: () => { const l = get("swek.fly.line"), f = l && Array.isArray(l.flies) && l.flies[0]; if (!f) { note.textContent = "None has been bred here yet: press \u201cFlies that get better\u201d on your own big screen first."; return; } const h = habitsOf(f); for (const [k, i] of slides) i.value = h[k]; name.value = plainName(f.name); back(); } } }), own = el("details", {}, el("summary", { textContent: "A fly of your own" }), name, ...slides.map((s) => s[2]), el("div", { className: "row" }, enter, leave, best), note), root = el("div", { hidden: true }, said, table, cheer, who, own); let drawn = "", buttons = [];
    return { root, /** s: toldCup()'s, or null. */ show(s) {
        root.hidden = !s; const key = JSON.stringify(s); if (!s || key === drawn) return; drawn = key; const yours = s.you.cheer >= 0 && s.you.cheer === s.won; said.textContent = [s.says + ".", yours ? "You cheered for the winner." : "", s.then].filter(Boolean).join(" ").replace(/([.!])\.$/, "$1");
        const cell = (tag, t) => el(tag, { textContent: t }); table.replaceChildren(el("tr", {}, ...["", "won", "drawn", "lost", "shots", "points"].map((t) => cell("th", t))), ...s.table.map((r) => el("tr", {}, cell("th", s.flies[r[0]] + (s.cheers[r[0]] ? ` \u2665${s.cheers[r[0]]}` : "")), cell("td", r[1]), cell("td", r[2]), cell("td", r[3]), cell("td", `${r[4]}:${r[5]}`), cell("td", r[6])))); table.style.cssText = "width:100%;font-size:.85em;border-collapse:collapse;text-align:center";
        if (buttons.length !== 4) { buttons = [0, 1, 2, 3].map((i) => el("button", { type: "button", on: { click: () => { send(`cheer:${buttons[i].getAttribute("aria-pressed") === "true" ? -1 : i}`); back(); } } })); who.replaceChildren(...buttons); } buttons.forEach((b, i) => { if (b.textContent !== s.flies[i]) b.textContent = s.flies[i]; b.setAttribute("aria-pressed", String(s.you.cheer === i)); });
        own.hidden = !(s.open || s.you.plays || s.you.waits); enter.textContent = s.you.plays || s.you.waits ? "Enter it as it is now" : "Enter it"; leave.hidden = !(s.you.plays || s.you.waits); note.textContent = s.you.waits ? `${s.you.waits} comes in with the next cup.` : s.you.plays ? "Your fly is playing." : "It comes in with the next cup, in the place of one of the four.";
    } };
}
