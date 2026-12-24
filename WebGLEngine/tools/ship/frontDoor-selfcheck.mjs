// WebGLEngine/tools/ship/frontDoor-selfcheck.mjs -- 2026-12-24 -- the gate for the top of server.html (ui/frontDoor.mjs), the shelves (pageShelves.mjs) and a description on every page.
// Run: node tools/ship/frontDoor-selfcheck.mjs (about 10 s; one headless page). Whether a description is a good one is for a reader.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { search, titleOf, createShelf, pageOf, RECENT_MAX } from "../../ui/frontDoor.mjs";
import { SHELVES, TYPED_SHELF, shelfOf } from "./pageShelves.mjs";
import { SECTIONS, RECENT_ID } from "./pageSections.mjs";
import { buildPageIndex } from "./buildPageIndex.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify; let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const { pages } = buildPageIndex(ENG), files = pages.map((p) => p.f), ids = SHELVES.map((s) => s.id);
{
    const none = pages.filter((p) => !ids.includes(p.s)).map((p) => p.f), ghost = [...TYPED_SHELF.keys()].filter((f) => !files.includes(f)), bad = [...TYPED_SHELF.values()].filter((s) => !ids.includes(s)); ok("!! every page is on a shelf, and no shelf names a page that is gone (a new page: add it to a drawer or to pageShelves.mjs)", !none.length && !ghost.length && !bad.length, J([none, ghost]));
    const drawers = SHELVES.flatMap((s) => s.drawers), left = SECTIONS.filter((s) => s.id !== RECENT_ID && !drawers.includes(s.id)).map((s) => s.id); ok("every drawer stands on exactly one shelf, and a page in a drawer takes the drawer's", !left.length && new Set(drawers).size === drawers.length && shelfOf("kerr.html") === "physics" && shelfOf("rainbow.html") === "worlds", J(left));
    const mute = pages.filter((p) => p.d.length < 15).map((p) => p.f), seen = new Map(), twins = []; for (const p of pages) { if (seen.has(p.d)) twins.push([seen.get(p.d), p.f]); seen.set(p.d, p.f); } ok("!! every page says what it is, and no two say the same", !mute.length && !twins.length, J([mute, twins]));
    ok("page-index.json is what the pages say now", J(JSON.parse(fs.readFileSync(path.join(ENG, "page-index.json"), "utf8")).pages) === J(pages));
}
{
    const first = (q) => (search(pages, q)[0] || {}).f, asked = [["avatar town", "avatar-town.html"], ["bomber", "bomber.html"], ["weather", "weather.html"], ["black hole", null], ["pinball", null], ["lava lamp", "blobulator.html"], ["santa", "sleigh.html"], ["kerr", "kerr.html"]], miss = asked.filter(([q, f]) => (f ? first(q) !== f : !search(pages, q).length)).map(([q]) => q + " -> " + first(q)); ok("!! the page meant comes first, by its name or by what it does", !miss.length, J(miss));
    const p = [{ f: "a.html", t: "Water", d: "" }, { f: "b.html", t: "Boats", d: "On the water." }, { f: "c.html", t: "Underwater", d: "" }, { f: "d.html", t: "Caf\u00e9 &amp; bar", d: "" }]; ok("a title beats a description, a whole word beats a piece; every word must be there; accents and case do not matter", J(search(p, "WATER").map((x) => x.f)) === J(["a.html", "b.html", "c.html"]) && search(p, "water boats").length === 1 && search(p, "cafe bar")[0].f === "d.html" && !search(p, "  ").length && Array.isArray(search(p, "a.*(")), J(search(p, "water").map((x) => x.f)));
    ok("a title loses the engine's name and its codes", titleOf({ f: "x", t: "SweK &middot; Slime &amp; Co" }) === "Slime & Co" && titleOf({ f: "x", t: "- Krbn &mdash; SweK" }) === "Krbn");
    const m = new Map(), s = createShelf({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }); for (let i = 0; i < 12; i++) s.opened("p" + i); s.opened("p8"); s.star("a"); s.star("b"); s.star("a"); ok("recent keeps the last few, each once; a star goes on and off; a broken store is empty", s.recent().length === RECENT_MAX && s.recent()[0] === "p8" && new Set(s.recent()).size === RECENT_MAX && J(s.starred()) === '["b"]' && !createShelf({ getItem: () => "{bad", setItem() {} }).recent().length);
    const K = new Map([["ev.html", 1]]), B = "http://h:1/server.html"; ok("only a page of the engine counts as visited", pageOf("/ev.html?x=1", B, K) === "ev.html" && pageOf("https://other/ev.html", B, K) === null && pageOf("/self/zip", B, K) === null && pageOf("#", B, K) === null);
}
const script = `async () => { const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, ms = 20000) => { const t = performance.now(); for (;;) { let v; try { v = f(); } catch (e) {} if (v) return v; if (performance.now() - t > ms) return null; await wait(40); } }, out = {};
    const open = async (w) => { const f = document.createElement("iframe"); f.style.cssText = "height:844px;width:" + w + "px"; f.src = "/server.html"; document.body.appendChild(f); await new Promise((r) => f.onload = r); await until(() => f.contentWindow.pageFinder); f.contentWindow.open = () => null; f.contentDocument.addEventListener("click", (e) => { if (e.target.closest("a")) e.preventDefault(); }); return f; };
    let f = await open(390), d = f.contentDocument, $ = (id) => d.getElementById(id); await wait(600); f.contentWindow.scrollTo(300, 0); const seen = (s) => [...d.querySelectorAll(s)].filter((e) => e.offsetParent).length; out.phone = f.contentWindow.scrollX; out.simple = [seen("main button, main a") < 50, !!$("swekChat").offsetParent, !!$("dialsRobot").offsetParent, !!$("rightStack").offsetParent, d.querySelectorAll("#rightStack button").length > 20, $("pageFinder").textContent.includes("Front door")];
    d.body.dispatchEvent(new f.contentWindow.KeyboardEvent("keydown", { key: "/", bubbles: true, cancelable: true })); out.slash = d.activeElement.id; $("fdFind").value = "kerr"; $("fdFind").oninput(); const c = d.querySelector("#fdList .fdCard"); out.found = c.dataset.f; c.querySelector("button").click(); d.querySelector("#fdList .fdCard a").click(); $("fdFind").value = "zzqq"; $("fdFind").oninput(); out.none = $("fdList").textContent; $("fdFind").value = ""; $("fdFind").oninput(); await wait(30); out.mine = [...d.querySelectorAll("#fdMine h2, #fdMine b")].map((x) => x.textContent);
    d.querySelector("[data-s=play]").click(); out.play = d.querySelectorAll("#fdList .fdCard").length; $("fdAll").click(); await wait(50); out.all = [!!$("rightStack").offsetParent, $("fdAll").textContent]; const link = [...d.querySelectorAll("#gaugeSections a, main a")].find((a) => a.getAttribute("href") === "/lights-gpu.html"); out.blue = f.contentWindow.getComputedStyle(link).color; f.remove();
    f = await open(1200); d = f.contentDocument; out.again = [!!d.getElementById("rightStack").offsetParent, d.querySelectorAll("#fdMine .fdCard").length]; f.remove(); f = document.createElement("iframe"); f.style.cssText = "width:1000px;height:700px"; f.src = "/page-index.html"; document.body.appendChild(f); await until(() => f.contentDocument.querySelectorAll(".grp").length > 5); out.index = [...f.contentDocument.querySelectorAll(".grp")].map((g) => g.textContent.replace(/ \\(.*/, "")); return out; }`;
const b = await runInEngineOrigin({ engineRoot: ENG, script, timeoutMs: 80000 });
if (b.skipped) console.log(`  ----  the browser rows were not run: ${b.reason}`);
else {
    const x = b.result || {}; ok("!! server.html opens with the finder, the avatar and the chat, the rest folded and not gone; a phone does not slide sideways", x.phone === 0 && J(x.simple) === J([true, true, true, false, true, false]), J([x.phone, x.simple]) + (b.ok ? "" : b.reason));
    ok("!! / goes to the box, a page is found, starred and remembered; nothing found is said", x.slash === "fdFind" && x.found === "kerr.html" && /Nothing matches/.test(x.none || "") && J(x.mine) === J(["Starred", "Kerr - rotating black hole"]), J([x.slash, x.found, x.none, x.mine]));
    ok("!! a shelf opens; All controls brings everything back, and stays so after a reload", x.play === pages.filter((p) => p.s === "play").length && J(x.all) === J([true, "Fewer controls"]) && J(x.again) === J([true, 1]), J([x.play, x.all, x.again]));
    ok("a plain link can be read on the dark page", x.blue === "rgb(158, 213, 255)", x.blue); ok("!! the full list is in the shelves' order, and only demos and built-ins stand outside them", x.index && J(x.index.slice(0, 12)) === J(SHELVES.map((s) => s.icon + " " + s.label)), J(x.index));
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
