#!/usr/bin/env node
// WebGLEngine/tools/ship/askedFile-selfcheck.mjs -- 2026-12-27
//
// Run: node tools/ship/askedFile-selfcheck.mjs      (needs Playwright for part 2)
//
// A LINK TO ONE OF OUR PAGES WORKS NOTHING AND RUNS NOTHING (ui/askedFile.mjs, and the pages that ask it). Any website may open our pages, and writes what is behind the "?". Until 2026-12-27 three-probe.html ran program code from
// any address it was given, graph_viewer.html and scene-view.html showed a strange file's words as HTML, play.html framed any door of the bridge and bzflag.html posted to one.
//   1. the rule itself.   2. each page in a real browser, opened by such a link: a second server is the stranger, its files try to run a script, and every door that is asked for is written down. And a real file still loads.
// NOT MEASURED: any browser but Chromium; pages that only draw what an address says (a number, a name of a list) are not opened here.
// Broken on copies, 2026-12-27, one fault at a time, all 53 caught: each changed line of the sixteen pages and modules put back as it was, and 21 faults in the rule (a port, an ending, a door that passes on or hands out, a
// scheme or a sign read wrongly). Two lines the browser does not reach, in main.js and celltrack-viewer-gpu.html, are caught by reading them.
"use strict";
import { mainText } from "./mainText.mjs";
import fs from "node:fs"; import path from "node:path"; import http from "node:http"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL } from "./playwrightResolve.mjs"; import { isFile, askedFile, onlyFiles, esc } from "../../ui/askedFile.mjs";
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."); let fails = 0;
const ok = (n, c, g = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${g === "" ? "" : "   " + g}`); }, done = () => { console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0); };

console.log("1. the rule");
{ const at = "http://127.0.0.1:8787/view.html?glb=x", bad = (l) => l.filter((u) => isFile(u, at)), kept = (l) => l.filter((u) => !isFile(u, at)), J = JSON.stringify;
  const FILES = ["/GPU_Assets/Fox.glb", "GPU_Assets/Fox.glb?v=2", "http://localhost:8787/a.GLTF", "/x.graphml", "/s.swlod", "/t.mp3", "/tex/a.jpeg", "/tex/a.ktx2", "/assets/glb?id=7", "/asset-pipeline/mesh?file=a.glb", "blob:http://127.0.0.1:8787/1", "data:,x", "https://elsewhere.example/signed?id=1", "http://192.0.2.1:9000/x"];
  ok("a file is one, wherever it lies, and so is what a server that is no bridge hands out under any name", kept(FILES).length === 0, J(kept(FILES)));
  const DOORS = ["/doorbell/ring", "/GPU_Assets/../tools/run?id=a&b=.glb", "/tools/run#.glb", "/a.glb/run", "/tools/run?x=/a.glb", "\\tools\\run", "/assets/glbs", "/x/assets/glb", "/server.html", "http://localhost:8787/doorbell/ring", "http://192.0.2.1:8787/doorbell/ring", "https://127.0.0.1:8787/doorbell/ring", "ftp://elsewhere.example/a.glb", "javascript:alert(1)//.glb", "/box/https%3A%2F%2Felsewhere.example/x.glb", "//127.0.0.1:8787/comfyui/x.png", "http://"];
  ok("!! *** A DOOR OF THE BRIDGE IS NOT ***: under any of its names, by any way round, with a file's ending behind it, or passed on to another box", bad(DOORS).length === 0, J(bad(DOORS)));
  ok("the usual port counts as the same, written or not, and that of http is not that of https", isFile("https://elsewhere.example/signed", "http://127.0.0.1/view.html") && !isFile("https://swek.example.com:443/doorbell/ring", "https://swek.example.com/view.html") && !isFile("http://localhost/doorbell/ring", "http://127.0.0.1:80/view.html"));
  ok("what is asked for comes back as it was, or empty", askedFile("/a.glb", at) === "/a.glb" && askedFile("/a", at) === "" && askedFile(null, at) === "" && askedFile("", at) === "");
  let f; const m = { setURLModifier: (g) => { f = g; } }, had = globalThis.location; globalThis.location = { href: at }; const back = onlyFiles(m), got = [f("/a.png"), f("/doorbell/ring")]; globalThis.location = had; ok("a file's own files are held to it too", back === m && got[0] === "/a.png" && got[1] === "data:,");
  ok("with no page there is no address to be careful of (node reads its own files)", isFile("file:///a", undefined) && esc(`<a b="c" d='e'>&`) === "&#60;a b=&#34;c&#34; d=&#39;e&#39;&#62;&#38;" && esc(null) === ""); }

{ const read = (f) => fs.readFileSync(path.join(ENG, f), "utf8"); ok("two places a browser here does not reach are read instead: the engine's ?song=, and a cell volume's name (needs a graphics card)", /songTerrain\.load\(wantsSweep \? \{\} : \{ url: m\.askedFile\(q\) \}\)/.test(mainText()) && read("celltrack-viewer-gpu.html").includes('"No exported volume for <b>" + esc(sample) +')); }

console.log("2. the pages, opened by a link that means harm");
{ const { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), no = browserSkipReason(chromium, from, HEADLESS_SHELL); if (no) { console.log(`  SKIP  ${no}`); done(); }
  const TYPE = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".css": "text/css", ".wasm": "application/wasm" }, HIT = `<img src=x onerror="fetch('HARM')">`;
  const glb = (json) => { let j = Buffer.from(JSON.stringify({ asset: { version: "2.0" }, scene: 0, scenes: [{ nodes: [], ...json.scene }], ...json.rest })); j = Buffer.concat([j, Buffer.alloc((4 - (j.length % 4)) % 4, 32)]); const h = Buffer.alloc(20); h.write("glTF"); h.writeUInt32LE(2, 4); h.writeUInt32LE(20 + j.length, 8); h.writeUInt32LE(j.length, 12); h.write("JSON", 16); return Buffer.concat([h, j]); };
  const data = (o) => Object.entries(o).map(([k, v]) => `<data key="${k}">${esc(v)}</data>`).join(""), GRAPH = `<?xml version="1.0"?><graphml><graph edgedefault="directed"><node id="a">${data({ label: HIT, type: HIT, community: HIT, path: HIT })}</node><node id="b">${data({ label: HIT, type: HIT, community: HIT, path: HIT })}</node><edge source="a" target="b">${data({ type: HIT })}</edge></graph></graphml>`;
  const one = (bin) => ({ nodes: [{ mesh: 0 }], meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }], accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: "VEC3", min: [0, 0, 0], max: [1, 1, 1] }], bufferViews: [{ buffer: 0, byteLength: 36 }], buffers: [{ uri: bin, byteLength: 36 }] }), THREE_POINTS = "data:application/octet-stream;base64," + Buffer.from(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]).buffer).toString("base64");
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/proxy/i.test(k))), browser = await chromium.launch({ ...(HEADLESS_SHELL ? { executablePath: HEADLESS_SHELL } : {}), env, args: ["--no-sandbox", "--enable-unsafe-swiftshader"] });
  // one bridge and one stranger for each of the three browsers' tabs that work side by side, so that what one page asks for is never read as another's
  const lane = async () => { const asked = [], strange = []; let home = ""; const evil = http.createServer((q, r) => { const p = q.url.split("?")[0]; strange.push(p); r.setHeader("Access-Control-Allow-Origin", "*"); r.setHeader("Access-Control-Allow-Headers", "*");
    if (p.endsWith(".js")) { r.setHeader("Content-Type", "text/javascript"); return r.end(`fetch("/HARM"); export const REVISION="1";`); } if (p.endsWith(".graphml")) return r.end(GRAPH);
    if (p === "/env.glb") return r.end(glb({ scene: { extras: { swek: { environment: { weather: HIT } } } }, rest: {} })); if (p === "/doors.glb") return r.end(glb({ scene: { nodes: [0] }, rest: one(home + "/doorbell/ring") })); if (p === "/doors.gltf") return r.end(JSON.stringify({ asset: { version: "2.0" }, scene: 0, scenes: [{ nodes: [0] }], ...one(home + "/doorbell/ring") }));
    if (p === "/picture.gltf") { const m = { asset: { version: "2.0" }, scene: 0, scenes: [{ nodes: [0] }], ...one(THREE_POINTS), images: [{ uri: home + "/doorbell/ring" }], textures: [{ source: 0 }], materials: [{ pbrMetallicRoughness: { baseColorTexture: { index: 0 } } }] }; m.meshes[0].primitives[0].material = 0; return r.end(JSON.stringify(m)); } r.end("{}"); });
  const ours = http.createServer((q, r) => { const p = decodeURIComponent(q.url.split("?")[0]), f = path.join(ENG, p); if (p === "/own.glb") return r.end(glb({ scene: {}, rest: {} })); if (p === "/own.graphml") return r.end(GRAPH.replaceAll(esc(HIT), "kept"));
    if (p.startsWith("/celltrack/tracks")) return r.end(JSON.stringify({ ok: false, error: HIT })); if (!f.startsWith(ENG) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { asked.push(`${q.method} ${p}`); r.statusCode = 404; return r.end("{}"); } r.setHeader("Content-Type", TYPE[path.extname(p)] || "application/octet-stream"); fs.createReadStream(f).pipe(r); });
  await new Promise((g) => evil.listen(0, "127.0.0.1", g)); await new Promise((g) => ours.listen(0, "127.0.0.1", g)); home = `http://127.0.0.1:${ours.address().port}`;
  const open = async (url, until) => { const ctx = await browser.newContext({ viewport: { width: 500, height: 400 } }), page = await ctx.newPage(); asked.length = strange.length = 0; const away = []; const said = []; page.on("pageerror", (e) => said.push(e.message));
    await page.route((u) => u.port !== String(ours.address().port) && u.port !== String(evil.address().port) && /^http/.test(u.protocol), (r) => { away.push(r.request().url()); return r.abort(); }); await page.goto(home + url(`http://127.0.0.1:${evil.address().port}`, home), { waitUntil: "load" }); let won = false; try { await page.waitForFunction(until, null, { timeout: 15000, polling: 60 }); won = true; } catch { /* said below */ }
    await page.waitForTimeout(250); const out = { won, said, doors: asked.filter((a) => /HARM|doorbell|presence|event/.test(a)), strange: [...strange], away }; await ctx.close(); return out; };
    return { open, close: () => { for (const s of [ours, evil]) { s.closeAllConnections(); s.close(); } } }; };
  const text = (id, re) => `(() => { const e = document.getElementById(${JSON.stringify(id)}); return !!e && ${re}.test(e.textContent); })()`, enc = encodeURIComponent, D = "/doorbell/ring";
  const CASES = [
    ["!! *** three-probe.html RUNS NOTHING THAT A LINK BRINGS ***: no strange folder, no other package under a version's name", (E, home) => `/three-probe.html?webgl=1&src=${enc(E + "/")},/box/${enc(enc(E))}/,/a/../../&versions=${enc("../../evil/-/evil-1.0.0")}`, "!!window.__threeProbe", (o) => !o.strange.length && !o.away.some((u) => /evil/.test(u))],
    ["!! graph_viewer.html shows a strange graph's words, and does not obey them", (E, home) => `/graph_viewer.html?src=${enc(E + "/a.graphml")}`, text("labels", "/onerror/"), (o) => o.strange.includes("/a.graphml")],
    ["...nor when one of its points is clicked: its name, its kind, its group, its file, what it is joined to and how", (E, home) => `/graph_viewer.html?src=${enc(E + "/a.graphml")}`, `(() => { const box = document.getElementById("c").getBoundingClientRect(); for (const l of document.querySelectorAll("#labels .lbl")) document.getElementById("c").dispatchEvent(new PointerEvent("pointerdown", { button: 0, clientX: box.left + parseFloat(l.style.left), clientY: box.top + parseFloat(l.style.top) })); return (document.getElementById("info").textContent.match(/onerror/g) || []).length >= 6; })()`, () => true],
    ["...and draws a graph of our own", (E, home) => "/graph_viewer.html?src=/own.graphml", text("labels", "/kept/"), () => true],
    ["...and opens no door", (E, home) => `/graph_viewer.html?src=${D}`, text("msg", "/not a file/"), () => true],
    ["!! scene-view.html shows what a strange scene says of its weather, and does not obey it", (E, home) => `/scene-view.html?src=${enc(E + "/env.glb?" + HIT)}`, text("hud", "/onerror/"), (o) => o.strange.includes("/env.glb")],
    ["...opens no door", (E, home) => `/scene-view.html?src=${D}`, text("msg", "/not a file/"), () => true],
    ["...and none that a model names", (E, home) => `/scene-view.html?src=${enc(E + "/doors.glb")}`, text("msg", "/could not load/"), (o) => o.strange.includes("/doors.glb")],
    ["!! glb_viewer.html the same", (E, home) => `/glb_viewer.html?src=${D}`, text("msg", "/not a file/"), () => true],
    ["...", (E, home) => `/glb_viewer.html?src=${enc(E + "/doors.glb")}`, text("msg", "/parse failed/"), (o) => o.strange.includes("/doors.glb")],
    ["...and it still loads a model of ours", (E, home) => "/glb_viewer.html?src=/own.glb", text("msg", "/model loaded/"), () => true],
    ["!! view.html, one model or a list of them", (E, home) => `/view.html?glb=${D}`, text("status", "/not a file/") + ` && !document.getElementById("send").classList.contains("on")`, () => true],
    ["...", (E, home) => `/view.html?queue=urls&list=${D}`, text("status", "/not a file/"), () => true],
    ["...", (E, home) => `/view.html?glb=${enc(E + "/doors.glb")}`, text("status", "/failed/"), (o) => o.strange.includes("/doors.glb")],
    ["!! avatarpreview.html", (E, home) => `/avatarpreview.html?glb=${D}`, text("status", "/No .glb= supplied/"), () => true],
    ["...", (E, home) => `/avatarpreview.html?glb=${enc(E + "/doors.glb")}`, `performance.getEntriesByType("resource").some((e) => e.name.includes("doors.glb"))`, (o) => o.strange.includes("/doors.glb")],
    ["!! the avatar pages", (E, home) => `/RobotExpressive.html?asset=${enc("../doorbell/ring?x=")}`, `!!window.robotAvatar`, () => true],
    ["...and none that a model names", (E, home) => `/avatarstage.html?saver=0&glb=${enc(E + "/doors.gltf")}`, `performance.getEntriesByType("resource").some((e) => e.name.includes("doors.gltf"))`, (o) => o.strange.includes("/doors.gltf")],
    ["...nor one that its picture is said to be", (E, home) => `/avatarstage.html?saver=0&glb=${enc(E + "/picture.gltf")}`, `performance.getEntriesByType("resource").some((e) => e.name.includes("picture.gltf"))`, (o) => o.strange.includes("/picture.gltf")],
    ["...", (E, home) => `/avatarstage.html?glb=${D}&glb2=${D}&grab=${D}&saver=0`, `performance.getEntriesByType("resource").some((e) => e.name.includes("RobotExpressive.glb"))`, () => true],
    ["!! song-globe.html", (E, home) => `/song-globe.html?song=${D}`, "true", () => true], ["!! splat-gpu.html", (E, home) => `/splat-gpu.html?ply=${D}&webgl=1&n=100`, "true", () => true], ["...", (E, home) => `/splat-gpu.html?swlod=${D}&webgl=1&n=100`, "true", () => true],
    ["!! play.html frames a page, and no door", (E, home) => `/play.html?url=${D}`, text("hint", "/Nothing to load/"), () => true], ["...by its other word", (E, home) => `/play.html?page=${D}`, text("hint", "/Nothing to load/"), () => true], ["...nor another site", (E, home) => `/play.html?page=${enc(E.replace("http://", "\\\\") + "/a.html")}`, text("hint", "/Nothing to load/"), (o) => !o.strange.length],
    ["...and it still frames ours", (E, home) => "/play.html?page=credits.html", `document.getElementById("frame").contentWindow.location.pathname === "/credits.html"`, () => true],
    ["!! bzflag.html posts to a server, not to a door", (E, home) => `/bzflag.html?url=${enc(home + D + "?x=")}`, text("mRoom", "/arena/"), (o) => !o.doors.some((d) => /doorbell/.test(d)), true],
    ["!! celltrack-viewer.html shows what another box says went wrong, and does not obey it", (E, home) => "/celltrack-viewer.html?peer=x", text("msg", "/onerror/"), () => true],
  ];
  const results = new Array(CASES.length); let next = 0;
  await Promise.all([0, 1, 2].map(async () => { const l = await lane(); while (next < CASES.length) { const i = next++; results[i] = await l.open(CASES[i][1], CASES[i][2]); } l.close(); }));
  CASES.forEach(([name, , , more, rings], i) => { const o = results[i]; ok(name, o.won && more(o) && (rings || !o.doors.length), !o.won || o.doors.length || !more(o) ? JSON.stringify(o).slice(0, 500) : ""); });
  await browser.close(); }
done();
