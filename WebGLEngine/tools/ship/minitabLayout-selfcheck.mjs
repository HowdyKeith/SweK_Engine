#!/usr/bin/env node
// WebGLEngine/tools/ship/minitabLayout-selfcheck.mjs -- the tabs on the edges are laid out when one of them changes, and not when the page does
//
// Until 2026-12-28 ui/minitabLayout.js laid all tabs out again after any change of a style, a class or a text on the page, which on the engine page
// was every frame (docs/stray-slow-frames.md). A page of its own is opened here, with tabs, two drawers and counters like the engine's.
//
// THE MEASURE: after each thing that happens to a tab, every tab and drawer must stand where a layout asked for by hand (a resize event) puts it.
// Where that was not so before the thing settled is no matter; that the layout is not asked for by anybody is what is looked for.
//
// FAULTS PLANTED ON 2026-12-28, one at a time (reds):
//   no size is watched 7     its own changes are answered 19     drawers are not watched 2     a tab inside something new is not found 1     the corner is not remembered 2
//   the corner is kept on another edge: 0 AT FIRST; the row of the wanderer was added for it: 1     only the first ten are watched 2     every change concerns it 1
//   three rules saw no red and were taken out, for the watched sizes tell the same: changes inside a tab, attributes inside a tab, tabs taken out
//   tabs that are gone stay watched: 0, AND STAYS 0: it only keeps their memory
// THE OLD CODE has 5 reds, among them three places it never went to unless something else on the page moved.
//
// Run: node tools/ship/minitabLayout-selfcheck.mjs
"use strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL } from "./playwrightResolve.mjs";

let fails = 0, passes = 0;
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const end = () => { console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed)`); process.exit(fails ? 1 : 0); };
const { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) { console.log("  ----  NOT RUN: " + skip); end(); }
const code = fs.readFileSync(process.env.SWEK_MINITAB_FILE || new URL("../../ui/minitabLayout.js", import.meta.url), "utf8");
const b = await chromium.launch({ executablePath: HEADLESS_SHELL }), page = await b.newPage({ viewport: { width: 1200, height: 800 } }), errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.route("http://tabs.test/**", (r) => r.fulfill({ contentType: "text/html", body: `<!doctype html><style>
.lcars-minitab,.dock-tab{position:fixed;padding:4px 9px;font:12px monospace} .edge-left,.edge-right,.dock-tab-left,.dock-tab-right{writing-mode:vertical-rl} .dock-drawer{position:fixed;width:200px;height:80px}
body.away .lcars-minitab{display:none} body.wide .dock-tab{padding:4px 20px} @media (max-width:900px){.narrow-off{display:none}} .off{display:none}</style>
<div id=hud><span id=fps>0</span><svg><circle id=dot r=2 /></svg></div><div id=rail></div>` }));
await page.goto("http://tabs.test/");
await page.evaluate(() => {
    const rail = document.getElementById("rail"), T = window.T = {};
    const tab = T.tab = (cls, text, at = {}) => { const t = document.createElement("div"); t.className = cls; t.innerHTML = `<span>*</span><span>${text}</span>`; Object.assign(t.style, at); return t; };
    T.a = [tab("lcars-minitab edge-bottom", "PERFORMANCE"), tab("lcars-minitab edge-bottom", "NARRATIVE"), tab("lcars-minitab edge-left", "AUDIO", { top: "600px" }), tab("lcars-minitab edge-left narrow-off", "LIBRARY", { top: "650px" }), tab("lcars-minitab edge-right", "WORLD", { top: "90px", right: "0px" }), tab("lcars-minitab edge-top", "STATUS")];
    T.d = ["spawn", "prompt"].map((id, i) => { const t = tab("dock-tab dock-tab-" + (i ? "right" : "left"), id.toUpperCase()); t.dataset.dockid = id; const w = document.createElement("div"); w.className = "dock-drawer"; w.dataset.dockid = id; rail.append(w); T[id] = w; return t; });
    rail.append(...T.a, ...T.d); const real = window.getComputedStyle; T.asked = 0; window.getComputedStyle = (...x) => { T.asked++; return real(...x); };
    T.where = () => JSON.stringify([...document.querySelectorAll(".lcars-minitab,.dock-tab,.dock-drawer")].map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height, e.className].join(); }));
    T.rest = (n = 6) => new Promise((done) => { const f = () => (n-- ? requestAnimationFrame(f) : done()); f(); });
});
await page.addScriptTag({ content: code }); await page.evaluate(() => T.rest());

console.log("\n1. THE PAGE IS BUSY AND NO TAB CHANGES");
const quiet = await page.evaluate(async () => { const was = T.where(); T.asked = 0; for (let i = 0; i < 60; i++) { fps.textContent = i; dot.setAttribute("style", `opacity:${i / 60}`); hud.className = "n" + i; const x = document.createElement("p"); hud.append(x); x.remove(); await T.rest(1); } return { asked: T.asked, same: was === T.where() }; });
ok("!! 60 frames of counters, classes, styles and elements that come and go: not one tab is looked at", quiet.asked === 0 && quiet.same, `${quiet.asked} looks`);

console.log("\n2. SOMETHING HAPPENS TO A TAB");
const things = {
    "a tab comes": () => { T.x = T.tab("lcars-minitab edge-bottom", "EXTRA"); document.getElementById("rail").append(T.x); },
    "one comes inside something else": () => { T.box = document.createElement("section"); T.box.append(T.tab("lcars-minitab edge-bottom", "INSIDE")); document.body.append(T.box); },
    "its label gets longer": () => { T.a[0].lastChild.textContent = "PERFORMANCE AND MORE"; },
    "its label is changed in place": () => { T.a[0].lastChild.firstChild.data = "PERF"; },
    "a part of it changes its class": () => { T.a[1].firstChild.className = "off"; },
    "it is hidden": () => { T.a[0].style.display = "none"; },
    "it is shown": () => { T.a[0].style.display = ""; },
    "it goes to another edge": () => { T.a[5].classList.replace("edge-top", "edge-left"); },
    "somebody moves it": () => { T.a[1].style.left = "700px"; },
    "somebody moves a drawer": () => { T.spawn.style.top = "333px"; },
    "a class on the body hides the tabs": () => { document.body.classList.add("away"); },
    "and shows them": () => { document.body.classList.remove("away"); },
    "a class on the body widens some": () => { document.body.classList.add("wide"); },
    "a stylesheet comes": () => { const s = document.createElement("style"); s.textContent = ".edge-bottom{font-size:17px}"; document.head.append(s); },
    "one goes": () => { T.a[1].remove(); },
    "one goes with what it is in": () => { T.box.remove(); },
    "one is taken out and put back elsewhere": () => { T.a[2].remove(); document.body.prepend(T.a[2]); },
    "and changes after that": () => { T.a[2].lastChild.textContent = "AUDIO AGAIN"; },
    "a drawer is made anew": () => { T.prompt.remove(); const w = document.createElement("div"); w.className = "dock-drawer"; w.dataset.dockid = "prompt"; document.body.append(w); },
};
const seen = [];
for (const [name, act] of Object.entries(things)) {
    const r = await page.evaluate(async (src) => { const was = T.where(); (0, eval)(`(${src})`)(); await T.rest(); const got = T.where(); T.asked = 0; await T.rest(10); const busy = T.asked; dispatchEvent(new Event("resize")); await T.rest(); return { got, by: T.where(), moved: was !== got, busy }; }, act.toString());
    seen.push(r.got); ok(`${name}: all stand where a full layout puts them, and it is over then`, r.got === r.by && r.moved !== /^somebody/.test(name) && r.busy === 0, r.got !== r.by ? "NOT PLACED" : r.busy ? `${r.busy} looks after it` : /^somebody/.test(name) ? (r.moved ? "it stayed away" : "it is put back") : r.moved ? "" : "nothing was seen to change");
}
const edge = await page.evaluate(async () => { const t = T.tab("lcars-minitab edge-bottom", "WANDERER"); document.getElementById("rail").append(t); await T.rest(); const a = t.getBoundingClientRect(); t.classList.replace("edge-bottom", "edge-right"); await T.rest(); const b = t.getBoundingClientRect(); t.remove(); await T.rest(); return { bottom: a.bottom === innerHeight, right: b.right === innerWidth && b.top >= 0 && b.bottom <= innerHeight }; });
ok("!! a tab that goes from the bottom to the right stands at the right edge then, and keeps no corner of the old one", edge.bottom && edge.right, JSON.stringify(edge));
await page.setViewportSize({ width: 850, height: 700 }); const n = await page.evaluate(async () => { await T.rest(); const got = T.where(); dispatchEvent(new Event("resize")); await T.rest(); return got === T.where(); }); ok("the window gets smaller, and one tab goes with it", n);
const row = await page.evaluate(async () => { const rail = document.getElementById("rail"); for (let i = 0; i < 9; i++) rail.append(T.tab("lcars-minitab edge-right", "LONG ROW " + i, { top: "40px" })); await T.rest(); const all = []; for (let i = 0; i < 6; i++) { all.push(T.where()); dispatchEvent(new Event("resize")); await T.rest(); } return { kinds: new Set(all).size, past: [...document.querySelectorAll(".edge-right")].filter((e) => e.getBoundingClientRect().top > innerHeight / 2).length }; });
ok("!! a row so long that some of it is past the middle of the edge: six more layouts leave everything where it is", row.kinds === 1 && row.past > 0, `${row.kinds} arrangements, ${row.past} tabs past the middle`);
ok("no error on the page", !errors.length, errors[0]);
if (process.env.SWEK_MINITAB_OUT) fs.writeFileSync(process.env.SWEK_MINITAB_OUT, JSON.stringify(seen));
await b.close(); end();
