// WebGLEngine/tools/ship/atlantisPatch-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time).
//
// Run: node tools/ship/atlantisPatch-selfcheck.mjs      (sections 1-6 a second; section 7 boots bomber.html in a browser)
//
// THE GATE OF THE ATLANTIS LIFT (vendor/atlantis, tools/ship/atlantisPatch.mjs, atlantis-host.html, render/atlantisBackdrop.mjs).
//   1  THE VENDORED FILES       every one equal to its pinned sha256, nothing else under the directory but PROVENANCE.txt; the licence MIT and the author's
//   2  UPSTREAM'S BUILD         the vendored build.mjs joins the same files in the same order with the same wrapper, and its readable build is the template's
//                                /*SCRIPT*/ replaced: so buildHost with no patches IS upstream's readable build, and it parses
//   3  THE PATCHES              each anchors exactly as often as it says; the generated page is atlantis-host.html to the byte and its pinned hash; it parses
//   4  WHAT THE PATCHES DO      run on their own: without ?host no atlantisApi; with it, the host's camera replaces upstream's inside upstream's flight limits,
//                                the field of view set, the velocity zeroed; hosted the page skips the menu and says ready on its first frame
//   5  NO NETWORK               the vendored sources and the generated page make no network request
//   6  THE MAPPING AND SWITCH   Z-up to the city's Y-up; the camera handed over; the switch hides the fields, the sky and the fog for the main draw only
//   7  THE BOMBER PAGE          the scenery picker is there with fields the default; choosing Atlantis makes one frame behind the canvas on the host's URL, the
//                                main camera is handed to a ready city, and the fields are back for the windows after every draw
//
// SABOTAGE LOG (2026-12-05, each mutant in its own worktree; rows red): tools/ship/atlantisPatch.mjs -- P01 the api unhosted 3 | P02 no radius limit 3 |
//   P03 no floor 3 | P04 the velocity kept 3 | P05 the field of view as the whole angle 3 | P06 the menu hosted 3 | P07 never ready 3 | P08 a pin one digit off 1 |
//   P09 the order changed 3. render/atlantisBackdrop.mjs -- B01 north as +z 3 | B02 the field of view in radians 1 | B03 the sky kept 1 | B04 an opaque clear 1 |
//   B05 the fields kept 1 | B06 nothing restored 3 | B07 every field shown after 1 | B08 a frame per switch 2 | B09 the frame never hidden 3 | B10 a camera
//   for a city not ready 1. bomber.html -- M01 the main draw not bracketed 1 | M02 the frame after the canvas 1 | M03 the frame takes clicks 1 | M04 Atlantis the
//   default 1 | M05 the grid left out of the fields: 0 at first, so the fields list was put on the page's hook and checked (1 after).
// WHAT IS NOT CLAIMED: that the city has been seen behind the bomber. This sandbox's software WebGPU loses its device while the city is built (High
// and Low alike), as the Abyssal Garden's does, so section 7 stands a ready flag in for the city. Seeing it is the backlog row atlantis-seen-on-gpu.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as G from "./atlantisPatch.mjs";
import * as AB from "../../render/atlantisBackdrop.mjs";
import { VENDORED as ENTRIES } from "../../world/vendoredLicences.mjs";
import { forwardOfSeaCamera } from "../../ui/seaFrame.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
function ok(name, cond, detail = "") { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); if (!cond) fails++; }
function section(fn) { try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n").slice(1, 3).join(" | ")); } }
const read = (rel) => fs.readFileSync(path.join(ENG, G.DIR, rel), "utf8"), J = JSON.stringify;
const scriptOf = (html) => html.split("<script>")[1].split("</script>")[0];
const parses = (s) => { try { new Function(s); return true; } catch { return false; } };
const close = (a, b, e = 1e-9) => Math.abs(a - b) <= e;

console.log("atlantisPatch-selfcheck -- the vendored Atlantis, its hosted page and the bomber's scenery\n");

console.log("1. THE VENDORED FILES");
section(() => {
    const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.relative(path.join(ENG, G.DIR), path.join(d, e.name)).split(path.sep).join("/")]));   // v4939: forward slashes on every platform (gardenPatch's walk read backslashes on the rig)
    const files = walk(path.join(ENG, G.DIR)).sort(), bad = Object.entries(G.PINS).filter(([f, h]) => !fs.existsSync(path.join(ENG, G.DIR, f)) || G.sha(fs.readFileSync(path.join(ENG, G.DIR, f))) !== h).map(([f]) => f);
    ok("!! *** every vendored file equals its pinned sha256 (upstream's bytes) ***", bad.length === 0 && Object.keys(G.PINS).length === 20, bad.join(", "));
    ok("!! and nothing else is under vendor/atlantis but PROVENANCE.txt", J(files) === J([...Object.keys(G.PINS), "PROVENANCE.txt"].sort()), J(files.filter((f) => !(f in G.PINS))));
    const lic = read("LICENSE"), prov = read("PROVENANCE.txt");
    ok("!! the licence is MIT, Maksymilian Dendura's, and the register declares the directory MIT with its LICENSE", /^MIT License\n\nCopyright \(c\) 2026 Maksymilian Dendura/.test(lic) && lic.includes("WITHOUT WARRANTY OF ANY KIND") &&   // v4939: the grant sentence is no longer quoted here; LICENSE's exact bytes are its sha256 pin above, and quoting the clause made this gate count as a copy of the notice in copiedOutsideVendor's census
        ENTRIES.some((e) => e.path === "vendor/atlantis" && e.spdx === "MIT" && e.file === "LICENSE"));
    ok("the provenance names the upstream, the commit, every vendored file, what was not taken and what was not checked", prov.includes("https://github.com/noniv/atlantis") && prov.includes(G.COMMIT) &&
        ["LICENSE", "index.html", "source/build.mjs", "source/package.json", "source/template.html", "dev.js", ...G.FILES].every((f) => prov.includes(f)) && prov.includes("NOT TAKEN") && prov.includes("NOT CHECKED"));
});

console.log("\n2. UPSTREAM'S BUILD");
section(() => {
    const b = read("source/build.mjs");
    ok("!! the vendored build joins the same fourteen files in the same order, with the same wrapper and separator", b.includes("const FILES = [" + G.FILES.map((f) => `'${f}'`).join(", ") + "];") && G.FILES.length === 14 &&
        b.includes(G.WRAP_SRC) && b.includes("let js = FILES.map((f) => readFileSync(path.join(here, 'src', f), 'utf8')).join('\\n');"));
    ok("!! its readable build is the template's /*SCRIPT*/ replaced by the wrapped script, and nothing else", b.includes("if (readable) {\n  html = tpl.replace('/*SCRIPT*/', () => wrap(js));\n}") && G.wrap("X") === eval(G.WRAP_SRC.replace(/^const wrap = /, "").replace(/;$/, ""))("X"));
    const up = G.buildHost(read, [], []);
    ok("!! buildHost with no patches is that readable build, and it parses", up === read("source/template.html").replace("/*SCRIPT*/", () => G.wrap(G.joined(read))) && parses(scriptOf(up)));
});

console.log("\n3. THE PATCHES");
section(() => {
    const js = G.joined(read), tpl = read("source/template.html"), n = (s, t) => s.split(t).length - 1;
    ok("!! each patch anchors in upstream's text exactly as often as it says (script and template)", G.PATCHES.every((p) => n(js, p.find) === p.count) && G.HEAD_PATCHES.every((p) => n(tpl, p.find) === p.count) && G.PATCHES.length === 5 && G.HEAD_PATCHES.length === 1);
    let threw = ""; try { G.applyPatches(js.replace("  if (solid) { collide(", "  if (solid) {  collide("), G.PATCHES); } catch (e) { threw = e.message; }
    ok("!! a moved anchor throws by name, and nothing is made", /patch "camera" anchors 0 times/.test(threw), threw);
    const html = G.buildHost(read), on = fs.readFileSync(path.join(ENG, G.HOST_PATH), "utf8");
    ok("!! *** atlantis-host.html is what the patches make of the vendored sources, to the byte, and its pinned hash ***", html === on && G.sha(on) === G.HOST_SHA256, G.sha(on).slice(0, 16));
    ok("!! the generated page parses, carries SweK's page metadata, and says it is generated", parses(scriptOf(on)) && /<meta name="demo:title" content="Atlantis host">/.test(on) && /<meta name="demo:category" content="graphics">/.test(on) && /GENERATED by `node tools\/ship\/takeAtlantisPatch\.mjs --write`: do not edit/.test(on));
    ok("the patches touch nothing else: removing their replacements from the page leaves upstream's readable build", G.PATCHES.reduce((s, p) => s.split(p.replace).join(p.find), scriptOf(on)) === scriptOf(G.buildHost(read, [], [])));
});

console.log("\n4. WHAT THE PATCHES DO (run on their own)");
section(() => {
    const api = G.PATCHES.find((p) => p.id === "api").replace.split("\n").filter((l) => l.startsWith("const GA"))[0];
    const mk = (search) => { const win = {}; const GA = new Function("QP", "window", api + "\nreturn GA;")(new URLSearchParams(search), win); return { GA, win }; };
    const a = mk(""), b = mk("?host");
    ok("!! without ?host there is no atlantisApi; with it, window.atlantisApi is { ready: false, camera: null, hosted: true }", a.GA === null && !("atlantisApi" in a.win) && b.GA === b.win.atlantisApi && J(b.GA) === J({ ready: false, camera: null, hosted: true }));
    const cam = G.PATCHES.find((p) => p.id === "camera").replace.split("\n").filter((l) => l.trim().startsWith("if (GA && GA.camera)"))[0];
    const run = (GA) => { const F = new Float64Array(16).fill(7); const r = new Function("GA", "F", "CX", "CY", "CZ", "YAW", "PIT", "VX", "VY", "VZ", "let TANH = 0.6;\n" + cam + "\nreturn TANH;")(GA, F, 0, 1, 2, 3, 4, 5, 6, 7); return { F: [...F], TANH: r }; };
    const none = run(null), unset = run({ camera: null }), mid = run({ camera: { x: 100, y: 300, z: -50, yaw: 0.5, pitch: -0.2, fovY: 50 * Math.PI / 180 } });
    const far = run({ camera: { x: 8000, y: 9000, z: 6000, yaw: 0, pitch: 0, fovY: 0 } }), low = run({ camera: { x: 0, y: -40, z: 0, yaw: 0, pitch: 0, fovY: 3.5 } });
    ok("!! no host or no camera: upstream's camera and field of view untouched", none.F.every((v) => v === 7) && unset.F.every((v) => v === 7) && none.TANH === 0.6);
    ok("!! a host's camera replaces upstream's: position, yaw, pitch; the velocity zeroed; the field of view tan(fovY / 2)", J(mid.F.slice(0, 5)) === J([100, 300, -50, 0.5, -0.2]) && mid.F[5] === 0 && mid.F[6] === 0 && mid.F[7] === 0 &&
        close(mid.TANH, Math.tan(25 * Math.PI / 180), 1e-12) && mid.F[8] === 7);
    ok("!! held inside upstream's flight limits: 6 km from the centre (the bearing kept), 0.6 to 2500 m up; a field of view of 0 or 3.5 rad leaves upstream's", close(Math.hypot(far.F[0], far.F[2]), 6000, 1e-9) && close(far.F[0] / far.F[2], 8000 / 6000, 1e-12) && far.F[1] === 2500 && low.F[1] === 0.6 && far.TANH === 0.6 && low.TANH === 0.6 &&
        J(G.LIMITS) === J({ radius: 6000, low: 0.6, high: 2500 }) && /const rad = sqrt\(x \* x \+ z \* z\); if \(rad > 6000\)/.test(read("source/src/main.js")) && /y = y < 0\.6 \? 0\.6 : y > 2500 \? 2500 : y;/.test(read("source/src/main.js")));
    const nm = G.PATCHES.find((p) => p.id === "no-menu").replace;
    ok("!! hosted the page skips the menu (ui(false)) and says ready when its first frame is scheduled; alone it opens the menu as upstream", /^if \(!AUTO\) \{ ui\(!GA\);/.test(nm) && /if \(GA\) GA\.ready = true;/.test(nm) && G.PATCHES.find((p) => p.id === "tanh").replace.startsWith("let TANH = tan(30 * DEG);"));
});

console.log("\n5. NO NETWORK");
section(() => {
    const net = /\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource|import\s*\(|https?:\/\/(?!github\.com\/Noniv\/atlantis|ko-fi\.com\/noniv|www\.w3\.org)/;
    const srcHits = G.FILES.concat("dev.js").filter((f) => net.test(read(`source/src/${f}`)));
    const page = fs.readFileSync(path.join(ENG, G.HOST_PATH), "utf8");
    // 2026-12-06 (v4939): but for the origin patch's one same-origin ui/webgpuProbe.mjs (the absent-WebGPU branch only), which makes no request and imports nothing.
    const PROBEIMP = "import('/ui/webgpuProbe.mjs')", pmod = fs.readFileSync(path.join(ENG, "ui/webgpuProbe.mjs"), "utf8");
    // SABOTAGED 2026-12-06: `export const __s = () => fetch("/x");` appended to ui/webgpuProbe.mjs -> this row red (1 FAILED), restored.
    // the probe is read for request APIs only: its http(s) strings are the localhost and tunnel addresses it tells the reader to open, never requested by it.
    const REQ = /\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource|import\s*\(/;
    ok("!! the vendored sources and the generated page make no network request (its only links are upstream's own two, in the menu), but for the origin patch's one same-origin ui/webgpuProbe.mjs, which makes none", srcHits.length === 0 && scriptOf(page).split(PROBEIMP).length === 2 && !net.test(scriptOf(page).split(PROBEIMP).join("")) && !net.test(page.replace(scriptOf(page), "")) && !REQ.test(pmod) && !/^\s*import\b/m.test(pmod), J(srcHits));
});

console.log("\n6. THE MAPPING AND THE SWITCH");
section(() => {
    ok("!! Z-up to the city's Y-up: east stays east, up is up, north is -z", J(AB.cityFromZUp([1, 0, 0])) === J([1, 0, -0]) && J(AB.cityFromZUp([0, 0, 1])) === J([0, 1, -0]) && J(AB.cityFromZUp([0, 1, 0])) === J([0, 0, -1]));
    const c = AB.atlantisCamera([100, 200, 300], [100, 1200, 300], 51.6), d = AB.atlantisCamera([0, 0, 500], [1000, 0, 500 - 1000], 40);
    ok("!! a camera 300 m up looking north is at the city's (100, 300, -200) with yaw 0 and level; one looking east and 45 degrees down has yaw +90 and pitch -45; the field of view in radians",
        c.x === 100 && c.y === 300 && c.z === -200 && close(c.yaw, 0) && close(c.pitch, 0) && close(c.fovY, 51.6 * Math.PI / 180) && close(d.yaw, Math.PI / 2) && close(d.pitch, -Math.PI / 4));
    const f = forwardOfSeaCamera(d), want = AB.cityFromZUp([Math.SQRT1_2, 0, -Math.SQRT1_2]);
    ok("!! and the city looks the way the bomber's camera looks (its forward vector, rotated)", [0, 1, 2].every((i) => close(f[i], want[i], 1e-12)));
    // the switch, on stand-ins for the scene and the renderer
    const scene = { background: "SKY", fog: "FOG" }, objs = [{ visible: true }, { visible: false }, { visible: true }];
    let alpha = 1; const renderer = { getClearAlpha: () => alpha, setClearAlpha: (a) => { alpha = a; } };
    const api = { ready: true, camera: null }, made = [];
    const THREE = { Vector3: class { constructor() { this.v = [0, 0, 0]; } add(p) { this.v = this.v.map((x, i) => x + p.v[i]); return this; } toArray() { return [...this.v]; } } };
    const camera = { fov: 50, position: { v: [0, 0, 400], toArray() { return [...this.v]; } }, getWorldDirection(t) { t.v = [0, 1, 0]; return t; } };
    const sc = AB.atlantisScenery({ THREE, scene, renderer, fieldsObjects: objs, makeFrame: () => { const fr = { style: {}, contentWindow: { atlantisApi: api } }; made.push(fr); return fr; } });
    const off = [sc.kind(), sc.state(), sc.beforeMain(camera), sc.afterMain()];
    ok("!! fields by default: nothing is made, the main draw is left alone", J(off) === J(["fields", "off", false, false]) && made.length === 0 && scene.background === "SKY");
    sc.set("atlantis"); const k2 = sc.set("atlantis");
    ok("!! choosing Atlantis makes ONE frame on the host's URL and shows it", made.length === 1 && made[0].src === "/atlantis-host.html?host" && made[0].style.display === "" && k2 === "atlantis" && sc.state() === "live" && AB.ATLANTIS_HOST === "/atlantis-host.html?host");
    sc.beforeMain(camera);
    const during = { bg: scene.background, fog: scene.fog, alpha, vis: objs.map((o) => o.visible), cam: api.camera };
    sc.afterMain();
    ok("!! for the main draw: no sky, no fog, a transparent clear, every fields object hidden, and the city given the main camera", during.bg === null && during.fog === null && during.alpha === 0 && J(during.vis) === J([false, false, false]) &&
        during.cam && during.cam.x === 0 && during.cam.y === 400 && close(during.cam.yaw, 0) && close(during.cam.pitch, 0));
    ok("!! after it: the sky, the fog, the clear and each object's own visibility back (the hidden one stays hidden)", scene.background === "SKY" && scene.fog === "FOG" && alpha === 1 && J(objs.map((o) => o.visible)) === J([true, false, true]));
    api.ready = false; api.camera = null; sc.beforeMain(camera); sc.afterMain();
    ok("!! a city not ready is waiting and is not given a camera, but the main draw still clears for it", sc.state() === "waiting" && api.camera === null);
    sc.set("fields");
    ok("!! back to fields: the frame hidden (kept for the next time), the main draw left alone", made[0].style.display === "none" && made.length === 1 && sc.beforeMain(camera) === false && scene.background === "SKY");
});

console.log("\n7. THE BOMBER PAGE (in a browser)");
const run = await runInEngineOrigin({
    engineRoot: ENG, timeoutMs: 400000,
    script: `async () => {
        const f = document.createElement("iframe"); f.style.width = "1100px"; f.style.height = "760px"; f.src = "/bomber.html"; document.body.appendChild(f);
        await new Promise((res) => { f.onload = res; });
        const win = f.contentWindow, doc = win.document, wait = (ms) => new Promise((res) => setTimeout(res, ms));
        const t0 = performance.now(); while (performance.now() - t0 < 40000 && !win.__bomber) await wait(200);
        if (!win.__bomber) return { booted: false };
        const B = win.__bomber; await B.ready; B.hold(true);
        const sel = doc.getElementById("scenery"), out = { booted: true, options: [...sel.options].map((o) => o.value), value: sel.value, before: B.scenery(), frames0: doc.querySelectorAll("iframe").length };
        B.step(2); out.fieldsAfterStep = B.scenery().fieldsShown;
        sel.value = "atlantis"; sel.dispatchEvent(new win.Event("change"));
        const fr = doc.querySelector("iframe"), next = fr && fr.nextElementSibling;
        out.frame = { src: fr && fr.getAttribute("src"), before: !!next && next.tagName === "CANVAS" && next.style.position === "fixed" && next.style.inset === "0px", pe: fr && fr.style.pointerEvents };
        out.on = B.scenery();
        // the city cannot be drawn here: wait until the host page has started and given up (upstream reloads a level lower on a lost device, down to Low), then a ready flag stands in for it
        const t1 = performance.now(); let settled = 0;
        while (performance.now() - t1 < 120000) { await wait(500); let gaveUp = false; try { const w = fr.contentWindow; gaveUp = w.location.pathname === "/atlantis-host.html" && w.document.body && /\be\b/.test(w.document.body.className); } catch {} settled = gaveUp ? settled + 1 : 0; if (settled >= 6) break; }
        out.hostGaveUp = settled >= 6; fr.contentWindow.atlantisApi = { ready: true, camera: null };
        B.step(3);
        const mc = B.mainCamera(); out.cam = fr.contentWindow.atlantisApi.camera;   // both read in the same turn: a page frame between them moves the camera
        const AB = await import("/render/atlantisBackdrop.mjs"); out.want = AB.atlantisCamera(mc.pos, mc.look, 51.6); out.live = B.scenery();
        sel.value = "fields"; sel.dispatchEvent(new win.Event("change")); B.step(1); out.off = B.scenery(); out.frameShown = fr.style.display;
        return out;
    }`,
});
if (!run.ok || !run.result || !run.result.booted) ok("!! the harness booted bomber.html", false, String(run.reason || JSON.stringify(run.result)).slice(0, 300));
else {
    const r = run.result, d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
    ok("!! the scenery picker offers fields and Atlantis, fields chosen, no frame made", J(r.options) === J(["fields", "atlantis"]) && r.value === "fields" && r.before.kind === "fields" && r.before.frame === false && r.frames0 === 0 && r.fieldsAfterStep === true);
    ok("!! the fields Atlantis takes away are exactly the ground, the grid and the pylons", J(r.before.fields) === J(["ground", "grid", "pylons"]), J(r.before.fields));
    ok("!! choosing Atlantis makes one frame on the host's URL, BEFORE the canvas (so the canvas draws over it), that takes no clicks", r.frame.src === "/atlantis-host.html?host" && r.frame.before === true && r.frame.pe === "none" && r.on.kind === "atlantis" && r.on.frame === true);
    ok("!! with the city ready, it is given the main camera, mapped (the look direction, not the camera's own target lerp)", r.live.state === "live" && r.cam && d(r.cam, r.want) < 1e-6 && Math.abs(r.cam.fovY - r.want.fovY) < 1e-12, r.cam ? `${d(r.cam, r.want).toExponential(1)} m` : "no camera");
    ok("!! the fields are back for the windows after every draw, and choosing fields hides the frame", r.live.fieldsShown === true && r.off.kind === "fields" && r.off.fieldsShown === true && r.frameShown === "none");
}
const errs = (run.pageErrors || []).filter((e) => !/atlantis-host|A valid external Instance|No WebGPU|webgpu/i.test(e));
ok("!! no page errors in the bomber page (the city frame's own start-up failure here is held apart and reported)", errs.length === 0, errs.join(" | ").slice(0, 300));
if ((run.pageErrors || []).length > errs.length) console.log("  ----  held apart: " + (run.pageErrors || []).filter((e) => !errs.includes(e)).join(" | ").slice(0, 300));

console.log(`\natlantisPatch-selfcheck: ${fails === 0 ? "all checks pass" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);
