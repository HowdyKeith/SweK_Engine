// WebGLEngine/tools/ship/bomberModels-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/bomberModels-selfcheck.mjs      (~9-13 s: a real browser, software rendering)
//
// THE PAGE GATE OF THE AIRCRAFT MODEL SWAP on bomber.html (docs/BOMBER-GLB-MODEL-SWAP.md section 4; the modules are the dogfight's, held by render/planeModelsCore-selfcheck.mjs and render/planeModels3d-selfcheck.mjs).
// In headless Chromium through the engine's own origin, the page booted in an iframe with its model store emptied first, and every assignment made THROUGH THE FORM (render/planeModelsPanel.mjs):
//   1  BOOT       no page errors; nothing assigned: the bomber and the three fighters drawn; the picker mounted with this page's classes and its own note
//   2  FIGHTERS   the page's own store key; a .glb on the fighters dresses every fighter (the bomber still drawn), each fitted to its drawn box (9.05 long) and tinted toward ITS OWN colour (no two fighters alike)
//   3  BOMBER     a DRACO .glb on the bomber dresses it with the AIRFRAME hidden and the turrets, nacelles and discs still shown, fitted to the bomber's drawn length
//   4  THE PARTS  over the model the turrets still turn, an engine shot out still goes ENGINE_DEAD (its disc stopped), and the hit spheres still show on request
//   5  THE FIGHT  a fighter destroyed in the fight has its model HULL_DEAD, and a model made after the kill is dark too; a new fight is dressed at once and the old fight's models released
//   6  FAILURE    a url that does not load leaves the fighters drawn and the picker says a load failed
//   7  CLEAR      Clear on both puts every aircraft back: drawn, the bomber's airframe shown again
// SKIPPED, and said (not a pass), on a machine with no browser.
// SABOTAGED 2026-11-29, each alone on a backup copy and restored (red rows by name): B1 a new fight not dressed 1 | B2 the bomber's turrets and engines hidden too 2 | B3 the bomber's nacelles hidden 2 | B5 every
//   fighter in the first colour 1 | B6 no class for the lookup 9 | B7 the page never marks the dead 1 | B8 an old fight's models not released 1 | B9 the host not given the dead material 1 | B10 the dogfight's store
//   key 1 | B11 the page's note not passed 1 | B12 the bomber class missing 4 | B13 the form's change not re-dressing 10.
//   B4 (the box measured again with a model on) went 0 red and is EQUIVALENT, not missed: the model is fitted to exactly the drawn x extent and centred on the drawn box, so the box of hull + model has the same x
//   extent and the same centre, and the fit (x extent and centre only) is the same. The guard saves a measurement; it is kept and said here.
//   BEFORE THE PASS two rows were added because B7, B9 and B10 had nothing to reach them (a model made after the kills; the page's own store key).
// FIRST RUN (fixed): nothing was dressed -- the host looked a model up by `kind`, which on this page is a measured box, not a class; `cls` was added to render/planeModels3d.mjs (its gate holds it). And a row of
//   this gate guessed the bomber's drawn length over 20 m; it is 14.28 at this fight's scale (the row asks for the bomber's own box, not the fighter's).
"use strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import * as THREE from "../../vendor/three/three.module.js";
import { runInEngineOrigin, webgpuSkipReason } from "./webgpuHarness.mjs";
import { writeDracoGlb } from "../export/dracoEncode.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };   // 2026-11-30 (assertionShape): a row's condition is EVALUATED where it is written, never a function handed to ok()
const J = JSON.stringify, near = (a, b, e = 1e-3) => Math.abs(a - b) < e;

function glbOf(geo) {   // a minimal .glb of one mesh (positions, normals, indices), as render/subModels3d-selfcheck.mjs writes it; Y-up, nose +X
    const pos = geo.attributes.position.array, nor = geo.attributes.normal.array, idx = Uint16Array.from(geo.index.array);
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < pos.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], pos[i + k]); mx[k] = Math.max(mx[k], pos[i + k]); }
    const bin = Buffer.concat([Buffer.from(pos.buffer, pos.byteOffset, pos.byteLength), Buffer.from(nor.buffer, nor.byteOffset, nor.byteLength), Buffer.from(idx.buffer, idx.byteOffset, idx.byteLength)]);
    const pad4 = (b, fill) => (b.length % 4 ? Buffer.concat([b, Buffer.alloc(4 - (b.length % 4), fill)]) : b);
    const json = { asset: { version: "2.0" }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }], meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, material: 0 }] }], materials: [{ pbrMetallicRoughness: { baseColorFactor: [0.5, 0.5, 0.5, 1] } }],
        accessors: [{ bufferView: 0, componentType: 5126, count: pos.length / 3, type: "VEC3", min: mn, max: mx }, { bufferView: 1, componentType: 5126, count: nor.length / 3, type: "VEC3" }, { bufferView: 2, componentType: 5123, count: idx.length, type: "SCALAR" }],
        bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: pos.byteLength }, { buffer: 0, byteOffset: pos.byteLength, byteLength: nor.byteLength }, { buffer: 0, byteOffset: pos.byteLength + nor.byteLength, byteLength: idx.byteLength }], buffers: [{ byteLength: bin.length }] };
    const jb = pad4(Buffer.from(JSON.stringify(json)), 0x20), bb = pad4(bin, 0), head = Buffer.alloc(12), jh = Buffer.alloc(8), bh = Buffer.alloc(8);
    head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + jb.length + 8 + bb.length, 8); jh.writeUInt32LE(jb.length, 0); jh.writeUInt32LE(0x4e4f534a, 4); bh.writeUInt32LE(bb.length, 0); bh.writeUInt32LE(0x004e4942, 4);
    return new Uint8Array(Buffer.concat([head, jh, jb, bh, bb]));
}

console.log("bomberModels-selfcheck -- a downloaded bomber and fighters on bomber.html, in a real browser\n");
const skip = webgpuSkipReason(createRequire(import.meta.url));
if (skip) { console.log(`  SKIP  ${skip} -- *** NOT A PASS: the page rows are not graded on this machine ***`); process.exit(1); }

const plain = glbOf(new THREE.BoxGeometry(6, 1, 8)), dbox = new THREE.BoxGeometry(20, 3, 30);
const draco = (await writeDracoGlb({ name: "bomber", positions: dbox.attributes.position.array, indices: Uint32Array.from(dbox.index.array), normals: dbox.attributes.normal.array }, { quantization: { POSITION: 14, NORMAL: 10 } })).glb;
const SCRIPT = `async ({ plain, draco }) => {
    try { localStorage.removeItem("swek.bomberModels.v1"); } catch (e) {}
    const f = document.createElement("iframe"); f.style.width = "1200px"; f.style.height = "800px"; f.src = "/bomber.html"; document.body.appendChild(f);
    await new Promise((res) => { f.onload = res; });
    const win = f.contentWindow, doc = win.document, wait = (ms) => new Promise((res) => setTimeout(res, ms)), t0 = performance.now();
    while (performance.now() - t0 < 40000 && !(win.__bomber && doc.getElementById("pm_assign"))) { globalThis.__swekStep = "waiting for window.__bomber and the picker"; await wait(100); }
    if (!win.__bomber) return { booted: false, reason: "window.__bomber never appeared" };
    const B = win.__bomber; await B.ready; B.hold(true);
    const M = B.models, sel = (id) => doc.getElementById(id), out = { booted: true, picker: !!sel("pm_assign") };
    const THREE = await import("/vendor/three/three.module.js"), H = await import("/render/planeModels3d.mjs");
    const urlOf = (a) => win.URL.createObjectURL(new win.Blob([new Uint8Array(a)]));
    const form = (cls, url, extra = {}) => { sel("pm_class").value = cls; sel("pm_class").dispatchEvent(new win.Event("change")); sel("pm_url").value = url; sel("pm_licence").value = extra.licence ?? "CC0-1.0"; sel("pm_name").value = extra.name ?? ""; sel("pm_assign").click(); return sel("pm_msg").textContent; };
    const clear = (cls) => { sel("pm_class").value = cls; sel("pm_class").dispatchEvent(new win.Event("change")); sel("pm_clear").click(); };
    const status = () => M.meshes().map((m) => (m.userData.modelState ? m.userData.modelState.status : "none"));
    const pmOf = (g) => g.userData.planeModel || null;   // an aircraft left undressed reads as no model, so the rows say so by name
    const lenOf = (g) => { if (!pmOf(g)) return null; const b = H.hullBoxOf(THREE, g, pmOf(g).meshes); return b.max[0] - b.min[0]; };
    const colourOf = (g) => { if (!pmOf(g)) return null; const c = pmOf(g).meshes[0].material.color.getRGB({ r: 0, g: 0, b: 0 }, THREE.SRGBColorSpace); return [c.r, c.g, c.b].map((v) => +v.toFixed(4)); };
    const settle = async () => { await M.host.settled(); await wait(50); };
    const bomberParts = (g) => { const u = g.userData, eng = new Set(u.engines.map((e) => e.nac)); return { airframe: u.hull.filter((h) => !eng.has(h) && !(pmOf(g) && pmOf(g).meshes.includes(h))), turrets: u.turrets.map((t) => t.grp), nacelles: u.engines.map((e) => e.nac), discs: u.engines.map((e) => e.disc) }; };
    await wait(600);
    out.boot = { status: status(), classes: [...sel("pm_class").options].map((o) => o.value), note: sel("pm_class").closest("div").parentElement.firstChild.textContent, attr: sel("pm_attr").textContent, kinds: M.meshes().map((m) => m.userData.kind) };

    out.fMsg = form("fighter", urlOf(plain), { name: "plain-fighter" }); await settle(); await wait(600);
    const fs = M.meshes().slice(1);
    out.keys = { bomber: !!localStorage.getItem("swek.bomberModels.v1") && /plain-fighter/.test(localStorage.getItem("swek.bomberModels.v1")), dogfight: /plain-fighter/.test(localStorage.getItem("swek.planeModels.v1") || "") };
    out.f = { status: status(), hidden: fs.map((g) => g.children.filter((c) => c.name !== "planeModel").every((c) => !c.visible)), lens: fs.map(lenOf), boxes: fs.map((g) => g.userData.hullBox && g.userData.hullBox.max[0] - g.userData.hullBox.min[0]), cols: fs.map(colourOf) };

    out.bMsg = form("bomber", urlOf(draco), { name: "draco-bomber" }); await settle(); await wait(600);
    const bg = M.meshes()[0], parts = bomberParts(bg);
    out.b = { status: status()[0], airframeHidden: parts.airframe.length > 0 && parts.airframe.every((h) => !h.visible), turrets: parts.turrets.every((t) => t.visible), nacelles: parts.nacelles.every((x) => x.visible), discs: parts.discs.every((x) => x.visible), len: lenOf(bg), drawn: bg.userData.hullBox.max[0] - bg.userData.hullBox.min[0], hullHas: !!pmOf(bg) && pmOf(bg).meshes.every((m) => bg.userData.hull.includes(m)) };

    const aim0 = [0, 1, 2, 3, 4].map((k) => B.turretAim(k).join()); B.step(90); out.turned = [0, 1, 2, 3, 4].filter((k) => B.turretAim(k).join() !== aim0[k]).length;
    B.shoot("engine 2 (inner left)", 12); B.step(8); out.engine = { shown: B.engineShown(), nacVisible: bomberParts(bg).nacelles.every((x) => x.visible), nacDead: bg.userData.engines[1].nac.material === M.engineDead };
    sel("spheres").checked = true; sel("spheres").dispatchEvent(new win.Event("change")); B.step(1); out.spheres = B.spheresShown(); sel("spheres").checked = false; sel("spheres").dispatchEvent(new win.Event("change")); B.step(1);

    B.newFight({ kind: "beam", seed: 7, fighters: 3, gunners: "regular", hand: "rule" });   // 2026-12-22 (the trainers' trim): seed 7 ends with one fighter shot down and two flying; the page's opening fight, seed 1, whose bomber this gate has shot at, now ends with every fighter flying
    B.step(7200); const st = B.state();
    out.fight = { crafts: st.crafts.map((c) => c.status), dead: M.meshes().map((m) => (pmOf(m) ? pmOf(m).meshes.every((x) => x.material === M.deadMaterial) : null)) };
    // a re-dress AFTER the kills (the box toggled makes new materials): the page marked them dead, so the new models are dark too
    sel("pm_keep").checked = true; sel("pm_keep").dispatchEvent(new win.Event("change"));
    out.redressDead = M.meshes().map((m, i) => (i > 0 && st.crafts[i] !== "airborne" && pmOf(m) ? pmOf(m).meshes.every((x) => x.material === M.deadMaterial) : null));
    sel("pm_keep").checked = false; sel("pm_keep").dispatchEvent(new win.Event("change"));
    const old = M.meshes().slice(); B.newFight({ kind: "beam", seed: 3, fighters: 3 }); out.newFight = status(); out.released = old.map((m) => !pmOf(m) && !m.parent);

    out.badMsg = form("fighter", "/no/such/fighter.glb"); await settle(); await wait(600);
    out.bad = { status: status(), shown: M.meshes().slice(1).map((g) => g.children.every((c) => c.visible)), warn: sel("pm_warn").textContent };

    clear("fighter"); clear("bomber"); await settle(); await wait(600);
    const b2 = M.meshes()[0];
    out.clear = { status: status(), airframe: bomberParts(b2).airframe.every((h) => h.visible), attr: sel("pm_attr").textContent };
    return out;
}`;
const run = await runInEngineOrigin({ engineRoot: ENG, script: SCRIPT, args: { plain: Array.from(plain), draco: Array.from(draco) }, timeoutMs: 240000 });
const r = run.ok && run.result;
// the deliberately bad url answers 404; ui/demoChrome.js opens a WebSocket the gate's static server does not answer (on every page of the tree, not this swap's)
const errs = (run.pageErrors || []).filter((e) => !/status of 404|ERR_|net::|WebSocket connection to/.test(e));
if (!r || !r.booted) { console.log("  FAIL  the page did not boot, or the browser run threw: " + ((r && r.reason) || run.reason || "") + " " + (run.pageErrors || []).join(" | ").slice(0, 300)); process.exit(1); }
const all = (a, v) => a.every((x) => x === v);
console.log("1. BOOT");
ok("!! the page boots with no errors and the picker mounted", errs.length === 0 && r.picker, errs.join(" | ").slice(0, 200));
ok("!! nothing assigned: the bomber and the three fighters are drawn; the picker offers this page's classes (bomber, fighter, default) and its own note (the bomber keeps its turrets and engines)", all(r.boot.status, "procedural") && J(r.boot.kinds) === J(["bomber", "fighter", "fighter", "fighter"]) && J(r.boot.classes) === J(["bomber", "fighter", "default"]) && /only the airframe is replaced/.test(r.boot.note) && /no model assigned/.test(r.boot.attr), J(r.boot.status));
console.log("\n2. FIGHTERS");
ok("!! a .glb on the fighters through the form dresses every fighter, the bomber still drawn, the fighters' drawn parts hidden", /assigned to the fighters/.test(r.fMsg) && r.f.status[0] === "procedural" && all(r.f.status.slice(1), "model") && r.f.hidden.every(Boolean), J(r.f.status));
ok("!! the page keeps its models under ITS OWN key (swek.bomberModels.v1), not the dogfight's", r.keys.bomber && !r.keys.dogfight, J(r.keys));
ok("!! each fighter is fitted to its drawn box, measured before the model (9.05 long, the dogfight trainer's)", holds(() => r.f.boxes.every((b) => near(b, 9.05)) && r.f.lens.every((l) => near(l, 9.05))), J({ boxes: r.f.boxes, lens: r.f.lens }));
ok("!! each fighter is tinted toward ITS OWN colour: no two alike", holds(() => new Set(r.f.cols.map((c) => J(c))).size === r.f.cols.length), J(r.f.cols));
console.log("\n3. BOMBER");
ok("!! a DRACO .glb on the bomber through the form dresses it with the AIRFRAME hidden and the turrets, nacelles and discs still shown", /assigned to the bomber/.test(r.bMsg) && r.b.status === "model" && r.b.airframeHidden && r.b.turrets && r.b.nacelles && r.b.discs && r.b.hullHas, J(r.b));
ok("!! the bomber's model is fitted to the bomber's OWN drawn length (its measured box, not the fighter's 9.05)", holds(() => near(r.b.len, r.b.drawn, 2e-3) && !near(r.b.drawn, 9.05, 0.5)), J([r.b.len, r.b.drawn]));
console.log("\n4. THE PARTS");
ok("!! over the model the turrets still turn (at least one of five moved in 3 s of fight)", r.turned >= 1, `${r.turned} of 5`);
ok("!! an engine shot out still goes ENGINE_DEAD over the model, its nacelle shown and its disc stopped", r.engine.nacDead && r.engine.nacVisible && r.engine.shown[1].out === true && r.engine.shown[1].disc === false, J(r.engine));
ok("!! the hit spheres still show on request", r.spheres.length > 0 && r.spheres.every(Boolean), `${r.spheres.length} spheres`);
console.log("\n5. THE FIGHT");
const downF = r.fight.crafts.map((s, i) => (i > 0 && s !== "airborne" ? i : -1)).filter((i) => i > 0);
ok("!! a fighter that is not airborne at the end has its model HULL_DEAD, and one still flying does not", downF.length > 0 && r.fight.crafts.every((s, i) => i === 0 || r.fight.dead[i] === (s !== "airborne")), J(r.fight));
ok("!! a model made AFTER the kills (the box toggled) is dark too: the page marks the dead and hands the host its dead material", downF.every((i) => r.redressDead[i] === true), J(r.redressDead));
ok("!! a new fight's aircraft wear the models AT ONCE, and the old fight's gave theirs up (released, out of the scene)", all(r.newFight, "model") && r.released.every(Boolean), J({ now: r.newFight, released: r.released }));
console.log("\n6. FAILURE");
ok("!! a url that does not load leaves the fighters drawn and the picker says a load failed", all(r.bad.status.slice(1), "failed") && r.bad.shown.every(Boolean) && /load failed/.test(r.bad.warn), J(r.bad));
console.log("\n7. CLEAR");
ok("!! Clear on both puts every aircraft back: drawn, the bomber's airframe shown again, and the picker says no model is in use", all(r.clear.status, "procedural") && r.clear.airframe && /no model assigned/.test(r.clear.attr), J(r.clear));
console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
// 2026-11-30 (wasmDoors) -- the verdict travels through exitCode, not process.exit(): this gate compiles wasm (the Draco encoder, building its test model) and a process.exit()
// after a compile is the teardown crash shape. Measured under the hook before (exit after wasm) and after; the two bail-outs above (SKIP, and the page not booting) stay and are counted in DOORS_AT_V4840.
process.exitCode = fails ? 1 : 0;
