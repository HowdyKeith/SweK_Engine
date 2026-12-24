// WebGLEngine/ui/frontDoor.mjs -- 2026-12-24 -- the top of server.html: find a page, go back to one, or look along a shelf. Everything else on that page is one button away.
//
// server.html had 228 buttons and 580 links on one screen. None is gone: "All controls" shows them as they were, and the choice is kept in this browser.
// The pages come from page-index.json, which tools/ship/buildPageIndex.mjs reads out of the pages themselves. Gate: tools/ship/frontDoor-selfcheck.mjs.
"use strict";
export const STAR_KEY = "swek.pages.starred", RECENT_KEY = "swek.pages.recent", ALL_KEY = "swek.front.all", RECENT_MAX = 8;
const plain = (s) => String(s || "").replace(/&[a-z#0-9]+;/gi, " ").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const entity = { mdash: "\u2014", middot: "\u00b7", amp: "&", "#183": "\u00b7" };
export const titleOf = (p) => String(p.t || p.f).replace(/&(#?\w+);/g, (m, e) => entity[e] || m).replace(/^[-\u2014\u00b7\s]+/, "").replace(/^SweK( Engine)?\s*[\u2014\u00b7:-]+\s*/, "").replace(/\s*[\u2014\u00b7-]+\s*SweK( Engine)?$/, "") || p.f;

/** Pages that hold every word asked for, best first: a word in the title beats one in the file's name, which beats one in the description; a whole word beats a piece of one. */
export function search(pages, query, most = 12) {
    const words = plain(query).split(/[^\p{L}\p{N}]+/u).filter(Boolean); if (!words.length) return [];
    const got = []; for (const p of pages) {
        const t = plain(titleOf(p)), f = plain(p.f.replace(/\.html$/, "")), d = plain(p.d); let score = 0;
        for (const w of words) { const at = (s, k) => { const i = s.search(new RegExp("(^|[^\\p{L}\\p{N}])" + w, "u")); return i >= 0 ? k * (new RegExp("(^|[^\\p{L}\\p{N}])" + w + "($|[^\\p{L}\\p{N}])", "u").test(s) ? 2 : 1.4) : s.includes(w) ? k * 0.6 : 0; }, best = Math.max(at(t, 10), at(f, 7), at(d, 4)); if (!best) { score = -1; break; } score += best; }
        if (score > 0) got.push([score + (t.startsWith(words[0]) ? 3 : 0) - t.length / 200, p]);
    } return got.sort((a, b) => b[0] - a[0] || (a[1].f < b[1].f ? -1 : 1)).slice(0, most).map((x) => x[1]);
}
const read = (store, k) => { try { const v = JSON.parse(store.getItem(k)); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; } catch (e) { return []; } }, write = (store, k, v) => { try { store.setItem(k, JSON.stringify(v)); } catch (e) { /* a private window: it lasts for the visit */ } };
export function createShelf(store) {
    return { starred: () => read(store, STAR_KEY), recent: () => read(store, RECENT_KEY), star(f) { const s = read(store, STAR_KEY); write(store, STAR_KEY, s.includes(f) ? s.filter((x) => x !== f) : [...s, f]); }, opened(f) { write(store, RECENT_KEY, [f, ...read(store, RECENT_KEY).filter((x) => x !== f)].slice(0, RECENT_MAX)); } };
}
/** The page a link goes to, or null for one that leaves the engine or goes to no page of it. */
export function pageOf(href, base, known) { try { const u = new URL(href, base); const f = decodeURIComponent(u.pathname.slice(1)); return u.origin === new URL(base).origin && known.has(f) ? f : null; } catch (e) { return null; } }

const CSS = `#pageFinder{padding:4px 2px 12px}#pageFinder .fdTop{display:flex;gap:8px;flex-wrap:wrap}#fdFind{flex:1 1 260px;min-width:0;font:16px system-ui,sans-serif;padding:10px 14px;background:#0c1410;color:var(--ink);border:1px solid #4c8f6a;border-radius:9px}#pageFinder button{font:14px system-ui,sans-serif;padding:8px 13px}#pageFinder button[aria-pressed=true]{background:#1f4a35;color:#fff}
#fdShelves{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0 0}#pageFinder h2{font:600 13px system-ui,sans-serif;color:var(--dim);margin:12px 0 6px}#fdMine:empty,#fdList:empty{display:none}.fdGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(270px,100%),1fr));gap:7px}.fdCard{position:relative;border:1px solid var(--line);border-radius:9px;background:#0d1612}.fdCard a{display:block;padding:8px 38px 9px 12px;color:var(--ink);text-decoration:none;font:14px/1.35 system-ui,sans-serif;height:100%}.fdCard a:hover{background:#14241a}.fdCard b{display:block;color:#9fe6c0;font-weight:600}.fdCard span{color:#9db8a9;font-size:12.5px}#pageFinder .fdCard button{position:absolute;right:3px;top:3px;padding:2px 7px;font-size:16px;background:none;border:0;color:#7d978a}#pageFinder .fdCard button[aria-pressed=true]{color:#ffd479;background:none}#pageFinder :focus-visible{outline:2px solid #ffd479;outline-offset:1px}
#fdMine .fdGrid .fdCard span{display:none}#fdMore{margin-top:8px}body.simple #rightStack,body.simple #gaugeAvatarCol>#swekChat~div,body.simple main>.bar,body.simple #logWrap{display:none!important}`;

export function mountFrontDoor(host, { pages, shelves, store = localStorage, doc = document }) {
    const el = (t, o = {}, ...kids) => { const e = Object.assign(doc.createElement(t), o); e.append(...kids); return e; }, known = new Map(pages.map((p) => [p.f, p])), shelf = createShelf(store);
    doc.head.append(el("style", { textContent: CSS })); let open = "", all = false; const find = el("input", { id: "fdFind", type: "search", placeholder: `Find any of ${pages.length} pages\u2026`, autocomplete: "off" }); find.setAttribute("aria-label", "Find a page");
    const every = el("button", { id: "fdAll", type: "button" }), row = el("div", { id: "fdShelves" }), mine = el("div", { id: "fdMine" }), list = el("div", { id: "fdList" }); list.setAttribute("aria-live", "polite");
    const card = (p) => { const s = el("button", { type: "button", textContent: shelf.starred().includes(p.f) ? "\u2605" : "\u2606" }), on = shelf.starred().includes(p.f); s.setAttribute("aria-pressed", String(on)); s.setAttribute("aria-label", (on ? "Unstar " : "Star ") + titleOf(p)); s.onclick = () => { shelf.star(p.f); draw(); const again = [...host.querySelectorAll(".fdCard button")].find((b) => b.parentNode.dataset.f === p.f); if (again) again.focus(); }; const c = el("div", { className: "fdCard" }, el("a", { href: "/" + p.f, target: "_blank", rel: "noopener" }, el("b", { textContent: titleOf(p) }), el("span", { textContent: p.d })), s); c.dataset.f = p.f; return c; };
    const grid = (name, of) => (of.length ? [el("h2", { textContent: name }), el("div", { className: "fdGrid" }, ...of.map(card))] : []), look = (fs) => fs.map((f) => known.get(f)).filter(Boolean);
    function draw() {
        const q = find.value.trim(), stars = shelf.starred(); mine.replaceChildren(...(q || open ? [] : [...grid("Starred", look(stars)), ...grid("Recent", look(shelf.recent()).filter((p) => !stars.includes(p.f)))]));
        for (const b of row.children) b.setAttribute("aria-pressed", String(!q && b.dataset.s === open));
        if (q) { const hits = search(pages, q, 24); list.replaceChildren(...(hits.length ? grid(hits.length === 24 ? "The 24 best matches" : hits.length + (hits.length === 1 ? " page" : " pages"), hits) : [el("h2", { textContent: `Nothing matches \u201c${q}\u201d. Try one word, or look along a shelf.` })])); }
        else if (open) { const s = shelves.find((x) => x.id === open); list.replaceChildren(...grid(s.label, pages.filter((p) => p.s === open).sort((a, b) => titleOf(a).localeCompare(titleOf(b), "en", { sensitivity: "base" })))); } else list.replaceChildren();
    }
    for (const s of shelves) { const n = pages.filter((p) => p.s === s.id).length, b = el("button", { type: "button", textContent: `${s.icon} ${s.label}`, title: n + " pages" }); b.dataset.s = s.id; b.onclick = () => { open = open === s.id && !find.value ? "" : s.id; find.value = ""; draw(); }; row.append(b); }
    const show = (v) => { all = v; doc.body.classList.toggle("simple", !all); every.textContent = all ? "Fewer controls" : "All controls"; every.setAttribute("aria-expanded", String(all)); }; every.onclick = () => { show(!all); try { store.setItem(ALL_KEY, all ? "1" : "0"); } catch (e) {} };
    let was = null; try { was = store.getItem(ALL_KEY); } catch (e) {} show(was === "1");
    find.oninput = draw; find.onkeydown = (e) => { if (e.key === "Escape") { find.value = ""; draw(); } else if (e.key === "Enter") { const a = list.querySelector("a"); if (a && find.value.trim()) a.click(); } };
    doc.addEventListener("keydown", (e) => { if (e.key === "/" && !e.ctrlKey && !e.metaKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && !e.target.isContentEditable) { e.preventDefault(); find.focus(); } });
    const note = (e) => { const a = e.target.closest && e.target.closest("a[href]"), f = a && pageOf(a.getAttribute("href"), doc.location.href, known); if (f && f !== "server.html") { shelf.opened(f); setTimeout(draw, 0); } }; doc.addEventListener("click", note, true); doc.addEventListener("auxclick", (e) => { if (e.button === 1) note(e); }, true);
    host.append(el("div", { className: "fdTop" }, find, every), row, mine, list); draw(); return { draw, show, all: () => all, opened: (f) => { if (known.has(f)) { shelf.opened(f); draw(); } } };
}
