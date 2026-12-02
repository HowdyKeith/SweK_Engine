// WebGLEngine/tools/ship/battleship3dModels-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/battleship3dModels-selfcheck.mjs      (~15 s: a real browser, software rendering)
//
// THE PAGE GATE OF THE SHIP MODEL SWAP on battleship3d.html (docs/SHIP-GLB-MODEL-SWAP.md section 4; the numbers are render/shipModelsCore-selfcheck.mjs's, the cut render/shipModels3d-selfcheck.mjs's). In headless Chromium
// through the engine's own origin, the page booted in an iframe with its model store emptied first, and every assignment made THROUGH THE FORM (render/shipModelsPanel.mjs):
//   1  BOOT        no page errors; nothing assigned: all eight board ships and the four minis procedural; the picker is mounted and says no model is in use
//   2  ONE CLASS   a synthetic .glb assigned to BATTLESHIP dresses both fleets' battleships and the player's battleship mini, and nothing else; the frame's triangle count changes; the attribution is shown
//   3  DEFAULT     a DRACO-COMPRESSED .glb (tools/export/dracoEncode.mjs) on default dresses the other ships (every one 'model'); the battleships keep their own
//   4  THE GAME    the enemy's pieces are hidden while the enemy is hidden, and the page's reveal of one cell shows that cell's piece only; a hit on the player's ship tints that segment's pieces in the mini;
//                  a ship sunk amidships fades its pieces with it; a NEW GAME's ships wear the models at once (no 'loading')
//   5  FAILURE     a url that does not load leaves those ships procedural (their children visible) and the status line says a load failed
//   6  CLEAR       Clear on every class puts every ship back: all procedural, the triangles what they were at boot
//   7  THE KEYS    'r' typed in the form does not rotate the selected ship; 'r' on the page still does
// SKIPPED, and said (not a pass), on a machine with no browser.
// SABOTAGED 2026-11-29, each alone on a backup copy and restored (red rows by name): P1 the board ships never dressed 2 | P2 the minis never dressed 2 | P3 the form's change not re-dressing 9 | P4 the key guard
//   removed 1 | P5 the enemy fleet left out of the re-dress 5 | P6 the form drops the draft 1 | P7 Clear does not clear 1 | P8 the attribution never shown 1 | P9 the status line never says a failure 1.
//   FIRST PASS: P3 and P5 ended the in-page script on a null (an undressed ship's entry) and printed "the page did not boot", not a named row; the reads now answer no entry, and both go red by name.
// FIRST RUN (not a sabotage, the gate's own errors, fixed): the boot row counted ui/demoChrome.js's WebSocket errors (every page's, not this swap's); a row asserted MORE triangles with the model (the test box is
//   lighter than the hull it hides: the row asks for a change); the whole-frame triangle count moved run to run with the fish and the culling (the rows count the ships' own visible triangles); and the clear row
//   ran while the sunk ship's 3.6 s sink still held it in the scene (the gate waits it out).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import * as THREE from "../../vendor/three/three.module.js";
import { runInEngineOrigin, webgpuSkipReason } from "./webgpuHarness.mjs";
import { writeDracoGlb } from "../export/dracoEncode.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const J = JSON.stringify;

// a minimal .glb of one mesh (positions, normals, indices), as render/subModels3d-selfcheck.mjs writes it
function glbOf(geo) {
    const pos = geo.attributes.position.array, nor = geo.attributes.normal.array, idx = Uint16Array.from(geo.index.array);
    const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < pos.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], pos[i + k]); mx[k] = Math.max(mx[k], pos[i + k]); }
    const bin = Buffer.concat([Buffer.from(pos.buffer, pos.byteOffset, pos.byteLength), Buffer.from(nor.buffer, nor.byteOffset, nor.byteLength), Buffer.from(idx.buffer, idx.byteOffset, idx.byteLength)]);
    const pad4 = (b, fill) => (b.length % 4 ? Buffer.concat([b, Buffer.alloc(4 - (b.length % 4), fill)]) : b);
    const json = { asset: { version: "2.0" }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }], meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, material: 0 }] }], materials: [{ pbrMetallicRoughness: { baseColorFactor: [0.8, 0.3, 0.2, 1] } }],
        accessors: [{ bufferView: 0, componentType: 5126, count: pos.length / 3, type: "VEC3", min: mn, max: mx }, { bufferView: 1, componentType: 5126, count: nor.length / 3, type: "VEC3" }, { bufferView: 2, componentType: 5123, count: idx.length, type: "SCALAR" }],
        bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: pos.byteLength }, { buffer: 0, byteOffset: pos.byteLength, byteLength: nor.byteLength }, { buffer: 0, byteOffset: pos.byteLength + nor.byteLength, byteLength: idx.byteLength }], buffers: [{ byteLength: bin.length }] };
    const jb = pad4(Buffer.from(JSON.stringify(json)), 0x20), bb = pad4(bin, 0), head = Buffer.alloc(12), jh = Buffer.alloc(8), bh = Buffer.alloc(8);
    head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + jb.length + 8 + bb.length, 8); jh.writeUInt32LE(jb.length, 0); jh.writeUInt32LE(0x4e4f534a, 4); bh.writeUInt32LE(bb.length, 0); bh.writeUInt32LE(0x004e4942, 4);
    return new Uint8Array(Buffer.concat([head, jh, jb, bh, bb]));
}

console.log("battleship3dModels-selfcheck -- a downloaded ship on battleship3d.html, in a real browser\n");
const skip = webgpuSkipReason(createRequire(import.meta.url));
if (skip) { console.log(`  SKIP  ${skip} -- *** NOT A PASS: the page rows are not graded on this machine ***`); process.exit(1); }

const box = new THREE.BoxGeometry(10, 1.2, 1.6, 12, 1, 1), plain = glbOf(box);
const dbox = new THREE.BoxGeometry(8, 1, 1.4, 10, 1, 1), draco = (await writeDracoGlb({ name: "hull", positions: dbox.attributes.position.array, indices: Uint32Array.from(dbox.index.array), normals: dbox.attributes.normal.array }, { quantization: { POSITION: 14, NORMAL: 10 } })).glb;
const SCRIPT = `async ({ plain, draco }) => {
    try { localStorage.removeItem("swek.shipModels.v1"); } catch (e) {}
    globalThis.__swekStep = "booting battleship3d.html in an iframe";
    const f = document.createElement("iframe"); f.style.width = "1100px"; f.style.height = "760px"; f.src = "/battleship3d.html"; document.body.appendChild(f);
    await new Promise((res) => { f.onload = res; });
    const win = f.contentWindow, doc = win.document, wait = (ms) => new Promise((res) => setTimeout(res, ms)), t0 = performance.now();
    while (performance.now() - t0 < 30000 && !(win.__abyss && doc.getElementById("shm_assign"))) { globalThis.__swekStep = "waiting for window.__abyss and the picker"; await wait(100); }
    if (!win.__abyss) return { booted: false, reason: "window.__abyss never appeared: " + (doc.getElementById("shipModelsPanel") || {}).textContent };
    const A = win.__abyss, out = { booted: true, picker: !!doc.getElementById("shm_assign") };
    const urlOf = (a) => win.URL.createObjectURL(new win.Blob([new Uint8Array(a)])), sel = (id) => doc.getElementById(id);
    const form = (cls, url, extra = {}) => { sel("shm_class").value = cls; sel("shm_class").dispatchEvent(new win.Event("change")); sel("shm_url").value = url; sel("shm_licence").value = extra.licence ?? "CC0-1.0"; sel("shm_name").value = extra.name ?? ""; sel("shm_draft").value = String(extra.draft ?? 0); sel("shm_assign").click(); return sel("shm_msg").textContent; };
    const clear = (cls) => { sel("shm_class").value = cls; sel("shm_class").dispatchEvent(new win.Event("change")); sel("shm_clear").click(); };
    const board = () => [...A.playerFleet, ...A.enemyFleet], who = (s) => s.side + ":" + s.name;
    const statusOf = (grp) => (grp.userData.modelState ? grp.userData.modelState.status : "none");
    const states = () => ({ board: Object.fromEntries(board().map((s) => [who(s), statusOf(s.group)])), minis: Object.fromEntries(A.minis.map((m) => [m.ship.name, statusOf(m.grp)])) });
    const pieces = (grp) => { const p = []; grp.traverse((o) => { if (o.userData && o.userData.shipModelPiece) p.push(o); }); return p; };
    const procVisible = (s) => s.segMeshes.every((seg) => seg.children.filter((c) => !c.userData.shipModelPiece).every((c) => c.visible));
    // the triangles the SHIPS draw (every visible mesh under a visible chain): the renderer's whole-frame count moves with the fish and the culling, run to run
    const shown = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
    const shipTris = () => { let t = 0; for (const s of board()) s.group.traverse((o) => { if (o.isMesh && shown(o)) { const g = o.geometry; t += (g.index ? g.index.count : g.attributes.position.count) / 3; } }); return t; };
    const settle = async () => { await A.host.settled(); await wait(50); };
    sel("shm_status").textContent = ""; await wait(600);   // the panel's own timer rewrites the status line
    out.boot = { states: states(), attr: sel("shm_attr").textContent, status: sel("shm_status").textContent, tris: shipTris(), anyPiece: board().some((s) => pieces(s.group).length), shipCount: board().length, miniCount: A.minis.length };

    out.oneMsg = form("BATTLESHIP", urlOf(plain), { name: "plain-box" }); await settle();
    out.one = { states: states(), tris: shipTris(), attr: sel("shm_attr").textContent, bsPieces: board().filter((s) => s.name === "BATTLESHIP").map((s) => pieces(s.group).length), others: board().filter((s) => s.name !== "BATTLESHIP").map((s) => pieces(s.group).length) };

    out.defMsg = form("default", urlOf(draco), { name: "draco-box", draft: 0.2 }); await settle();
    const entryOf = (name) => { const m = A.enemyFleet.find((s) => s.name === name).group.userData.shipModel; return m ? m.entry : {}; };   // a ship left undressed reads as no entry, so the rows below say so by name
    out.def = { states: states(), bsUrl: entryOf("BATTLESHIP").name, carrierUrl: entryOf("CARRIER").name, draft: entryOf("CARRIER").draft };

    const eb = A.enemyFleet.find((s) => s.name === "BATTLESHIP"), segOp = (s) => s.segMeshes.map((seg) => [...new Set(pieces(seg).map((p) => p.material.opacity))]);
    out.hiddenBefore = A.enemyFleet.map((s) => pieces(s.group).every((p) => p.material.opacity === 0 && p.material.transparent));
    A.revealEnemySeg(eb, 1); out.reveal = segOp(eb);
    const pc = A.playerFleet.find((s) => s.name === "CRUISER"); pc.hits[0] = true; await wait(300);
    const mini = A.minis.find((m) => m.ship === pc); out.miniTint = mini.segMeshes.map((seg) => [...new Set(pieces(seg).map((p) => p.material.emissive ? p.material.emissive.getHex() : -1))]);
    const pb = A.playerFleet.find((s) => s.name === "BATTLESHIP"); pb.lastHitSeg = 1; A.sinkShip(pb, null); await wait(1500);
    out.sink = { opacities: pieces(pb.group).map((p) => p.material.opacity), maxOp: Math.max(...pieces(pb.group).map((p) => p.material.opacity)), halves: pb.group.children.length };
    await wait(2600);   // the sink runs 3.6 s and then takes the ship out of the scene: a new game before that leaves it drawn
    A.newGame(); out.newGame = states();

    out.badMsg = form("DESTROYER", "/no/such/ship.glb"); await settle(); await wait(600);
    out.bad = { states: states(), procVisible: board().filter((s) => s.name === "DESTROYER").map(procVisible), pieces: board().filter((s) => s.name === "DESTROYER").map((s) => pieces(s.group).length), warn: sel("shm_warn").textContent, status: sel("shm_status").textContent };

    for (const c of ["DESTROYER", "BATTLESHIP", "default"]) clear(c); await settle(); await wait(600);
    out.clear = { states: states(), tris: shipTris(), anyPiece: board().some((s) => pieces(s.group).length) || A.minis.some((m) => pieces(m.grp).length), procVisible: board().every(procVisible), attr: sel("shm_attr").textContent };

    A.select(3); const axis0 = A.playerFleet[3].axis;
    sel("shm_url").dispatchEvent(new win.KeyboardEvent("keydown", { key: "r", bubbles: true })); const axisTyped = A.playerFleet[3].axis;
    doc.body.dispatchEvent(new win.KeyboardEvent("keydown", { key: "r", bubbles: true })); const axisPage = A.playerFleet[3].axis;
    out.keys = { axis0, axisTyped, axisPage };
    return out;
}`;
const run = await runInEngineOrigin({ engineRoot: ENG, script: SCRIPT, args: { plain: Array.from(plain), draco: Array.from(draco) }, timeoutMs: 120000 });
const r = run.ok && run.result;
// the deliberately bad url answers 404; the fonts are remote; ui/demoChrome.js opens a WebSocket the gate's static server does not answer (on every page of the tree, not this swap's)
const errs = (run.pageErrors || []).filter((e) => !/status of 404|fonts\.g|ERR_|net::|WebSocket connection to/.test(e));
if (!r || !r.booted) { console.log("  FAIL  the page did not boot, or the browser run threw: " + ((r && r.reason) || run.reason || "") + " " + (run.pageErrors || []).join(" | ").slice(0, 300)); process.exit(1); }
const all = (o, v) => Object.values(o).every((x) => x === v);
console.log("1. BOOT");
ok("!! the page boots with no errors and the picker mounted", errs.length === 0 && r.picker, errs.join(" | ").slice(0, 200));
ok("!! nothing assigned: all eight board ships and the four minis are procedural, no piece anywhere, and the picker says no model is in use", r.boot.shipCount === 8 && r.boot.miniCount === 4 && all(r.boot.states.board, "procedural") && all(r.boot.states.minis, "procedural") && !r.boot.anyPiece && /no model assigned/.test(r.boot.attr), J(r.boot.states));
console.log("\n2. ONE CLASS");
ok("!! a .glb assigned to BATTLESHIP through the form dresses both fleets' battleships and the player's battleship mini, and nothing else", /assigned to battleship/.test(r.oneMsg) && r.one.states.board["you:BATTLESHIP"] === "model" && r.one.states.board["enemy:BATTLESHIP"] === "model" && r.one.states.minis.BATTLESHIP === "model"
    && Object.entries(r.one.states.board).filter(([k]) => !/BATTLESHIP/.test(k)).every(([, v]) => v === "procedural") && Object.entries(r.one.states.minis).filter(([k]) => k !== "BATTLESHIP").every(([, v]) => v === "procedural") && r.one.bsPieces.every((p) => p > 0) && r.one.others.every((p) => p === 0), J(r.one.states));
ok("!! the frame's triangles change with the model on (FEWER here: the test box is lighter than the drawn hull it hides), and the attribution names it", r.one.tris !== r.boot.tris && /plain-box by unknown -- licence: CC0-1.0/.test(r.one.attr), `${r.boot.tris} -> ${r.one.tris}`);
console.log("\n3. DEFAULT");
ok("!! a DRACO-compressed .glb on default dresses every other ship (all twelve 'model'), the battleships keep their own, and the draft is carried", all(r.def.states.board, "model") && all(r.def.states.minis, "model") && r.def.bsUrl === "plain-box" && r.def.carrierUrl === "draco-box" && r.def.draft === 0.2, J(r.def));
console.log("\n4. THE GAME");
ok("!! while the enemy is hidden every enemy piece is transparent at opacity 0", r.hiddenBefore.every(Boolean), J(r.hiddenBefore));
ok("!! the page's reveal of the enemy battleship's middle cell shows that cell's pieces and no other", J(r.reveal) === J([[0], [1], [0]]), J(r.reveal));
ok("!! a hit on the player's cruiser's bow cell tints that segment's pieces red in the mini (0x6a1414), the others not", r.miniTint[0].length === 1 && r.miniTint[0][0] === 0x6a1414 && r.miniTint.slice(1).every((s) => s.length === 1 && s[0] === 0), J(r.miniTint));
ok("!! a battleship sunk amidships breaks in two and fades its pieces with it", r.sink.halves >= 2 && r.sink.opacities.length > 0 && r.sink.maxOp < 1, J({ halves: r.sink.halves, maxOp: r.sink.maxOp }));
ok("!! a NEW GAME's ships wear the models AT ONCE (all twelve 'model', none 'loading', with no wait)", all(r.newGame.board, "model") && all(r.newGame.minis, "model"), J(r.newGame));
console.log("\n5. FAILURE");
ok("!! a url that does not load leaves both destroyers and the mini procedural (no piece, their children visible) and the picker says a load failed", r.bad.states.board["you:DESTROYER"] === "failed" && r.bad.states.board["enemy:DESTROYER"] === "failed" && r.bad.states.minis.DESTROYER === "failed" && r.bad.pieces.every((p) => p === 0) && r.bad.procVisible.every(Boolean) && /load failed/.test(r.bad.warn) && /failed/.test(r.bad.status), J(r.bad));
console.log("\n6. CLEAR");
ok("!! Clear on every class puts every ship back: all procedural, no piece, the drawn ships visible, the triangles what they were at boot, and the picker says so", all(r.clear.states.board, "procedural") && all(r.clear.states.minis, "procedural") && !r.clear.anyPiece && r.clear.procVisible && r.clear.tris === r.boot.tris && /no model assigned/.test(r.clear.attr), `${r.clear.tris} vs ${r.boot.tris}`);
console.log("\n7. THE KEYS");
ok("!! 'r' typed in the form does not rotate the selected ship; 'r' on the page still does", r.keys.axisTyped === r.keys.axis0 && r.keys.axisPage !== r.keys.axis0, J(r.keys));
console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
// 2026-11-30 (wasmDoors) -- the verdict travels through exitCode, not process.exit(): this gate compiles wasm (the Draco encoder, building its test model) and a process.exit()
// after a compile is the teardown crash shape. Measured under the hook before (exit after wasm) and after; the two bail-outs above (SKIP, and the page not booting) stay and are counted in DOORS_AT_V4840.
process.exitCode = fails ? 1 : 0;
