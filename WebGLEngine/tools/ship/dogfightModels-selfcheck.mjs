// WebGLEngine/tools/ship/dogfightModels-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/dogfightModels-selfcheck.mjs      (~6.7-11 s: a real browser, software rendering)
//
// THE PAGE GATE OF THE AIRCRAFT MODEL SWAP on dogfight.html (docs/PLANE-GLB-MODEL-SWAP.md section 4; the numbers are render/planeModelsCore-selfcheck.mjs's, the dressing render/planeModels3d-selfcheck.mjs's).
// In headless Chromium through the engine's own origin, the page booted in an iframe with its model store emptied first, and every assignment made THROUGH THE FORM (render/planeModelsPanel.mjs):
//   1  BOOT      no page errors; the page's drawn hulls measure what planeModelsCore.HULLS says; nothing assigned: both aircraft drawn; the picker mounted and saying no model is in use
//   2  TRAINER   a synthetic .glb on the trainer through the form dresses both aircraft, the drawn parts hidden, the model fitted to the drawn length, A and B tinted apart; the model is a child of the group the pilot
//                and gunner windows hide; the attribution is shown; 'own colours' draws both in the model's own colour
//   3  THE FIGHT a fight flown to its end turns the destroyed or crashed aircraft's model HULL_DEAD, and a model made after the kill is dark too; a new fight is dressed at once and the old one's models released
//   4  THE JET   the jet has no model of its own (drawn); a DRACO .glb on the jet dresses it, fitted to the jet's drawn length inside its group's scale of 3
//   5  FAILURE   a url that does not load leaves the jets drawn and the picker says a load failed
//   6  CLEAR     Clear puts both kinds back to the drawn aircraft
// SKIPPED, and said (not a pass), on a machine with no browser.
// SABOTAGED 2026-11-29, each alone on a backup copy and restored (red rows by name): S1 a new fight not dressed 4 | S2 both sides given A's colour 1 | S3 the trainer named a jet 9 | S4 the page never marks the
//   dead 1 | S5 an old fight's models not released 1 | S6 the form's change not re-dressing 11 | S7 the host not given the dead material 1 | S8 the own-colours box not bound 1 | S9 Clear does not clear 1 | S10 the
//   attribution never shown 1 | S11 the status line never says a failure 1.
//   BEFORE THE PASS two rows were added because S4, S5 and S7 had nothing to reach them (a model made after the kill; the old fight's models released). FIRST PASS: S3 and S6 ended the in-page script on an
//   undressed aircraft and printed "did not boot", not a named row; the reads now answer no model, and both go red by name.
// FIRST RUN (the gate's own errors, fixed): the boxes were a turned aircraft's world box turned back (inflated: they are point by point in the group's frame now); 'own colours' expected 0.5, the .glb's LINEAR
//   grey (0.7354 in sRGB); the page's default duel ends on time with both flying, so the fight with a loss is searched for in a fixed order. AND THE SWAP BROKE tools/ship/dogfightPage-selfcheck.mjs on its first
//   wiring: a top-level await for the model modules let the iframe's load event fire before window.__dogfight existed, and the fight ran 5 ticks before that gate could hold it; the modules load without blocking now.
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

console.log("dogfightModels-selfcheck -- a downloaded aircraft on dogfight.html, in a real browser\n");
const skip = webgpuSkipReason(createRequire(import.meta.url));
if (skip) { console.log(`  SKIP  ${skip} -- *** NOT A PASS: the page rows are not graded on this machine ***`); process.exit(1); }

const plain = glbOf(new THREE.BoxGeometry(6, 1, 8)), dbox = new THREE.BoxGeometry(5, 0.8, 6);   // 6 long, 8 of span (z, Y-up): a span longer than the length
const draco = (await writeDracoGlb({ name: "jet", positions: dbox.attributes.position.array, indices: Uint32Array.from(dbox.index.array), normals: dbox.attributes.normal.array }, { quantization: { POSITION: 14, NORMAL: 10 } })).glb;
const SCRIPT = `async ({ plain, draco }) => {
    try { localStorage.removeItem("swek.planeModels.v1"); } catch (e) {}
    const f = document.createElement("iframe"); f.style.width = "1200px"; f.style.height = "800px"; f.src = "/dogfight.html"; document.body.appendChild(f);
    await new Promise((res) => { f.onload = res; });
    const win = f.contentWindow, doc = win.document, wait = (ms) => new Promise((res) => setTimeout(res, ms)), t0 = performance.now();
    while (performance.now() - t0 < 40000 && !(win.__dogfight && doc.getElementById("pm_assign"))) { globalThis.__swekStep = "waiting for window.__dogfight and the picker"; await wait(100); }
    if (!win.__dogfight) return { booted: false, reason: "window.__dogfight never appeared" };
    const D = win.__dogfight; await D.ready; D.hold(true);
    const M = D.models, PC = await import("/render/planeModelsCore.mjs"), sel = (id) => doc.getElementById(id), out = { booted: true, picker: !!sel("pm_assign"), hulls: PC.HULLS };
    const urlOf = (a) => win.URL.createObjectURL(new win.Blob([new Uint8Array(a)]));
    const form = (cls, url, extra = {}) => { sel("pm_class").value = cls; sel("pm_class").dispatchEvent(new win.Event("change")); sel("pm_url").value = url; sel("pm_licence").value = extra.licence ?? "CC0-1.0"; sel("pm_name").value = extra.name ?? ""; sel("pm_assign").click(); return sel("pm_msg").textContent; };
    const clear = (cls) => { sel("pm_class").value = cls; sel("pm_class").dispatchEvent(new win.Event("change")); sel("pm_clear").click(); };
    const status = () => M.meshes().map((m) => (m.userData.modelState ? m.userData.modelState.status : "none"));
    // a box in the group's OWN frame, point by point (the group is turned by the flight: a world box turned back would be inflated)
    const local = (g, list) => { g.updateMatrixWorld(true); const b = new win.THREE_Box3(), inv = g.matrixWorld.clone().invert(), v = new win.THREE_Vector3(), T = new win.THREE_Matrix4(); for (const m of list) { T.multiplyMatrices(inv, m.matrixWorld); const p = m.geometry.attributes.position; for (let k = 0; k < p.count; k++) b.expandByPoint(v.fromBufferAttribute(p, k).applyMatrix4(T)); } return { min: b.min.toArray(), max: b.max.toArray() }; };
    const THREE = await import("/vendor/three/three.module.js"); win.THREE_Box3 = THREE.Box3; win.THREE_Vector3 = THREE.Vector3; win.THREE_Matrix4 = THREE.Matrix4;
    const procHidden = (g) => g.children.filter((c) => c.name !== "planeModel").every((c) => !c.visible), procShown = (g) => g.children.every((c) => c.visible);
    const pmOf = (g) => g.userData.planeModel || null;   // an aircraft left undressed reads as no model, so the rows say so by name
    const colourOf = (g) => { if (!pmOf(g)) return null; const m = pmOf(g).meshes[0].material, c = m.color.getRGB({ r: 0, g: 0, b: 0 }, THREE.SRGBColorSpace); return [c.r, c.g, c.b].map((v) => +v.toFixed(4)); };
    const ask = async (read, good, ms) => { const end = performance.now() + ms; for (;;) { const v = read(); if (good(v) || performance.now() >= end) return v; await wait(20); } };   // asks again until it is so, or as long as the pause was
    const settle = async () => { await M.host.settled(); await wait(50); };
    await ask(() => [JSON.stringify(status()), sel("pm_attr").textContent], ([s, a]) => s === '["procedural","procedural"]' && /no model assigned/.test(a), 600);
    out.boot = { craft: D.craft(), status: status(), hull: local(M.meshes()[0], M.meshes()[0].userData.hull), attr: sel("pm_attr").textContent };

    out.trMsg = form("trainer", urlOf(plain), { name: "plain-plane" }); await settle(); await ask(() => [JSON.stringify(status()), sel("pm_attr").textContent], ([s, a]) => s === '["model","model"]' && !/no model assigned/.test(a), 600);
    const [a, b] = M.meshes();
    out.tr = { status: status(), hidden: [a, b].map(procHidden), box: pmOf(a) ? local(a, pmOf(a).meshes) : null, colA: colourOf(a), colB: colourOf(b), wrapParent: !!pmOf(a) && pmOf(a).wrap.parent === a, hullHas: !!pmOf(a) && pmOf(a).meshes.every((m) => a.userData.hull.includes(m)), attr: sel("pm_attr").textContent };
    sel("pm_keep").checked = true; sel("pm_keep").dispatchEvent(new win.Event("change"));
    out.keep = { colA: colourOf(M.meshes()[0]), colB: colourOf(M.meshes()[1]) };
    sel("pm_keep").checked = false; sel("pm_keep").dispatchEvent(new win.Event("change"));

    // a fight that ends with an aircraft down: the page's default duel (seed 3) ends on time with both flying, so the fights are searched in a fixed order and the first with a loss is the one read
    let st = null, tried = [];
    for (const kind of ["tail", "offset", "turning", "duel"]) { for (let seed = 1; seed <= 6; seed++) { D.newFight({ kind, seed }); D.step(5400); st = D.state(); tried.push(kind + " " + seed + ": " + st.crafts.map((c) => c.status).join("/")); if (st.crafts.some((c) => c.status !== "airborne")) break; } if (st.crafts.some((c) => c.status !== "airborne")) break; }
    out.fight = { tried: tried.slice(-3), over: st.over, done: st.done, crafts: st.crafts.map((c) => c.status), dead: M.meshes().map((m) => (pmOf(m) ? pmOf(m).meshes.every((x) => x.material === M.deadMaterial) : null)) };
    // a re-dress AFTER the kill (the box toggled makes new materials): the page marked the aircraft dead, so the new model is dark too
    sel("pm_keep").checked = true; sel("pm_keep").dispatchEvent(new win.Event("change"));
    out.redressDead = M.meshes().map((m, i) => (st.crafts[i] !== "airborne" && pmOf(m) ? pmOf(m).meshes.every((x) => x.material === M.deadMaterial) : null));
    sel("pm_keep").checked = false; sel("pm_keep").dispatchEvent(new win.Event("change"));
    const old = M.meshes().slice();
    D.newFight(); out.newFight = status(); out.released = old.map((m) => m.userData.planeModel === undefined && !m.parent);

    D.setCraft("jet"); await wait(100);
    out.jet0 = { craft: D.craft(), status: status(), hull: local(M.meshes()[0], M.meshes()[0].userData.hull) };
    out.jetMsg = form("jet", urlOf(draco), { name: "draco-jet" }); await settle();
    const j = M.meshes()[0];
    out.jet = { status: status(), scale: D.meshScale(0), box: j.userData.planeModel ? local(j, j.userData.planeModel.meshes) : null, name: j.userData.planeModel ? j.userData.planeModel.entry.name : "" };

    out.badMsg = form("jet", "/no/such/plane.glb"); await settle(); await ask(() => [M.meshes().every(procShown), sel("pm_warn").textContent], ([p, w]) => p && w.length > 0, 600);
    out.bad = { status: status(), shown: M.meshes().map(procShown), warn: sel("pm_warn").textContent };

    clear("jet"); await settle(); const jetCleared = status();
    D.setCraft("trainer"); await wait(100); const trBefore = status(); clear("trainer"); await settle(); await ask(() => [JSON.stringify(status()), sel("pm_attr").textContent], ([s, a]) => s === '["procedural","procedural"]' && /no model assigned/.test(a), 600);
    out.clear = { jet: jetCleared, trBefore, tr: status(), shown: M.meshes().map(procShown), attr: sel("pm_attr").textContent };
    return out;
}`;
const run = await runInEngineOrigin({ engineRoot: ENG, script: SCRIPT, args: { plain: Array.from(plain), draco: Array.from(draco) }, timeoutMs: 180000 });
const r = run.ok && run.result;
// the deliberately bad url answers 404; ui/demoChrome.js opens a WebSocket the gate's static server does not answer (on every page of the tree, not this swap's)
const errs = (run.pageErrors || []).filter((e) => !/status of 404|ERR_|net::|WebSocket connection to/.test(e));
if (!r || !r.booted) { console.log("  FAIL  the page did not boot, or the browser run threw: " + ((r && r.reason) || run.reason || "") + " " + (run.pageErrors || []).join(" | ").slice(0, 300)); process.exit(1); }
const sameBox = (x, h) => [0, 1, 2].every((i) => near(x.min[i], h.min[i]) && near(x.max[i], h.max[i]));
console.log("1. BOOT");
ok("!! the page boots with no errors and the picker mounted", errs.length === 0 && r.picker, errs.join(" | ").slice(0, 200));
ok("!! the page's drawn trainer and jet measure what planeModelsCore.HULLS says (in the group's own frame, the hull parts)", sameBox(r.boot.hull, r.hulls.trainer) && sameBox(r.jet0.hull, r.hulls.jet), J({ trainer: r.boot.hull, jet: r.jet0.hull }));
ok("!! nothing assigned: both aircraft drawn, and the picker says no model is in use", r.boot.craft === "trainer" && J(r.boot.status) === J(["procedural", "procedural"]) && /no model assigned/.test(r.boot.attr), J(r.boot));
console.log("\n2. TRAINER");
ok("!! a .glb on the trainer through the form dresses both aircraft with the drawn parts hidden", /assigned to trainer/.test(r.trMsg) && J(r.tr.status) === J(["model", "model"]) && r.tr.hidden.every(Boolean), J(r.tr.status));
ok("!! the model is fitted to the drawn trainer's length (9.05) though its span (8) is longer than its length (6), and is centred on the drawn hull", holds(() => near(r.tr.box.max[0] - r.tr.box.min[0], 9.05) && near(r.tr.box.max[1] - r.tr.box.min[1], 8 * 9.05 / 6) && near((r.tr.box.min[0] + r.tr.box.max[0]) / 2, (r.hulls.trainer.min[0] + r.hulls.trainer.max[0]) / 2)), J(r.tr.box));
ok("!! A and B are tinted apart (A toward teal: green over red; B toward orange: red over blue)", holds(() => r.tr.colA[1] > r.tr.colA[0] && r.tr.colB[0] > r.tr.colB[2] && J(r.tr.colA) !== J(r.tr.colB)), J([r.tr.colA, r.tr.colB]));
ok("!! the model is a child of the group the pilot and gunner windows hide, and its meshes are on userData.hull (the page's death list)", r.tr.wrapParent && r.tr.hullHas);
ok("!! the attribution names the model", /plain-plane by unknown -- licence: CC0-1.0/.test(r.tr.attr), r.tr.attr);
ok("!! 'own colours' draws both sides in the model's own grey (0.5 linear, as the .glb says it: 0.7354 in sRGB)", holds(() => J(r.keep.colA) === J(r.keep.colB) && r.keep.colA.every((v) => near(v, 0.7354, 2e-3))), J(r.keep));
console.log("\n3. THE FIGHT");
const deadIdx = r.fight.crafts.map((s, i) => (s !== "airborne" ? i : -1)).filter((i) => i >= 0);
ok("!! the fight flown to its end: every aircraft that is not airborne has its model HULL_DEAD, and every airborne one does not", r.fight.done && deadIdx.length > 0 && r.fight.crafts.every((s, i) => r.fight.dead[i] === (s !== "airborne")), J(r.fight));
ok("!! a model made AFTER the kill (the box toggled) is dark too: the page marks the aircraft dead and hands the host its dead material", deadIdx.every((i) => r.redressDead[i] === true), J(r.redressDead));
ok("!! a new fight's aircraft wear the model AT ONCE (no 'loading'), and the old fight's aircraft gave theirs up (released, out of the scene)", J(r.newFight) === J(["model", "model"]) && r.released.every(Boolean), J({ now: r.newFight, released: r.released }));
console.log("\n4. THE JET");
ok("!! the jet has no model of its own and no default: it is drawn", r.jet0.craft === "jet" && J(r.jet0.status) === J(["procedural", "procedural"]), J(r.jet0));
ok("!! a DRACO .glb on the jet through the form dresses both, fitted to the jet's drawn length (11.6952) inside the group's scale of 3", /assigned to jet/.test(r.jetMsg) && J(r.jet.status) === J(["model", "model"]) && r.jet.scale === 3 && r.jet.box && near(r.jet.box.max[0] - r.jet.box.min[0], 11.6952, 2e-3) && r.jet.name === "draco-jet", J(r.jet));
console.log("\n5. FAILURE");
ok("!! a url that does not load leaves the jets drawn (their parts shown) and the picker says a load failed", J(r.bad.status) === J(["failed", "failed"]) && r.bad.shown.every(Boolean) && /load failed/.test(r.bad.warn), J(r.bad));
console.log("\n6. CLEAR");
ok("!! Clear on the jet and the trainer puts both kinds back: drawn, their parts shown, and the picker says no model is in use", J(r.clear.jet) === J(["procedural", "procedural"]) && J(r.clear.trBefore) === J(["model", "model"]) && J(r.clear.tr) === J(["procedural", "procedural"]) && r.clear.shown.every(Boolean) && /no model assigned/.test(r.clear.attr), J(r.clear));
console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
// 2026-11-30 (wasmDoors) -- the verdict travels through exitCode, not process.exit(): this gate compiles wasm (the Draco encoder, building its test model) and a process.exit()
// after a compile is the teardown crash shape. Measured under the hook before (exit after wasm) and after; the two bail-outs above (SKIP, and the page not booting) stay and are counted in DOORS_AT_V4840.
process.exitCode = fails ? 1 : 0;
