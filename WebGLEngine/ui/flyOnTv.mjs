// WebGLEngine/ui/flyOnTv.mjs -- 2026-12-28 -- WHAT THE FLY SEES, ON A TV IN YOUR HOUSE: a Roku, a Chromecast, an Apple TV. Keith: "could the fly in game transmit what it is seeing to a roku tv? if so, are we able to know when there
// are roku/tv spectators? can we only have one roku watching? same question for chromecast spectators." and to a button for it, a list of who watches and "only one": "Yes."
//
// The sending itself is ui/tvOut.js and ai-bridge/tvs.js, as for the town's camera. New here are three things:
//   THE PICTURE is a board of our own, W by H, and the big screen's picture is laid on it as long as a fly sees what is there. So a TV keeps its picture while you go from Quake to Doom; between them, or when you show your webcam or a
//   film, it has a card with words on it, and never what is no fly's.
//   WHO IS WATCHING: the TVs that were given the picture, by what the bridge hears of each (/tv/status). A TV, not a person: nobody can tell from here who sits before it, or whether anybody does.
//   ONLY ONE: with the tick on, the TV that is chosen last takes the picture over from the one before.
// A TV more or less begins the picture anew for all of them, a matter of seconds; one Roku less does not. No sound goes with it. There is one live picture a page, so the camera's and this one take turns, and that is said.
//   place(sw, sh)            where a picture of that size lies on the board. Pure.
//   rowsOf(status, ids, name) one row for each TV: { id, to, name, state, words, on }. Pure.
//   chosen(had, add, one)    whom to send to when these are picked besides. Pure.
// views: the button of ui/flyViews.mjs, which goes from the fly's eyes to the normal picture and to a camera on its back; the TVs show what it is on.
//   createFlyTv({ source, views, tv, ask, busy, changed, back }) -> { root, on, count, show(there), send(list), drop(to), stop(), only(yes) }
// NOT KNOWN: a real Roku or Chromecast; none was here. Gate: tools/ship/flyOnTv-selfcheck.mjs.
"use strict";
import { createSteadyClock } from "./steadyClock.mjs";
export const W = 1280, H = 720, MOST = 8, LOOK = 2000;   // the board; as many TVs as the bridge takes at once; how often it is asked who watches, ms
export function place(sw, sh) { if (!(sw > 0 && sh > 0)) return null; const k = Math.min(W / sw, H / sh), w = Math.max(1, Math.round(sw * k)), h = Math.max(1, Math.round(sh * k)); return { x: Math.round((W - w) / 2), y: Math.round((H - h) / 2), w, h }; }
const WORDS = { connected: "watching", reconnected: "watching", connecting: "getting ready", pairing: "asks for its code", lost: "out of reach, trying again", "gave-up": "gone", failed: "could not show it", ended: "stopped at the TV", stopped: "stopped" }, WATCHING = new Set(["connected", "reconnected"]), OVER = new Set(["gave-up", "failed", "ended", "stopped"]);
export function rowsOf(status, ids, name = (t) => t) {
    const out = []; for (const s of (status && status.sessions) || []) if (ids.includes(s.id)) {
        const heard = s.receivers || {}, over = !["starting", "playing"].includes(s.state), names = [...new Set([...(s.to || []).map((t) => name(t)), ...Object.keys(heard)])];
        for (const n of names) { const r = heard[n] || Object.entries(heard).filter(([k]) => name(k) === n).map(([, v]) => v)[0], state = over ? (OVER.has(r && r.state) ? r.state : s.state) : r ? r.state : "connecting"; out.push({ id: s.id, alone: (s.to || []).length === 1, name: n, state, on: !over && WATCHING.has(state), over: over || OVER.has(state), words: (WORDS[state] || (over ? "stopped" : "getting ready")) + (r && r.error && !WATCHING.has(state) ? `: ${r.error}` : "") }); }
    } return out;
}
export function chosen(had, add, one) { const all = [...had.filter((t) => !add.includes(t)), ...add]; return one ? all.slice(-1) : all.slice(0, MOST); }
const el = (tag, more = {}, ...kids) => { const { cls, on, ...rest } = more, e = Object.assign(document.createElement(tag), rest); if (cls) e.className = cls; for (const [k, f] of Object.entries(on || {})) e.addEventListener(k, f); e.append(...kids); return e; };
const status9 = async () => (await fetch("/tv/status", { cache: "no-store" })).json(), stop9 = async (id) => (await fetch("/tv/stop", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) })).json();

/** source(): the picture a fly sees now, or null. busy(): why it cannot be sent now, or "". */
export function createFlyTv({ source, views = null, busy = () => "", tv = () => import("./tvOut.js"), ask = status9, end = stop9, store = null, changed = () => {}, back = () => {} }) {
    const ONE = "swek.fly.tv.one", board = el("canvas", { width: W, height: H }), g = board.getContext("2d"), clock = createSteadyClock();
    let T = null, live = null, to = [], rows = [], said = "", working = false, turn = 0, there = false; const name = (t) => (T ? T.nameOf(t) : String(t));
    const go = el("button", { type: "button", cls: "go", on: { click: () => pick() } }), one = el("input", { type: "checkbox", checked: !store || store.getItem(ONE) !== "no", on: { change: () => { only(one.checked); back(); } } }), oneRow = el("label", {}, one, el("span", { textContent: "Only one TV at a time" })), list = el("ul"), note = el("p", { cls: "note" }), off = el("button", { type: "button", textContent: "Stop it on every TV", on: { click: () => { stop("Nothing is on a TV now."); back(); } } }), root = el("div", { hidden: true }, el("div", { cls: "row" }, go, off), oneRow, note, list); if (views) root.prepend(views.row); note.setAttribute("role", "status"); list.style.cssText = "margin:6px 0;padding:0;list-style:none";
    /** The board as it goes out. */
    function draw() {
        const c = source(), p = c && place(c.videoWidth || c.width, c.videoHeight || c.height); g.fillStyle = "#000"; g.fillRect(0, 0, W, H); if (p) { try { g.drawImage(c, p.x, p.y, p.w, p.h); return true; } catch (e) { /* not ready yet */ } }
        g.fillStyle = "#0d1622"; g.fillRect(0, 0, W, H); g.textAlign = "center"; g.fillStyle = "#fff"; g.font = "600 54px system-ui, sans-serif"; g.fillText("The fly is resting", W / 2, H / 2 - 10); g.fillStyle = "#b5c6dc"; g.font = "30px system-ui, sans-serif"; g.fillText("It is back as soon as it plays.", W / 2, H / 2 + 44); return false;
    }
    /** A line of its own for each TV; one that says the same stays as it is, or a button under a finger would be gone. */
    function paint() {
        root.hidden = !(there || live || working || said); go.textContent = working ? "Reaching the TV\u2026" : live ? (one.checked ? "Another TV instead\u2026" : "Another TV too\u2026") : views && views.plain ? "This view on my TV\u2026" : "The fly's eyes on my TV\u2026"; go.disabled = working || (!live && !there); off.hidden = !live; const n = rows.filter((r) => r.on).length, words = live ? `${n === 0 ? "No TV is watching yet." : n === 1 ? "One TV is watching." : `${n} TVs are watching.`}${said ? " " + said : ""}` : said; if (note.textContent !== words) note.textContent = words; note.hidden = !words;
        const key = JSON.stringify([!!live, rows]); if (list.dataset.key !== key) { list.dataset.key = key; list.replaceChildren(...(live ? rows : []).map((r) => el("li", { cls: "row" }, el("span", { textContent: `${r.on ? "\u25cf" : "\u25cb"} ${r.name}: ${r.words}` }), ...(r.over ? [] : [el("button", { type: "button", textContent: "Stop", ariaLabel: `Stop it on ${r.name}`, on: { click: () => { drop(r.name); back(); } } })])))); } list.hidden = !live || !rows.length; changed();
    }
    const why = (e) => { const t = String((e && e.message) || e).replace(/[.\s]*$/, ""); return t[0].toUpperCase() + t.slice(1) + "."; };
    async function pick() {
        if (working) return; const no = busy(); if (no) { said = no; return paint(); } working = true; said = ""; paint(); let got = null; try { T = T || await tv(); got = await T.pickTv(go, { several: !one.checked, roku: true, others: true }); } catch (e) { said = why(e); } working = false; paint(); if (got) await send(chosen(to, [].concat(got), one.checked)); back();
    }
    /** To these, and to no others. */
    async function send(all) {
        const mine = ++turn; if (live) { const l = live; live = null; l.stop(); } to = all; rows = []; said = ""; if (!all.length) return paint(); working = true; paint(); draw(); let got = null; try { T = T || await tv(); got = await T.startLive(all, { canvas: board, fps: 30, bitrate: 5e6, title: "What the fly sees" }); } catch (e) { if (mine === turn) { said = why(e); to = []; } }
        if (mine !== turn) { if (got) got.stop(); return; } working = false; if (got) { live = got; const no = got.stats().refused.flatMap((r) => [].concat(r.to).map((t) => [t, r.error])); if (no.length) { to = to.filter((t) => !no.some(([x]) => x === t || name(t) === x)); said = no.map(([t, e]) => `${name(t)} did not take it: ${why(e)}`).join(" "); } run(got); look(got); } paint();
    }
    async function run(l) { while (live === l && !l.stats().ended) { draw(); await clock.pause(33); } if (live === l) { const w = l.stats().endedWhy || l.stats().error; stop(w ? `It is over: ${why(w)}` : "It is over: another picture of this page went to a TV."); } }
    async function look(l) { while (live === l) { try { const s = l.stats(), r = rowsOf(await ask(), (s.sessions || []).map((x) => x.id || x), name); if (live !== l) return; rows = r; to = to.filter((t) => !r.some((x) => x.over && x.name === name(t))); paint(); } catch (e) { /* asked again */ } await clock.pause(LOOK); } }
    /** One TV less. A Roku has a line of its own and the others go on; those that share one begin anew. */
    async function drop(n) { const r = rows.find((x) => x.name === n), rest = to.filter((t) => name(t) !== n); if (!rest.length) return stop("Nothing is on a TV now."); if (r && r.alone) { to = rest; try { await end(r.id); r.over = true; r.on = false; r.words = "stopped"; } catch (e) { said = why(e); } return paint(); } return send(rest); }
    function stop(words = "") { turn++; const l = live; live = null; working = false; to = []; rows = []; said = words; if (l) l.stop(); paint(); }
    /** Only one at a time: with several on, the one that was first stays. */
    function only(yes) { one.checked = !!yes; try { if (store) store.setItem(ONE, yes ? "yes" : "no"); } catch (e) { /* not kept */ } if (yes && to.length > 1) return send(to.slice(0, 1)); paint(); }
    paint(); return { root, board, get on() { return !!live; }, get count() { return rows.filter((r) => r.on).length; }, get rows() { return rows; }, get to() { return [...to]; }, /** Whether a fly sees what is on the big screen. */ show(yes) { if (yes !== there) { there = yes; paint(); } }, send, drop, stop, only, pick, paint, leave() { stop(); clock.stop(); root.remove(); } };
}
