// WebGLEngine/ui/guide.mjs -- 2026-12-24 -- WHAT AN AVATAR NEEDS TO BE A GUIDE: the pages that bear on a question, what is on the screen in front of you, and a round of the town.
//
// The facts come from page-index.json (every page says what it is, in its own demo:desc) and from the open page itself, so a guide that knows nothing about a page says so. The tour
// and "What is this?" need no AI; a question does. Used by avatar-town.html and by the SweK chat on server.html (ui/avatarChat.mjs). Gate: tools/ship/townWorld-selfcheck.mjs.
"use strict";
import { DOORS, PIER } from "../world/townPlaces.mjs"; import { YARD } from "../world/labYard.mjs";
const IDLE = new Set("the a an and or of to in on at is are was it its i me my you your we us this that these those what which who how why when where can could do does did will would should there here any some about for with from show tell see want like know think have has had get go please one thing things page pages something swek engine hello hi hey thanks thank good yes no not be been let play make new all more very just now".split(" "));
const plain = (s) => String(s || "").replace(/&[a-z#0-9]+;/gi, " ").toLowerCase(), wordsOf = (s) => plain(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean), stem = (w) => w.replace(/(ies|es|s|ing|ed)$/, "").slice(0, 12);
/** The pages a line of talk bears on, best first: a rare word that is in a page's name or description counts for more than one that is in many. Idle talk brings none. */
export function pagesFor(text, pages, most = 3) {
    const want = [...new Set(wordsOf(text).filter((w) => w.length > 2 && !IDLE.has(w)).map(stem))]; if (!want.length) return []; const sets = pages.map((p) => [new Set(wordsOf(p.title + " " + p.name).map(stem)), new Set(wordsOf(p.about).map(stem))]), seen = want.map((w) => sets.filter(([a, b]) => a.has(w) || b.has(w)).length);
    return pages.map((p, i) => ({ p, s: want.reduce((s, w, k) => s + (seen[k] ? (sets[i][0].has(w) ? 2 : sets[i][1].has(w) ? 1 : 0) * Math.log(pages.length / seen[k]) : 0), 0) })).filter((o) => o.s > 3).sort((a, b) => b.s - a.s || a.p.name.localeCompare(b.p.name)).slice(0, most).map((o) => o.p);
}
/** Those pages as a few lines for the AI, or "" when nothing bears on it. */
export function factsFor(text, pages) { const f = pagesFor(text, pages); return f.length ? "Pages of this engine that may bear on what was just said, in its own words (use them only if they do, and make nothing up about them):\n" + f.map((p) => `- ${plain(p.title).trim() || p.name}: ${String(p.about).slice(0, 220)}`).join("\n") + "\n\n" : ""; }
/** What a person can see on an open page: its title, what it says it is, its headings and the names of its buttons and choices. Cut to size; hidden things are left out. */
export function screenOf(doc, page = null) {
    const show = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1; }, tidy = (s) => String(s || "").replace(/\s+/g, " ").trim(), some = (sel, n, len, of = (e) => e.innerText || e.textContent) => [...new Set([...doc.querySelectorAll(sel)].filter(show).map((e) => tidy(of(e)).slice(0, len)).filter((t) => t.length > 1))].slice(0, n), meta = doc.querySelector('meta[name="demo:desc"]');
    const about = tidy((page && page.about) || (meta && meta.content)); return { title: tidy((page && page.title) || doc.title), about, heads: some("h1,h2,h3,summary", 8, 70), controls: some("button,select,label,a[role=button]", 16, 40, (e) => (e.tagName === "SELECT" ? e.getAttribute("aria-label") || (e.selectedOptions[0] || {}).textContent : e.getAttribute("aria-label") || e.innerText)), text: some("p,#hud,.hint,[role=status]", 6, 240) };
}
export const screenFacts = (s) => `On the screen now is "${s.title}". ${s.about}\nHeadings: ${s.heads.join("; ") || "none"}\nControls: ${s.controls.join("; ") || "none"}\nText: ${s.text.join(" / ") || "none"}\nExplain only what this says; where it does not say, tell them so.\n\n`;
/** What a guide says of a page with no AI to ask. */
export const sayScreen = (s) => `This is ${s.title}. ${s.about || "It does not say what it is for."}${s.controls.length ? ` You can use ${s.controls.filter((c) => /\p{L}{3}/u.test(c)).slice(0, 3).map((c) => `"${c}"`).join(", ")}.` : ""}`.replace(/ You can use \./, "");
/** The round of the town: where to look, and what to say there. */
export function tour(name = "Ada") {
    return [{ x: 0, z: 0, say: `Welcome! I'm ${name}. This is our town, and the fountain is the middle of it. Come up to me or my neighbour whenever you want to talk.` }, ...DOORS.map((d) => ({ x: d.x, z: d.z, say: `Through this door is the ${d.name.toLowerCase()}. ${d.about} Walk up to it and press Enter.` })), { x: YARD.x, z: YARD.z + 3, say: "This is the physics lab's yard. Whatever experiment it is running moves here as large as life: walk into the balloon or the flag to push it, or turn its knobs on the desk." }, { x: 0, z: PIER.to - 3, say: "The road south ends in this pier. The boat is yours to take out: press Enter beside it, then steer with the arrow keys. The waves carry it, and they grow when the weather turns." }, { x: 0, z: 10, say: "The weather is up there in the corner: try a thunderstorm. And with Invite friends, others can walk about here with you. That's all of it!" }];
}
