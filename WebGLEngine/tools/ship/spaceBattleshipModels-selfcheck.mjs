// WebGLEngine/tools/ship/spaceBattleshipModels-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/spaceBattleshipModels-selfcheck.mjs      (~30 s: a real browser, software rendering)
//
// THE PAGE GATE OF THE SHIP MODEL SWAP AND ITS PARTS MAP on space-battleship.html (docs/SPACE-BATTLESHIP-GLB-MODEL-SWAP.md section 4; the rig is held by render/modelRigs-selfcheck.mjs and
// render/modelRig3d-selfcheck.mjs, the dressing by render/planeModels3d-selfcheck.mjs). In headless Chromium through the engine's own origin, the page booted in an iframe with its model store emptied first, every
// assignment made THROUGH THE FORM, and the model a SYNTHETIC .glb that carries the suggested rig's node names at its parts' places (the real file is not in the repository):
//   1  BOOT       no page errors; nothing assigned: every craft drawn; the picker shows the SUGGESTED model (its page as a link, its credit line) and its button fills the form with the rig's facing and the model's facts
//   1b KNOWN      a library holding the known download assigns it, rigged; no library or no file does nothing; an assigned class is kept; a cleared one is not assigned again (section 7)
//   2  DRESSED    the page's host has the capital budget, own colours and its own store key; the rigged model through the form dresses every capital ship: the airframe hidden, the drawn turrets, nacelles and the wave gun's charge still shown, fitted to the drawn airframe's length, and the parts
//                 map on (three turrets)
//   3  LIVE       over a fight the model's turrets turn with their seats (each yaw pivot's angle is its seat's yaw) and at least one has moved; the plume shows exactly while the page's own engine glow does
//   3b THE SHOTS  a young main round is drawn from its seat's model muzzle, one 0.6 s old on its true path, point-defence rounds never moved; the fight is the same fight with the model on as off (section 6)
//   4  DAMAGE     a main turret shot out goes PART_DEAD on the drawn turret AND on the model's
//   5  RIGID      a model with no parts map is dressed rigid and the picker says so
//   6  FIGHTERS   a .glb on the fighters dresses them; one shot down and dressed again is dark; a new fight is dressed at once and the old models released
//   7  CLEAR      Clear puts every craft back: drawn, the airframe shown, no rig left
// SKIPPED, and said (not a pass), on a machine with no browser.
// SABOTAGED 2026-11-30, each alone on a backup copy and restored (red rows by name): V1 the rig never applied 5 | V2 the rig never updated 3 | V3 a shot-out seat reported ok 1 | V4 no thrust to the plume 1 | V5 the
//   drawn turrets hidden too 1 | V6 the sub's budget 1 | V7 the suggestion's facing 0 1 | V8 the suggestion without its page 2 | V9 the span check on ships 1 | V10 no seats for the rig 3 | V11 the dogfight's store
//   key 1 | V12 the suggestion button leaves the class 9 | V13 an old fight's models not released 1 | V14 the page never marks the dead 1 | V15 own colours off 1.
//   BEFORE THE PASS four rows were added because V6, V11, V13, V14 and V15 had nothing to reach them (the host's budget, colours and key; a new fight; a fighter dressed after its kill). FIRST PASS: V10 ended the
//   in-page script on a rig with no turrets; the reads are safe now and it goes red by name.
// FIRST RUN (fixed): the rig never went on -- three.js's GLTFLoader sanitizes node names (render/modelRigs.mjs nodeKey now); and the late-death row searched without drawing, while the page marks the dead when it
//   draws (one drawn step now).
// KEITH'S REAL COPY (not a gate: the file is not in the repository), loaded once on this page in a headless browser on 2026-11-30: 913,297 triangles in 2.3 s, the parts map on all three turrets, each model turret's
//   yaw equal to its seat's after 150 ticks, the plume on, no page error; it raised the aircraft span warning, which is off for ships since.
// SECTION 6 OF THE NOTE (the model's turrets are the turrets; the shots leave the model's guns), sabotaged the same way: W1 the drawn main turrets left showing 1 | W2 the drawn main turrets not brought back 1 |
//   W3 the tracer lines at the true points 1 | W4 point defence counted as main 1 | W5 the muzzles not turned with the ship 3 | W6 the keeper given no muzzles 3.
//   BEFORE THE PASS a row was added: the gate read where the page COMPUTED a round should be drawn, not what the tracer lines draw (W3 would have passed). FIRST PASS: W2 went 0 red -- a new fight's fresh ships
//   hid it; the rigid row now asks that the same ship's drawn main turrets come back when the rigged model goes. FIRST RUN (the gate's own error): a row asked a one-tick-old round to be within 3 units of the
//   muzzle; a main shell flies about 20 units a tick, so the row asks for the exact rule (pos + offset x (1 - age / 0.6)) instead.
// KEITH'S REAL COPY again, 2026-11-30 (not a gate): the drawn main turrets hidden, the model's turned by their seats, a main-b round drawn from the model's muzzle one tick after it was fired; no warning, no error.
// SECTION 7 OF THE NOTE (a known download), sabotaged the same way: A1 the library never asked at boot 1 | A2 an assigned class overridden 1 | A3 a cleared model assigned again 1 | A4 the clearing never
//   remembered 1 | A5 the rig's facing not used 1 | A6 the picker's change not watched 1. BEFORE THE PASS a row was added (A1 had nothing to reach it: the gate calls autoKnown itself). FIRST PASS: all six were
//   "red" only because that new row's regex lost its backslashes inside the browser script's template string and the script did not parse; the row reads the request by `includes` now, and all six are red by name.
// WHEN TO ASK THE LIBRARY (section 7.3 as changed, 2026-11-30), sabotaged the same way: A1 the boot check never made 1 | A7 opening the picker does not ask 1 | A8 a library that answers never remembered 1 |
//   A9 the boot asks everywhere 1 | A10 the picker asks at every opening 1. None went 0 red. AFTER THE PASS the asking row went red 2 runs in 5 on a correct page: it counted requests from the
//   browser's resource log, which sometimes leaves out a repeat of the same url; it counts the page's fetch calls now (5 runs green; A7, A9, A10 re-run red below). THE CHANGE WAS FORCED BY A GATE: asking at every boot put a second 404 into tools/ship/battleshipPage-selfcheck.mjs's run
//   (it allows exactly one, the pilot file it asks for on purpose); that gate was not widened.
"use strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import * as THREE from "../../vendor/three/three.module.js";
import { runInEngineOrigin, webgpuSkipReason } from "./webgpuHarness.mjs";
import { RIGS } from "../../render/modelRigs.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };   // 2026-11-30 (assertionShape): a row's condition is EVALUATED where it is written, never a function handed to ok()
const J = JSON.stringify, near = (a, b, e = 1e-3) => Math.abs(a - b) < e, RIG = RIGS[0];

// a .glb of named nodes, each one mesh whose geometry is already in place (the node at the origin, as the real file's are): positions, normals, indices
function glbOfParts(parts) {
    const bins = [], accessors = [], bufferViews = [], meshes = [], nodes = []; let off = 0;
    const view = (buf) => { const b = Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength), pad = (4 - (b.length % 4)) % 4; bufferViews.push({ buffer: 0, byteOffset: off, byteLength: b.length }); bins.push(b, Buffer.alloc(pad)); off += b.length + pad; return bufferViews.length - 1; };
    parts.forEach(({ name, geo }, i) => {
        const pos = geo.attributes.position.array, nor = geo.attributes.normal.array, idx = Uint16Array.from(geo.index.array);
        const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity]; for (let k = 0; k < pos.length; k += 3) for (let a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], pos[k + a]); mx[a] = Math.max(mx[a], pos[k + a]); }
        accessors.push({ bufferView: view(pos), componentType: 5126, count: pos.length / 3, type: "VEC3", min: mn, max: mx }, { bufferView: view(nor), componentType: 5126, count: nor.length / 3, type: "VEC3" }, { bufferView: view(idx), componentType: 5123, count: idx.length, type: "SCALAR" });
        meshes.push({ primitives: [{ attributes: { POSITION: 3 * i, NORMAL: 3 * i + 1 }, indices: 3 * i + 2, material: 0 }] }); nodes.push({ name, mesh: i });
    });
    nodes.push({ name: "root", children: parts.map((_, i) => i) });
    const bin = Buffer.concat(bins), json = { asset: { version: "2.0" }, scene: 0, scenes: [{ nodes: [nodes.length - 1] }], nodes, meshes, materials: [{ pbrMetallicRoughness: { baseColorFactor: [0.6, 0.62, 0.66, 1] } }], accessors, bufferViews, buffers: [{ byteLength: bin.length }] };
    const pad4 = (b, fill) => (b.length % 4 ? Buffer.concat([b, Buffer.alloc(4 - (b.length % 4), fill)]) : b), jb = pad4(Buffer.from(JSON.stringify(json)), 0x20), bb = pad4(bin, 0), head = Buffer.alloc(12), jh = Buffer.alloc(8), bh = Buffer.alloc(8);
    head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + 8 + jb.length + 8 + bb.length, 8); jh.writeUInt32LE(jb.length, 0); jh.writeUInt32LE(0x4e4f534a, 4); bh.writeUInt32LE(bb.length, 0); bh.writeUInt32LE(0x004e4942, 4);
    return new Uint8Array(Buffer.concat([head, jh, jb, bh, bb]));
}
function rigged() {   // the suggested rig's names at the real file's places (Y up, the bow at -X), as render/modelRig3d-selfcheck.mjs builds it
    const parts = [], part = (name, size, at) => { const geo = new THREE.BoxGeometry(...size); geo.translate(...at); parts.push({ name, geo }); };
    part("hull", [32, 2, 4], [-2.8, 0, 0]);
    const tx = [-6.6, -3.6, 6.1], ty = [1.2, 1.7, 1.2], fore = [-1, -1, 1];
    RIG.turrets.forEach((t, i) => { part(t.body[0], [2.3, 0.75, 2.6], [tx[i], ty[i], 0]); for (const b of t.body.slice(1)) part(b, [0.05, 0.09, 2.4], [tx[i] + fore[i] * 0.4, ty[i] + 0.2, 0]); t.barrels.forEach((b, k) => part(b, [2.8, 0.2, 0.24], [tx[i] + fore[i] * 2.4, ty[i] + 0.15, (k - 1) * 0.33])); });
    part(RIG.exhaust[0], [3.2, 2.4, 2.2], [11.25, -1.6, 0]);
    return glbOfParts(parts);
}

console.log("spaceBattleshipModels-selfcheck -- a downloaded capital ship with a parts map on space-battleship.html, in a real browser\n");
const skip = webgpuSkipReason(createRequire(import.meta.url));
if (skip) { console.log(`  SKIP  ${skip} -- *** NOT A PASS: the page rows are not graded on this machine ***`); process.exit(1); }
const model = rigged(), plain = glbOfParts([{ name: "a-plain-box", geo: new THREE.BoxGeometry(30, 3, 5) }]);
const SCRIPT = `async ({ model, plain, rig }) => {
    try { localStorage.removeItem("swek.spaceModels.v1"); localStorage.removeItem("swek.spaceModels.autoDeclined"); localStorage.removeItem("swek.library.seen"); } catch (e) {}
    const f = document.createElement("iframe"); f.style.width = "1300px"; f.style.height = "820px"; f.src = "/space-battleship.html"; document.body.appendChild(f);
    await new Promise((res) => { f.onload = res; });
    const win = f.contentWindow, doc = win.document, wait = (ms) => new Promise((res) => setTimeout(res, ms)), t0 = performance.now();
    while (performance.now() - t0 < 60000 && !(win.__battleship && doc.getElementById("pm_assign"))) { globalThis.__swekStep = "waiting for window.__battleship and the picker"; await wait(100); }
    if (!win.__battleship) return { booted: false, reason: "window.__battleship never appeared" };
    const B = win.__battleship; await B.ready; B.hold(true);
    const M = B.models, sel = (id) => doc.getElementById(id), out = { booted: true, picker: !!sel("pm_assign") };
    const THREE = await import("/vendor/three/three.module.js"), H = await import("/render/planeModels3d.mjs");
    const urlOf = (a) => win.URL.createObjectURL(new win.Blob([new Uint8Array(a)]));
    const status = () => M.meshes().map((m) => (m.userData.modelState ? m.userData.modelState.status : "none"));
    const caps = () => M.meshes().filter((m) => m.userData.kind === "ship"), fighters = () => M.meshes().filter((m) => m.userData.kind === "fighter");
    const pmOf = (g) => g.userData.planeModel || null;
    const airframe = (g) => { const eng = new Set(g.userData.engines.map((e) => e.nac)), mine = pmOf(g) ? new Set(pmOf(g).meshes) : new Set(); return g.userData.hull.filter((h) => !eng.has(h) && !mine.has(h)); };
    const settle = async () => { await M.host.settled(); await wait(50); };
    const pick = (cls) => { sel("pm_class").value = cls; sel("pm_class").dispatchEvent(new win.Event("change")); };
    await wait(600);
    out.boot = { status: status(), caps: caps().length, link: (sel("pm_suggest_link_0") || {}).href || "", linkTarget: (sel("pm_suggest_link_0") || {}).target || "", credit: (sel("pm_suggest_credit_0") || {}).textContent || "", attr: sel("pm_attr").textContent };
    // section 7: a KNOWN download in the library (the list as the bridge's /assets/list?loose=1 gives it; the harness's static server has none, which is the first row)
    const known = [{ name: "SPACE_BATTLESHIP_YAMATO_2205.glb", url: urlOf(model) }];
    // the page's own requests for the library, counted at its fetch (the browser's resource log sometimes leaves out a repeat of the same url within the wait: a first run read 1 for 2)
    let asked = 0; const pageFetch = win.fetch; win.fetch = (u, ...a) => { if (String(u).includes("/assets/list?loose=1")) asked++; return pageFetch.call(win, u, ...a); };
    const asks = () => asked;
    const bootAsks = asks(), bootUnseen = M.bootCheck(); await wait(100); const afterUnseen = asks();
    sel("planeModels").open = true; await wait(300); const afterOpen = asks(); sel("planeModels").open = false; await wait(100); sel("planeModels").open = true; await wait(300); const afterReopen = asks(); sel("planeModels").open = false;
    localStorage.setItem(M.librarySeenKey, "1"); const bootSeen = M.bootCheck(); await wait(200); const afterSeen = asks(); localStorage.removeItem(M.librarySeenKey);
    win.fetch = pageFetch;
    out.auto = { asks: { bootAsks, bootUnseen, afterUnseen, afterOpen, afterReopen, bootSeen, afterSeen }, none: await M.autoKnown(), empty: await M.autoKnown([{ name: "other.glb", url: "/x.glb" }]) };
    const realFetch = win.fetch; win.fetch = async () => ({ ok: true, json: async () => ({ count: 0, assets: [] }) });   // a stand-in bridge that answers (empty)
    out.auto.answered = { r: await M.autoKnown(), seen: localStorage.getItem(M.librarySeenKey) }; win.fetch = realFetch; localStorage.removeItem(M.librarySeenKey);
    out.auto.found = await M.autoKnown(known); await settle(); await wait(200);
    out.auto.dressed = caps().map((g) => ({ st: g.userData.modelState && g.userData.modelState.status, rig: !!g.userData.rig })); out.auto.msg = sel("pm_msg").textContent; out.auto.entry = M.store.get("ship");
    out.auto.again = await M.autoKnown(known);
    pick("ship"); sel("pm_clear").click(); await settle();
    out.auto.declined = await M.autoKnown(known); out.auto.flag = localStorage.getItem(M.autoDeclinedKey); out.auto.after = caps().map((g) => g.userData.modelState && g.userData.modelState.status);
    localStorage.removeItem(M.autoDeclinedKey);
    pick("fighter"); sel("pm_suggest_fill_0").click();
    out.filled = { cls: sel("pm_class").value, yaw: sel("pm_yaw").value, up: sel("pm_up").value, name: sel("pm_name").value, author: sel("pm_author").value, licence: sel("pm_licence").value, source: sel("pm_source").value, msg: sel("pm_msg").textContent };

    sel("pm_url").value = urlOf(model); sel("pm_assign").click(); out.assignMsg = sel("pm_msg").textContent; await settle(); await wait(600);
    out.host = { budget: M.host.opts.budget, keep: M.host.opts.keepColours, key: /Yamato 2205/.test(localStorage.getItem("swek.spaceModels.v1") || ""), dogfightKey: /Yamato 2205/.test(localStorage.getItem("swek.planeModels.v1") || "") };
    const c0 = caps()[0];
    out.dressed = { status: status(), caps: caps().map((g) => ({ st: g.userData.modelState.status, rig: g.userData.rig ? g.userData.rig.turrets.length : 0, airframeHidden: airframe(g).every((h) => !h.visible), mainHidden: g.userData.turrets.filter((t, k) => /^main/.test(g.userData.ship.seats[k].id)).every((t) => !t.grp.visible), pdShown: g.userData.turrets.filter((t, k) => !/^main/.test(g.userData.ship.seats[k].id)).every((t) => t.grp.visible), nacelles: g.userData.engines.every((e) => e.nac.visible), charge: g.userData.charge.visible })),
        len: pmOf(c0) ? (() => { const b = H.hullBoxOf(THREE, c0, pmOf(c0).meshes); return b.max[0] - b.min[0]; })() : null, drawn: c0.userData.hullBox ? c0.userData.hullBox.max[0] - c0.userData.hullBox.min[0] : null, warn: sel("pm_warn").textContent, attr: sel("pm_attr").textContent };

    const yawOf = (q) => 2 * Math.atan2(q.z, q.w), seen = [];
    for (let k = 0; k < 8; k++) {
        B.step(30); const st = B.state(), cs = st.crafts.find((c) => c.kind === "capital"), rg = caps()[0].userData.rig;
        seen.push({ seat: ["main-a", "main-b", "main-c"].map((id) => cs.seats.find((s) => s.id === id).yaw), pivot: rg && rg.turrets.length === 3 ? rg.turrets.map((t) => yawOf(t.yaw.quaternion)) : null, plume: rg && rg.plume ? rg.plume.group.visible : null, glow: B.engineShown(0).some((e) => e.glow), live: cs.status });
    }
    out.live = seen;

    // section 6.3: the shots leave the MODEL'S guns. Step a tick at a time until a main round is young; read where it is drawn against its seat's model muzzle now
    let young = null, tries = 0;
    while (tries++ < 400 && !young) { B.step(1); young = M.drawnRounds().filter((d) => d.main && d.seat && d.drawn && d.age < 0.1).sort((a, b) => a.age - b.age)[0] || null; }
    const mz = young ? M.muzzles().find((m) => m.seat === young.seat) : null, dd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const birth = young ? young.pos.map((p, i) => p - young.vel[i] * young.age) : null, k = young ? Math.max(0, 1 - young.age / 0.6) : 0, expect = young && mz ? young.pos.map((p, i) => p + (mz.model[i] - birth[i]) * k) : null;
    out.shots = { found: !!young, age: young && young.age, offBy: expect ? dd(young.drawn, expect) : null, moved: young ? dd(young.drawn, young.pos) : null, birthToMount: birth && mz ? dd(birth, mz.mount) : null, birthToModel: birth && mz ? dd(birth, mz.model) : null };
    const starts = M.mainTracerStarts(), moved = M.drawnRounds().filter((d) => d.main && d.drawn);
    out.lines = { moved: moved.length, onLine: moved.filter((d) => starts.some((p) => dd(p, d.drawn) < 1e-4)).length, trueOnLine: moved.filter((d) => dd(d.drawn, d.pos) > 1e-3 && starts.some((p) => dd(p, d.pos) < 1e-4)).length };
    B.step(30); const later = M.drawnRounds();
    out.fade = { old: later.filter((d) => d.main && d.seat && d.age >= 0.6).map((d) => d.drawn && dd(d.drawn, d.pos)), pd: later.filter((d) => !d.main).map((d) => d.drawn), mainWithSeat: later.filter((d) => d.main && d.seat).length };
    // the SAME FIGHT with the model on as off: the page's own default fight, stepped the same, its tally to the bit
    B.newFight(); B.step(600, false); const on = JSON.stringify(B.tally());
    const was = M.store.get("ship"); M.store.clear("ship"); B.newFight(); B.step(600, false); const off = JSON.stringify(B.tally()); M.store.set("ship", was); M.redress(); await settle();
    B.newFight(); await settle();
    out.same = { on, off, rigged: caps().every((g) => !!g.userData.rig) };
    B.shoot("main turret A", 40); B.step(8);
    const cA = caps()[0];
    out.damage = { drawn: B.seatShown(0)[0].look, model: cA.userData.rig && cA.userData.rig.turrets[0] ? cA.userData.rig.turrets[0].meshes.every((m) => m.material === M.partDead || m.material === M.hullDead) : null, partsOut: B.state().crafts.find((c) => c.kind === "capital").partsOut };

    pick("ship"); sel("pm_url").value = urlOf(plain); sel("pm_name").value = "plain-box"; sel("pm_assign").click(); await settle(); await wait(600);
    out.rigid = { st: caps().map((g) => g.userData.modelState.status), rig: caps().map((g) => !!g.userData.rig), warn: sel("pm_warn").textContent, turrets: caps().every((g) => g.userData.turrets.every((t) => t.grp.visible)) };

    pick("fighter"); sel("pm_url").value = urlOf(plain); sel("pm_licence").value = "CC0-1.0"; sel("pm_assign").click(); await settle(); await wait(200);
    out.fighters = fighters().map((g) => g.userData.modelState ? g.userData.modelState.status : "none");
    // a fighter shot down, then a re-dress (the box toggled makes new materials): the page marked it dead, so its new model is dark too
    let st2 = B.state(), guard = 0; while (guard++ < 60 && !st2.crafts.some((c) => c.kind === "fighter" && c.status !== "flying") && !st2.done) { B.step(30, false); st2 = B.state(); }
    B.step(1);   // a DRAWN step: the page marks a craft dead when it draws (the search stepped without drawing)
    sel("pm_keep").checked = false; sel("pm_keep").dispatchEvent(new win.Event("change"));
    out.lateDead = st2.crafts.map((c, i) => (c.kind === "fighter" && c.status !== "flying" && pmOf(M.meshes()[i]) ? pmOf(M.meshes()[i]).meshes.every((x) => x.material === M.hullDead) : null)).filter((x) => x !== null);
    sel("pm_keep").checked = true; sel("pm_keep").dispatchEvent(new win.Event("change"));
    const old = M.meshes().slice(); B.newFight(); out.newFight = { status: status(), released: old.map((m) => !pmOf(m) && !m.parent), rig: caps().every((g) => !!g.userData.rig === false) };

    pick("ship"); sel("pm_clear").click(); pick("fighter"); sel("pm_clear").click(); await settle(); await wait(600);
    out.clear = { status: status(), airframe: caps().every((g) => airframe(g).every((h) => h.visible)), turrets: caps().every((g) => g.userData.turrets.every((t) => t.grp.visible)), rig: caps().some((g) => !!g.userData.rig), pivots: caps().some((g) => g.children.some((c) => /^rig/.test(c.name))), attr: sel("pm_attr").textContent };
    // the BOOT check, for real: the library marked as seen, the page RELOADED, its requests counted from its first moment
    localStorage.setItem("swek.library.seen", "1"); f.contentWindow.location.reload(); await wait(300);
    const t1 = performance.now(); while (performance.now() - t1 < 60000 && !(f.contentWindow.__battleship && f.contentWindow.document.getElementById("pm_assign"))) await wait(100);
    await wait(800); out.reload = { asked: f.contentWindow.performance.getEntriesByType("resource").filter((e) => e.name.includes("/assets/list?loose=1")).length };
    localStorage.removeItem("swek.library.seen");
    return out;
}`;
const run = await runInEngineOrigin({ engineRoot: ENG, script: SCRIPT, args: { model: Array.from(model), plain: Array.from(plain), rig: RIG.id }, timeoutMs: 300000 });
const r = run.ok && run.result;
// ui/demoChrome.js opens a WebSocket the gate's static server does not answer (on every page of the tree, not this swap's)
const errs = (run.pageErrors || []).filter((e) => !/status of 404|ERR_|net::|WebSocket connection to/.test(e));
if (!r || !r.booted) { console.log("  FAIL  the page did not boot, or the browser run threw: " + ((r && r.reason) || run.reason || "") + " " + (run.pageErrors || []).join(" | ").slice(0, 300)); process.exit(1); }
const all = (a, v) => a.every((x) => x === v);
console.log("1. BOOT");
ok("!! the page boots with no errors and the picker mounted", errs.length === 0 && r.picker, errs.join(" | ").slice(0, 200));
ok("!! nothing assigned: every craft drawn (at least one capital ship)", r.boot.caps >= 1 && all(r.boot.status, "procedural") && /no model assigned/.test(r.boot.attr), J(r.boot.status));
ok("!! the picker SUGGESTS the model: its Sketchfab page as a link opening apart, and its credit line word for word", r.boot.link === RIG.source && r.boot.linkTarget === "_blank" && r.boot.credit.includes(RIG.credit), J({ link: r.boot.link, credit: r.boot.credit.slice(0, 80) }));
ok("!! its button fills the form: the capital-ship class, the rig's facing (180) and up axis, the model's name, author, licence and source", r.filled.cls === "ship" && r.filled.yaw === "180" && r.filled.up === "y" && r.filled.name === RIG.title && r.filled.author === RIG.author && r.filled.licence === RIG.licence && r.filled.source === RIG.source && /pick the downloaded file/.test(r.filled.msg), J(r.filled));
console.log("\n1b. A KNOWN DOWNLOAD (section 7)");
ok("!! the page asks the library at boot ONLY where it answered before (no failed request on a server without the bridge), and when the user OPENS the picker (once a page)", holds(() => { const a = r.auto.asks; return a.bootAsks === 0 && a.bootUnseen === false && a.afterUnseen === 0 && a.afterOpen === 1 && a.afterReopen === 1 && a.bootSeen === true && a.afterSeen === 2; }), J(r.auto.asks));
ok("!! a library that ANSWERS is remembered (swek.library.seen), so later boots ask it", r.auto.answered.seen === "1" && /not in the library/.test(r.auto.answered.r.why), J(r.auto.answered));
ok("!! no library here (the harness's static server) and a library without the file: nothing is assigned, and says why", r.auto.none.done === false && /no library/.test(r.auto.none.why) && r.auto.empty.done === false && /not in the library/.test(r.auto.empty.why), J([r.auto.none, r.auto.empty]));
ok("!! a library holding the known file (in any letter case) assigns it to the capital ships, rigged, with the parts map's facing and the model's facts, and the picker says it was found", holds(() => r.auto.found.done && r.auto.dressed.every((d) => d.st === "model" && d.rig) && r.auto.entry.yaw === 180 && r.auto.entry.name === RIG.title && r.auto.entry.author === RIG.author && r.auto.entry.licence === RIG.licence && r.auto.entry.sourceUrl === RIG.source && /found Space Battleship Yamato 2205 in your model library/.test(r.auto.msg)), J(r.auto.dressed));
ok("!! an assigned class is not overridden, and once the user CLEARS it the page remembers and does not assign it again (the drawn ship is drawn)", r.auto.again.done === false && /already have a model/.test(r.auto.again.why) && r.auto.declined.done === false && /cleared it before/.test(r.auto.declined.why) && r.auto.flag === "1" && r.auto.after.every((x) => x === "procedural"), J([r.auto.again, r.auto.declined, r.auto.after]));
console.log("\n2. DRESSED");
ok("!! the rigged model through the form dresses every capital ship with the AIRFRAME hidden, the parts map on (three turrets) and the drawn MAIN turrets hidden (the model's are the turrets now), the point-defence mounts, nacelles and charge still shown", /assigned to the capital ships/.test(r.assignMsg) && r.dressed.caps.every((c) => c.st === "model" && c.rig === 3 && c.airframeHidden && c.mainHidden && c.pdShown && c.nacelles && c.charge), J(r.dressed.caps));
ok("!! a NARROW ship (4 wide, 32 long, as a battleship is) raises no span warning: that check is for aircraft", !/span/.test(r.dressed.warn), r.dressed.warn);
ok("!! the page hands its host the CAPITAL-SHIP budget and its own colours, and keeps its models under ITS OWN key (swek.spaceModels.v1)", r.host.budget && r.host.budget.ok === 1000000 && r.host.budget.warn === 2000000 && r.host.keep === true && r.host.key && !r.host.dogfightKey, J(r.host));
ok("!! it is fitted to the drawn airframe's length, and the attribution names the suggested model", holds(() => near(r.dressed.len, r.dressed.drawn, 2e-3) && r.dressed.drawn > 40 && r.dressed.attr.includes(`${RIG.title} by ${RIG.author} -- licence: ${RIG.licence}`)), J([r.dressed.len, r.dressed.drawn, r.dressed.attr.slice(0, 120)]));
console.log("\n3. LIVE");
ok("!! over the fight each model turret's yaw pivot turns by its seat's yaw (every sample, all three), and at least one has moved", holds(() => r.live.every((s) => s.pivot && s.pivot.every((p, k) => near(Math.atan2(Math.sin(p - s.seat[k]), Math.cos(p - s.seat[k])), 0, 1e-4))) && r.live.some((s) => s.seat.some((y) => Math.abs(y) > 0.01))), J(r.live.slice(-2)));
ok("!! the plume shows exactly while the page's own engine glow does (thrusting, flying, a pod running)", holds(() => r.live.every((s) => s.plume === s.glow) && r.live.some((s) => s.plume)), J(r.live.map((s) => [s.plume, s.glow])));
console.log("\n3b. THE SHOTS (section 6.3)");
ok("!! a young main round, born by its seat's FIGHT mount, is drawn as if born at the seat's MODEL muzzle: at pos + (model muzzle - birth point) x (1 - age / 0.6), within 1 unit (the muzzle turns a hair in a tick)", holds(() => r.shots.found && r.shots.birthToMount < 12 && r.shots.offBy < 1 && r.shots.moved > 1), J(r.shots));
ok("!! the MAIN TRACER LINES the page draws start at those drawn points, not at the rounds' true points", holds(() => r.lines.moved > 0 && r.lines.onLine === r.lines.moved && r.lines.trueOnLine === 0), J(r.lines));
ok("!! a main round 0.6 s old or more is drawn exactly on its true path, and point-defence rounds are never moved", holds(() => r.fade.old.length > 0 && r.fade.old.every((d) => d === 0) && r.fade.pd.every((d) => d === null) && r.fade.mainWithSeat > 0), J({ old: r.fade.old.slice(0, 5), pd: r.fade.pd.length }));
ok("!! THE FIGHT IS THE SAME FIGHT with the rigged model on as off: the page's default fight, 600 ticks, its tally to the bit", r.same.on === r.same.off && r.same.rigged, r.same.on.slice(0, 160));
console.log("\n4. DAMAGE");
ok("!! a main turret shot out goes PART_DEAD on the drawn turret AND on the model's", r.damage.drawn === "destroyed" && r.damage.model === true && r.damage.partsOut.includes("main turret A"), J(r.damage));
console.log("\n5. RIGID");
ok("!! a model with no parts map is dressed RIGID and the picker says so; the drawn main turrets the rigged model had hidden ON THE SAME SHIP are shown again", all(r.rigid.st, "model") && r.rigid.rig.every((x) => !x) && /no parts map matches/.test(r.rigid.warn) && r.rigid.turrets, J(r.rigid));
console.log("\n6. FIGHTERS");
ok("!! a .glb on the fighters dresses them", r.fighters.length > 0 && all(r.fighters, "model"), J(r.fighters));
ok("!! a fighter shot down and dressed again afterwards (the box toggled) is dark: the page marks the dead and hands the host its dead material", r.lateDead.length > 0 && r.lateDead.every(Boolean), J(r.lateDead));
ok("!! a new fight's craft wear their models AT ONCE (the plain box on the ships and the fighters), and the old fight's gave theirs up (released, out of the scene)", all(r.newFight.status, "model") && r.newFight.released.every(Boolean), J(r.newFight));
console.log("\n7. CLEAR");
ok("!! Clear puts every craft back: drawn, the airframe and the drawn main turrets shown, no rig and no pivot left, and the picker says no model is in use", all(r.clear.status, "procedural") && r.clear.airframe && r.clear.turrets && !r.clear.rig && !r.clear.pivots && /no model assigned/.test(r.clear.attr), J(r.clear));
console.log("\n8. THE BOOT, RELOADED");
ok("!! a page loaded where the library answered before asks it at boot, once, with nobody opening the picker", r.reload && r.reload.asked === 1, J(r.reload));
console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
