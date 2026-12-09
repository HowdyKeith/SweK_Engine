// WebGLEngine/tools/ship/gardenPatch-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// Run: node tools/ship/gardenPatch-selfcheck.mjs      (a second; no browser, no GPU)
//
// THE GATE OF THE ABYSSAL-GARDEN LIFT (vendor/abyssal-garden, tools/ship/gardenPatch.mjs, garden-host.html).
//   1  THE VENDORED FILES       every one equal to its pinned sha256, nothing else under the directory but PROVENANCE.txt; the licence MIT and the author's; the provenance names the commit and files
//   2  UPSTREAM'S BUILD         the vendored build.mjs joins the same files in the same order with the same wrapper, and its readable build is the template's /*SCRIPT*/ replaced: so buildHost with no
//                                patches IS upstream's readable build, and it parses
//   3  THE PATCHES              each anchors exactly as often as it says, a missing anchor throws by name; the generated page is garden-host.html to the byte and its pinned hash; it parses
//   4  WHAT THE PATCHES DO      run on their own: without ?host no gardenApi and the camera untouched; with it, the host's camera replaces upstream's, held at or under -1.2 m, the field of view set,
//                                the velocity zeroed; hosted the page skips the menu and says ready on its first frame
//                                and the depth patches: the tap only when hosted, bound to the scene's depth target, encoded only when asked, its grid handed over with its camera
//   5  NO NETWORK               the vendored sources and the generated page make no network request, but the depth tap's one same-origin module (hosted only)
//   6  THE AQUARIUM'S GARDEN    the tank's middle is the garden's, at half scale, surfaces level; the view's camera kept under a ceiling; the garden not offered to surface pages; the 3D view's wiring
// SABOTAGE LOG (2026-12-05) -- byte-safe runner, rows red. tools/ship/gardenPatch.mjs (this gate): G01 the ceiling dropped 3 | G02 the velocity kept 3 | G03 the field of view as the whole angle 3 |
//   G04 the api without ?host 3 | G05 the menu hosted 3 | G06 ready never said 3 | G07 the order changed 3 | G08 a pin one digit off 1 | G09 the camera's count 2 | G10 the yaw from x 3.
//   render/seaStyles.mjs (this gate): S01 full scale 2 | S02 the offset the tank's corner 2 | S03 the garden among the surface seas 1 | S04 the surfaces not level 2. render/subAquarium3d.mjs (this
//   gate): V01 the camera not mapped 1 | V02 no ceiling 1 | V03 the ceiling kept after the backdrop is off 1 | V04 always seaApi 1. sub-aquarium.html (render/seaPicker-selfcheck.mjs): H01 the
//   garden's frame on the sea's URL 2 | H02 the standard tank always 1 | H03 the garden not offered 1 | H04 the garden never tried 3. Restored, sha256 all identical.
//   2026-12-05 the depth patches (tools/ship/gardenPatch.mjs): G11 the tap made unhosted 3 | G12 bound as multisampled always 3 | G13 encoded unasked 3 |
//   G14 the grid's camera with the yaw for the pitch 3 | G15 the depth fields missing from the api 3. The tap itself: render/gardenDepth-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as G from "./gardenPatch.mjs";
import { VENDORED as ENTRIES } from "../../world/vendoredLicences.mjs";
import * as SS from "../../render/seaStyles.mjs";
import { seaCameraFromView } from "../../ui/seaFrame.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const read = (rel) => fs.readFileSync(path.join(ENG, G.DIR, rel), "utf8"), J = JSON.stringify;
const scriptOf = (html) => html.split("<script>")[1].split("</script>")[0];
const parses = (s) => { try { new Function(s); return true; } catch { return false; } };

console.log("gardenPatch-selfcheck -- the vendored Abyssal Garden and its hosted page\n");

console.log("1. THE VENDORED FILES");
section(() => {
    const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.relative(path.join(ENG, G.DIR), path.join(d, e.name)).split(path.sep).join("/")]));   // v4939: forward slashes on every platform -- the rig's verdict read source\\build.mjs against the pin's source/build.mjs
    const files = walk(path.join(ENG, G.DIR)).sort(), bad = Object.entries(G.PINS).filter(([f, h]) => !fs.existsSync(path.join(ENG, G.DIR, f)) || G.sha(fs.readFileSync(path.join(ENG, G.DIR, f))) !== h).map(([f]) => f);
    ok("!! *** every vendored file equals its pinned sha256 (upstream's bytes) ***", bad.length === 0 && Object.keys(G.PINS).length === 12, bad.join(", "));
    ok("!! and nothing else is under vendor/abyssal-garden but PROVENANCE.txt", J(files) === J([...Object.keys(G.PINS), "PROVENANCE.txt"].sort()), J(files.filter((f) => !(f in G.PINS))));
    const lic = read("LICENSE"), prov = read("PROVENANCE.txt");
    ok("!! the licence is MIT, Maksymilian Dendura's, and the register declares the directory MIT with its LICENSE", /^MIT License\n\nCopyright \(c\) 2026 Maksymilian Dendura/.test(lic) && lic.includes("WITHOUT WARRANTY OF ANY KIND") &&   // v4939: the grant sentence is no longer quoted here; LICENSE's exact bytes are its sha256 pin above, and quoting the clause made this gate count as a copy of the notice in copiedOutsideVendor's census
        ENTRIES.some((e) => e.path === "vendor/abyssal-garden" && e.spdx === "MIT" && e.file === "LICENSE"));
    ok("the provenance names the upstream, the commit, every vendored file and what was not checked", prov.includes("https://github.com/noniv/abyssal-garden") && prov.includes("a596354eff400d458bc2aeb9bdf5e0a9734b2bcf") &&
        ["LICENSE", "index.html", "source/build.mjs", "source/package.json", "source/template.html", "quality.js", "math.js", "shaders.js", "world.js", "main.js", "audio.js", "dev.js"].every((f) => prov.includes(f)) && prov.includes("NOT CHECKED"));
});

console.log("\n2. UPSTREAM'S BUILD");
section(() => {
    const b = read("source/build.mjs");
    ok("!! the vendored build joins the same six files in the same order, with the same wrapper and separator", b.includes("const FILES = ['quality.js', 'math.js', 'shaders.js', 'world.js', 'main.js', 'audio.js'];") &&
        J(G.FILES) === J(["quality.js", "math.js", "shaders.js", "world.js", "main.js", "audio.js"]) && b.includes(G.WRAP_SRC) && b.includes(".map((f) => readFileSync(path.join(here, 'src', f), 'utf8')).join('\\n');"));
    ok("!! its readable build is the template's /*SCRIPT*/ replaced by the wrapped script, and nothing else", b.includes("if (readable) {\n  html = tpl.replace('/*SCRIPT*/', () => wrap(js));\n}") && G.wrap("X") === eval(G.WRAP_SRC.replace(/^const wrap = /, "").replace(/;$/, ""))("X"));
    const up = G.buildHost(read, [], []);
    ok("!! buildHost with no patches is that readable build: the template with the wrapped joined script, and it parses", up === read("source/template.html").replace("/*SCRIPT*/", () => G.wrap(G.joined(read))) && parses(scriptOf(up)));
});

console.log("\n3. THE PATCHES");
section(() => {
    const js = G.joined(read), tpl = read("source/template.html"), n = (s, t) => s.split(t).length - 1;
    ok("!! each patch anchors in upstream's text exactly as often as it says (script and template)", G.PATCHES.every((p) => n(js, p.find) === p.count) && G.HEAD_PATCHES.every((p) => n(tpl, p.find) === p.count) && G.PATCHES.length === 9 && G.HEAD_PATCHES.length === 1);
    let threw = ""; try { G.applyPatches(js.replace("collide();\n  }\n  render();", "collide(); }\n  render();"), G.PATCHES); } catch (e) { threw = e.message; }
    ok("!! a moved anchor throws by name, and nothing is made", /patch "camera" anchors 0 times/.test(threw), threw);
    const html = G.buildHost(read), on = fs.readFileSync(path.join(ENG, G.HOST_PATH), "utf8");
    ok("!! *** garden-host.html is what the patches make of the vendored sources, to the byte, and its pinned hash ***", html === on && G.sha(on) === G.HOST_SHA256, G.sha(on).slice(0, 16));
    ok("!! the generated page parses, carries SweK's page metadata, and says it is generated", parses(scriptOf(on)) && /<meta name="demo:title" content="Garden host">/.test(on) && /<meta name="demo:category" content="graphics">/.test(on) && /GENERATED by `node tools\/ship\/takeGardenPatch\.mjs --write`: do not edit/.test(on));
    ok("the patches touch nothing else: removing their replacements from the page leaves upstream's readable build", G.PATCHES.reduce((s, p) => s.split(p.replace).join(p.find), scriptOf(on)) === scriptOf(G.buildHost(read, [], [])));
});

console.log("\n4. WHAT THE PATCHES DO (run on their own)");
section(() => {
    const api = G.PATCHES.find((p) => p.id === "api").replace.split("\n").filter((l) => l.startsWith("const GA"))[0];
    const mk = (search) => { const win = {}; const GA = new Function("location", "window", api + "\nreturn GA;")({ search }, win); return { GA, win }; };
    const a = mk(""), b = mk("?host");
    ok("!! without ?host there is no gardenApi; with it, window.gardenApi is { ready: false, camera: null, hosted: true, wantDepth: false, depth: null }", a.GA === null && !("gardenApi" in a.win) && b.GA === b.win.gardenApi && J(b.GA) === J({ ready: false, camera: null, hosted: true, wantDepth: false, depth: null }));
    const cam = G.PATCHES.find((p) => p.id === "camera").replace.split("\n").filter((l) => l.trim().startsWith("if (GA && GA.camera)"))[0];
    const run = (GA) => { const F = new Float64Array(32).fill(7); const r = new Function("GA", "F", "CX", "CY", "CZ", "YAW", "PIT", "VX", "VY", "VZ", "let TANH = 0.6;\n" + cam + "\nreturn TANH;")(GA, F, 0, 1, 2, 3, 4, 13, 14, 15); return { F: [...F], TANH: r }; };
    const none = run(null), unset = run({ camera: null }), deep = run({ camera: { x: 1, y: -20, z: 3, yaw: 0.5, pitch: -0.2, fovY: 50 * Math.PI / 180 } }), high = run({ camera: { x: 1, y: 30, z: 3, yaw: 0, pitch: 0, fovY: 0 } });
    ok("!! no host or no camera: upstream's camera and field of view untouched", none.F.every((v) => v === 7) && unset.F.every((v) => v === 7) && none.TANH === 0.6);
    ok("!! a host's camera replaces upstream's: position, yaw, pitch; the velocity zeroed; the field of view tan(fovY / 2)", J(deep.F.slice(0, 5)) === J([1, -20, 3, 0.5, -0.2]) && deep.F[13] === 0 && deep.F[14] === 0 && deep.F[15] === 0 &&
        Math.abs(deep.TANH - Math.tan(25 * Math.PI / 180)) < 1e-12 && deep.F[5] === 7);
    ok("!! held at or under upstream's ceiling, -1.2 m; a field of view of 0 leaves upstream's", high.F[1] === -1.2 && high.TANH === 0.6);
    const nm = G.PATCHES.find((p) => p.id === "no-menu").replace;
    // the depth patches (render/gardenDepth.mjs): the tap only when hosted, bound to the scene's depth target, encoded only when asked, and the grid handed over with the camera it was drawn with
    const tapLine = G.PATCHES.find((p) => p.id === "depth-tap").replace.split("\n").filter((l) => l.startsWith("const TAP"))[0];
    const imports = []; const mkTap = (GA) => new Function("GA", "device", "__imp", tapLine.replace("await import(", "__imp(") + "\nreturn TAP;")(GA, "DEV", (u) => { imports.push(u); return { makeDepthTap: (d) => ({ dev: d }) }; });
    const t0 = mkTap(null), t1 = mkTap({});
    ok("!! the tap is made only when hosted, on the garden's device, from /render/gardenDepth.mjs", t0 === null && t1 && t1.dev === "DEV" && J(imports) === J(["/render/gardenDepth.mjs"]) && /^const TAP = GA \? \(await import\('\/render\/gardenDepth\.mjs'\)\)\.makeDepthTap\(device\) : null;/.test(tapLine));
    const bindLine = G.PATCHES.find((p) => p.id === "depth-bind").replace.split("\n").filter((l) => l.trim().startsWith("if (TAP)"))[0];
    const bound = []; new Function("TAP", "vDp", "W", "H", "AA", bindLine)({ bind: (...a) => bound.push(a) }, "VDP", 640, 360, 4); new Function("TAP", "vDp", "W", "H", "AA", bindLine)({ bind: (...a) => bound.push(a) }, "VDP", 640, 360, 1); new Function("TAP", "vDp", "W", "H", "AA", bindLine)(null, "VDP", 640, 360, 4);
    ok("!! the tap is bound to the scene's depth target at the canvas size, multisampled exactly when anti-aliased", J(bound) === J([["VDP", 640, 360, true], ["VDP", 640, 360, false]]));
    const fr = G.PATCHES.find((p) => p.id === "depth-frame").replace;
    const frame = (GA, TAP) => { const F = new Float64Array(32); F[0] = 1; F[1] = -5; F[2] = 3; F[3] = 0.25; F[4] = -0.5; const log = []; new Function("GA", "TAP", "F", "CX", "CY", "CZ", "YAW", "PIT", "e", "submitList", "Q", fr)(GA, TAP, F, 0, 1, 2, 3, 4, { finish: () => "CMD", toString: () => "ENC" }, [null], { submit: () => log.push("submit") }); return log; };
    const mkT = (log) => ({ encode: (e) => log.push("encode " + e), collect: (cam, done) => { log.push("collect " + J(cam)); done("GRID"); } });
    const L1 = [], GA1 = { wantDepth: true }; const s1 = frame(GA1, { encode: (e) => L1.push("encode " + e), collect: (cam, done) => { L1.push("collect " + J(cam)); done("GRID"); } });
    const L2 = [], GA2 = { wantDepth: false }; frame(GA2, mkT(L2));
    ok("!! a frame encodes the tap only when the host asks, before the frame is finished, and hands the grid over with the camera it was drawn with", J(L1) === J(["encode ENC", 'collect {"x":1,"y":-5,"z":3,"yaw":0.25,"pitch":-0.5}']) && GA1.depth === "GRID" && s1.length === 1 && fr.indexOf("TAP.encode(e)") < fr.indexOf("e.finish()") && fr.indexOf("Q.submit") < fr.indexOf("TAP.collect") && J(L2) === J(['collect {"x":1,"y":-5,"z":3,"yaw":0.25,"pitch":-0.5}']) && J(frame(null, null)) === J(["submit"]));
    ok("!! hosted the page skips the menu (ui(false)) and says ready when its first frame is scheduled; alone it opens the menu as upstream", /^ui\(!GA\);/.test(nm) && /if \(GA\) GA\.ready = true;/.test(nm) && G.PATCHES.find((p) => p.id === "tanh").replace.startsWith("let TANH = 0.6;"));
});

console.log("\n5. NO NETWORK");
section(() => {
    const net = /\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource|import\s*\(|https?:\/\/(?!github\.com\/Noniv\/abyssal-garden|ko-fi\.com\/noniv|www\.w3\.org)/;
    const srcHits = G.FILES.concat("dev.js").filter((f) => net.test(read(`source/src/${f}`)));
    const page = scriptOf(fs.readFileSync(path.join(ENG, G.HOST_PATH), "utf8"));
    const TAPIMP = "import('/render/gardenDepth.mjs')", dmod = fs.readFileSync(path.join(ENG, "render/gardenDepth.mjs"), "utf8");
    // 2026-12-06 (v4939): and the origin and adapter patches' same-origin ui/webgpuProbe.mjs (twice: the absent-WebGPU branch and the adapter request), which makes none and imports nothing.
    const PROBEIMP = "import('/ui/webgpuProbe.mjs')", pmod = fs.readFileSync(path.join(ENG, "ui/webgpuProbe.mjs"), "utf8");
    // SABOTAGED 2026-12-06: `export const __s = () => fetch("/x");` appended to ui/webgpuProbe.mjs -> this row red (1 FAILED), restored.
    // the probe is read for request APIs only: its http(s) strings are the localhost and tunnel addresses it tells the reader to open, never requested by it.
    const REQ = /\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource|import\s*\(/;
    ok("!! the vendored sources and the generated page's script make no network request, but for the depth tap's one same-origin module (hosted only) and ui/webgpuProbe.mjs (the origin and adapter patches, twice), which make none", srcHits.length === 0 && page.split(TAPIMP).length === 2 && page.split(PROBEIMP).length === 3 && !net.test(page.split(TAPIMP).join("").split(PROBEIMP).join("")) && !net.test(dmod) && !/^\s*import\b/m.test(dmod) && !REQ.test(pmod) && !/^\s*import\b/m.test(pmod), J(srcHits));
});

console.log("\n6. THE AQUARIUM'S GARDEN");
section(() => {
    const g = SS.gardenBackdrop(500, 300), big = SS.gardenBackdrop(1500, 900);
    ok("!! the tank's middle is the garden's middle at half scale, the surfaces level (y offset 0), the camera's ceiling 2 m under the surface, the frame's handle gardenApi; a tank of no size refused",
        g.api === "gardenApi" && g.scale === 0.5 && J(g.offset) === J([-125, 0, -75]) && g.ceiling === -2 && J(big.offset) === J([-375, 0, -225]) && SS.GARDEN_HOST === "/garden-host.html?host" &&
        [[0, 300], [500, 0], [NaN, 3]].every(([l, w]) => { try { SS.gardenBackdrop(l, w); return false; } catch { return true; } }));
    const c = seaCameraFromView([250, -10, 150], [0, 0, -1], 50, g.scale, g.offset), e = seaCameraFromView([500, -20, 300], [1, 0, 0], 50, g.scale, g.offset);
    ok("!! through the page's camera mapping: the tank's middle at 10 m deep is the garden's (0, -5, 0) looking along -z (yaw 0); the far corner at 20 m is (125, -10, 75) looking along +x (yaw +90 degrees)",
        c.x === 0 && c.y === -5 && c.z === 0 && Math.abs(c.yaw) < 1e-12 && e.x === 125 && e.y === -10 && e.z === 75 && Math.abs(e.yaw - Math.PI / 2) < 1e-12 && Math.abs(c.fovY - 50 * Math.PI / 180) < 1e-12);
    ok("!! the garden is NOT among the surface seas (battleship3d's picker lists LABELS), and its label says whose it is and that it needs WebGPU", !(SS.GARDEN in SS.LABELS) && !SS.isStyle(SS.GARDEN) && /noniv, MIT/.test(SS.GARDEN_LABEL) && /WebGPU/.test(SS.GARDEN_LABEL));
    const v = fs.readFileSync(path.join(ENG, "render/subAquarium3d.mjs"), "utf8");
    ok("!! the 3D view reads the backdrop's handle by name, maps its camera with the scale and offset, and keeps its own camera under the ceiling only while a backdrop with one is on",
        /backdrop\.contentWindow\[bopts\.api\]/.test(v) && /camera\.fov, bopts\.scale, bopts\.offset\)/.test(v) && /bopts\.ceiling !== null \? Math\.min\(q\.pos\[1\], bopts\.ceiling\) : q\.pos\[1\]/.test(v) &&
        /ceiling: backdrop && Number\.isFinite\(opts\.ceiling\) \? opts\.ceiling : null/.test(v) && /api: opts\.api \|\| "seaApi", scale: opts\.scale \?\? 1/.test(v));
});

console.log(`\ngardenPatch-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
