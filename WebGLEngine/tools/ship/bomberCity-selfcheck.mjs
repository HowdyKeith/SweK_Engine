// WebGLEngine/tools/ship/bomberCity-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). (~25 s)
//
// Run: node tools/ship/bomberCity-selfcheck.mjs
//
// The gate for the test page bomber-city.html: the bomber's fight over a real city (render/bomberCity.mjs, vendor/opencities).
//   1  the vendored loader: every file by sha256, its permission notice, and that all it takes from three is in our three;
//   2  the seam: one line into bomber.html's text, refused unless its place is there exactly once; the lists and the links;
//   3  the page in a browser, with a stand-in city: the turn from the city's axes to the bomber's, the fight unchanged, the credit shown and nothing else of it let in;
//      with the city refused: three tries, the reason said, and the fight goes on.
// SABOTAGED 2026-12-29, each alone in a copy of the tree, restored md5-identical; 24 of 24 red by name:
//   C1 a byte more in the loader 1 | C2 PROVENANCE without the version 1 | C3 the seam in twice 3 | C4 a bomber page without the place guessed at 1 | C5 any reach taken from the link 1 | C6 south taken for north 1 |
//   C7 the city on its side 1 | C8 the axes' rule without its sign 1 | C9 the grid and pylons left 1 | C10 the credit put in as it comes 1 | C11 any link let in 1 | C12 no credit 1 | C13 the credit over the cards 1 |
//   C14 one try only 1 | C15 a refusal kept quiet 1 | C16 the reason put in as markup 1 | C17 always Chicago 1 | C18 a seam that breaks the page 1 | C19 Atlantis still offered 1 | C20 the test page not splicing 1 |
//   C21 bomber.html with the city in it 1 | C22 the city never put in the scene 1 | C23 asked again after 2 s 1 | C24 the wait not said 1. (C18 was meant to change the fight and only stopped the page: the row "the fight is bomber.html's own" has no planted fault of its own.)
// NOT GRADED, said plainly: that opencities.dev is up or what it sends (the gate never goes there), how the cities look, and how fast they draw.
"use strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as C from "../../render/bomberCity.mjs";
import { runInEngineOrigin, webgpuSkipReason } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), read = (...p) => fs.readFileSync(path.join(ENG, ...p), "utf8");
let failed = 0; const ok = (what, r) => { if (r === true) console.log("  pass  " + what); else { failed++; console.log("  FAIL  " + what + (typeof r === "string" ? " -- " + r : "")); } };
const throws = (f, re) => { try { f(); } catch (e) { return re.test(e.message); } return false; };
console.log("bomberCity-selfcheck");

console.log(" 1 the vendored loader");
const PINS = Object.freeze({
    "ATTRIBUTION.md": "a8001c98b0945bcbf3882904c8cee66db834ad10e60769efd6b38cdaf8f5b0ae", "DATA-LICENSE.md": "58d7156246482448b6059446dcfe107d3973ff853b93368584d0c8639a204862",
    "LICENSE": "f82ac631144ed4040954735ea90bedd5b7c61abf956959b5b02c9d184797e370", "THIRD-PARTY.md": "68b4093cfae0afc5459bce3403238e5d4531889ef8aefbfab508b8a69dfb014b",
    "three.js": "0d790f6b41a9d56fe05ceb2d67a7c7987f46770013fe2f2debb4e133dc5744df" });
for (const [f, h] of Object.entries(PINS)) ok(`vendor/opencities/${f} is upstream's, byte for byte`, crypto.createHash("sha256").update(fs.readFileSync(path.join(ENG, "vendor", "opencities", f))).digest("hex") === h);
ok("the directory holds those files and PROVENANCE.txt, which names each, the version and the licences", (() => { const on = fs.readdirSync(path.join(ENG, "vendor", "opencities")).sort().join(), t = read("vendor", "opencities", "PROVENANCE.txt"); return on === [...Object.keys(PINS), "PROVENANCE.txt"].sort().join() && [...Object.keys(PINS), "0.2.1", "MIT", "ODbL"].every((x) => t.includes(x)) ? true : on; })());
ok("the MIT permission notice travels with it", /MIT License/.test(read("vendor", "opencities", "LICENSE")) && /shall be included in\s+all\s+copies/.test(read("vendor", "opencities", "LICENSE")));
const loader = read("vendor", "opencities", "three.js"), three = await import(pathToFileURL(path.join(ENG, "vendor", "three", "three.module.js")).href);
ok("it imports nothing but three, and every name it takes is in vendor/three; it exports loadCity", (() => { const from = [...loader.matchAll(/from\s*"([^"]+)"/g)].map((m) => m[1]), all = [...loader.matchAll(/import\s*\*\s*as\s+([\w$]+)\s+from\s*"three"/g)].map((m) => m[1]), names = [...new Set(all.flatMap((a) => [...loader.matchAll(new RegExp("(?<![\\w$.])" + a.replace(/\$/g, "\\$&") + "\\.([A-Z]\\w+)", "g"))].map((m) => m[1])))], gone = names.filter((k) => !(k in three)); return all.length > 0 && from.length === all.length && from.every((f) => f === "three") && !/import\s*\(/.test(loader) && names.length > 10 && !gone.length && /export\s*\{[^}]*\bloadCity\b[^}]*\}/.test(loader) ? true : `${[...new Set(from)]} | ${names.length} | missing ${gone}`; })());

console.log(" 2 the seam");
const page = read("bomber.html"), made = C.splice(page);
ok("bomber.html as served gets its two lines, right after the fields are made and in the tick, and is otherwise itself (but for its title)", (() => { const back = made.replace(C.SEAM, "").replace(C.TICKED, C.TICK).replace("<title>Bomber over a real city</title>", page.match(/<title>[^<]*<\/title>/)[0]); return back === page && made.split(C.SEAM).length === 2 && made.split(C.TICKED).length === 2 && C.TICKED.startsWith(C.TICK.trimEnd()) && made.includes(C.ANCHOR + C.SEAM) && C.SEAM.split("\n").length === 2; })());
ok("a bomber page without that place, or with it twice, is refused and not guessed at", throws(() => C.splice(page.replace(C.ANCHOR, "")), /0 times/) && throws(() => C.splice(page + C.ANCHOR), /2 times/) && throws(() => C.splice(page.replace(C.TICK, "")), /tick .* 0 times/));
ok("bomber.html itself knows nothing of it", !/bomberCity|opencities|__cityTick/i.test(page));
ok("a link names a city and how much of it; what is no city's id is Chicago, 6 km across", (() => { const a = C.asked("?city=jp/tokyo&reach=1500&seed=4"), b = C.asked("?city=../x&reach=999999"), c = C.asked(""), d = C.asked("?city=home"); return a.id === "jp/tokyo" && a.reach === 1500 && [b, c, d].every((x) => x.id === "us/chicago" && x.reach === 3000); })());
ok("*** when SweK knows where you live, your own town is what opens; a city that is asked for is still that city ***", (() => { const me = { lat: 1, lon: 2 }; return C.asked("", me).id === "home" && C.asked("?city=home", me).id === "home" && C.asked("?city=../x", me).id === "home" && C.asked("?city=fr/paris", me).id === "fr/paris"; })());
ok("every city has a place on Earth and an id of OpenCities' form", C.CITIES.length === 4 && new Set(C.CITIES.map((c) => c.id)).size === 4 && C.CITIES.every((c) => /^[a-z]{2}\/[a-z-]+$/.test(c.id) && Math.abs(c.at[0]) < 90 && Math.abs(c.at[1]) < 180));
ok("east stays east, north (the city's -z) is the bomber's +y, up is up", C.zUpFromCity([1, 2, 3]).join() === "1,-3,2");

console.log(" 3 the page");
const skip = webgpuSkipReason(createRequire(import.meta.url));
if (skip) { console.log("  SKIP  " + skip); ok("the page was opened", "NOT A PASS: " + skip); }
else {
    const script = (refuse) => `async () => {
        let T = null; const wait = (ms) => new Promise((r) => setTimeout(r, ms)), out = { asked: [] }, f = document.createElement("iframe"); f.style.width = "1100px"; f.style.height = "760px";
        // a city of one tower 100 m east, 200 m north and 300 m high, and a credit with things in it that must not get in
        f.cityLoad = async (id, o) => { out.asked.push([id, o.at, o.radius]); if (${refuse}) throw new Error("no such luck <b>x</b>"); T = await f.contentWindow.eval('import("/vendor/three/three.core.js")'); const group = new T.Group(), m = new T.Mesh(new T.BoxGeometry(10, 300, 10), new T.MeshBasicMaterial()); m.geometry.translate(100, 150, -200); group.add(m);
            return { group, layers: { buildings: m }, buildings: [1, 2, 3], credit: { html: 'Map: <a href="https://opencities.dev" onclick="window.bad=1">OpenCities</a>, <img src=x onerror="window.bad=1"><script>window.bad=1<\\/script><a href="javascript:window.bad=1">sly</a> data under the <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a>' } }; };
        out.waits = []; f.cityLoad.wait = async (ms) => { out.waits.push([ms, f.contentWindow.document.getElementById("cityState").textContent]); };
        f.src = "/bomber-city.html?city=us/new-york&reach=1500&seed=3"; document.body.appendChild(f); const win = f.contentWindow, t0 = performance.now();
        while (performance.now() - t0 < 60000 && !(f.contentWindow.__bomber && f.contentWindow.__cityUnder)) await wait(100); const w = f.contentWindow, d = w.document; if (!w.__bomber) return { ...out, why: d.body.textContent.slice(0, 200) };
        await w.__bomber.ready; w.__bomber.hold(true); const c = await w.__cityUnder, $ = (id) => d.getElementById(id); await wait(50);
        w.__bomber.newFight({ kind: "beam", seed: 3 }); w.__bomber.step(200); const s = w.__bomber.state(); out.fight = [s.tick, s.crafts.map((x) => x.pos)]; out.error = w.__cityError || null; out.bad = w.bad || w.top.bad || null;
        out.fields = w.__bomber.scenery(); out.state = $("cityState").textContent; out.stateKids = $("cityState").children.length; out.credit = $("cityCredit").textContent; out.links = [...$("cityCredit").querySelectorAll("a")].map((a) => [a.textContent, a.getAttribute("href"), a.rel]); out.inside = [...$("cityCredit").querySelectorAll("*")].map((e) => e.tagName);
        const r = $("cityCredit").getBoundingClientRect(), b = $("board").getBoundingClientRect(); out.clear = b.bottom <= r.top + 0.5 && r.height > 10 && r.bottom <= w.innerHeight + 0.5; out.menus = [...$("cityBar").querySelectorAll("#cityPick, select")].map((e) => e.value); out.firm = $("citySolid").checked; out.hrefs = d.documentElement.outerHTML.includes("lat="); out.sceneries = [...$("scenery").options].map((o) => o.value); out.title = d.title;
        if (c) { c.group.updateMatrixWorld(true); const box = new T.Box3().setFromObject(c.group); out.box = [box.min.toArray(), box.max.toArray()]; out.inScene = !!c.group.parent && c.group.parent.type === "Scene"; }
        if (c) { out.top = c.solid.top(100, -200); w.__bomber.newFight({ kind: "beam", seed: 3 }); w.__bomber.step(2); const who = w.__bomber.state().crafts[0]; $("cityBomb").click(); const one = c.falling.length; w.__bomber.step(900); out.bomb = [one, c.falling.length, who.status]; c.solid.at.fill(900); w.__bomber.newFight({ kind: "beam", seed: 3 }); w.__bomber.step(1); const z = w.__bomber.state(); out.crash = [z.crafts.map((x) => x.status), z.log.slice(-1)[0], z.log.some((l) => /flew into a building/.test(l)), z.done]; $("citySolid").click(); w.__bomber.newFight({ kind: "beam", seed: 3 }); w.__bomber.step(1); out.loose = [w.__bomber.state().crafts.map((x) => x.status), $("cityState").textContent]; }
        const g = document.createElement("iframe"); g.style.width = "1100px"; g.style.height = "760px"; g.src = "/bomber.html?seed=3"; document.body.appendChild(g); const t1 = performance.now(); while (performance.now() - t1 < 60000 && !g.contentWindow.__bomber) await wait(100); const B = g.contentWindow.__bomber; await B.ready; B.hold(true); B.newFight({ kind: "beam", seed: 3 }); B.step(200); const p = B.state(); out.plain = [p.tick, p.crafts.map((x) => x.pos)];
        return out; }`;
    const [good, bad] = await Promise.all([false, true].map((refuse) => runInEngineOrigin({ engineRoot: ENG, timeoutMs: 150000, script: script(refuse) }))), a = good.result, b = bad.result;
    ok("both pages came up", !!(a && a.fight && b && b.fight) || JSON.stringify([good.reason, bad.reason, a && a.why, b && b.why]).slice(0, 400));
    if (a && a.fight && b && b.fight) {
        ok("it asks for the city and the reach of the link, about that city's middle, once", JSON.stringify(a.asked) === JSON.stringify([["us/new-york", [40.754, -73.984], 1500]]) || JSON.stringify(a.asked));
        ok("the tower 100 m east, 200 north and 300 high stands there in the bomber's world, from the ground up", a.inScene && a.box.flat().every((v, i) => Math.abs(v - [95, 195, 0, 105, 205, 300][i]) < 1e-6) || JSON.stringify(a.box));
        ok("the grid and the pylons are gone and the plain ground stays under the city", !a.fields.fieldsShown && a.fields.fields.join() === "ground,grid,pylons" && a.error === null || JSON.stringify([a.fields, a.error]));
        ok("the fight is bomber.html's own, to the last digit, with the city or without it", JSON.stringify(a.fight) === JSON.stringify(a.plain) && JSON.stringify(b.fight) === JSON.stringify(a.plain) && a.fight[0] === 200 || JSON.stringify([a.fight, a.plain]).slice(0, 300));
        ok("the credit is shown, clear of the cards, with its two safe links; the picture, the script, the sly link and the handler in it are not let in", a.credit === "Map: OpenCities, sly data under the ODbL" && a.inside.join() === "A,A" && a.links.every((l) => /^https:/.test(l[1]) && l[2] === "noopener") && a.bad === null && a.clear || JSON.stringify([a.credit, a.links, a.inside, a.bad, a.clear]));
        ok("the menus stand at what was asked, it says how many buildings and that they are solid, and Atlantis is not offered with it", a.menus.join() === "New York,1500" && a.firm && /^3 buildings, .*They are solid/.test(a.state) && a.sceneries.join() === "fields" && /real city/.test(a.title) || JSON.stringify([a.menus, a.state, a.sceneries, a.title]));
        ok("the tower is in the map of heights, and the button lets a bomb go that comes down", a.top === 300 && a.bomb.join() === "1,0,airborne" || JSON.stringify([a.top, a.bomb]));
        ok("*** aircraft in a building have crashed and the log says so; with solid switched off they fly on and the page says that ***", a.crash[0].every((x) => x === "crashed") && a.crash[2] && a.crash[3] && a.loose[0].every((x) => x === "airborne") && /picture only/.test(a.loose[1]) || JSON.stringify([a.crash, a.loose]));
        ok("refused, it tries three times with the 30 s between that the host asks for, saying so, then says why in plain text, and the fields are still there", b.asked.length === 3 && b.waits.length === 2 && b.waits.every(([ms, s], i) => ms === 30000 && s.includes(`again in 30 s, try ${i + 2} of 3`)) && /New York did not load \(no such luck <b>x<\/b>\)/.test(b.state) && b.stateKids === 0 && b.fields.fieldsShown && /no such luck/.test(b.error) || JSON.stringify([b.asked.length, b.state, b.fields, b.error]));
    }
}
console.log(failed ? `bomberCity-selfcheck: ${failed} FAILED` : "bomberCity-selfcheck: all checks pass"); process.exit(failed ? 1 : 0);
