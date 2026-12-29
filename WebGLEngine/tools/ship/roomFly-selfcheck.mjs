// WebGLEngine/tools/ship/roomFly-selfcheck.mjs -- 2026-12-27 -- the gate for the fly on the walls of a scanned room (avatar-town.html): world/roomSurface.mjs, roomFly.mjs, roomFlyBody.mjs, roomFlyScene.mjs.
// Run: node tools/ship/roomFly-selfcheck.mjs (about 25 s; one headless page). The rooms are made here: smooth, rough by 3 cm, and as bare dots.
// NOT MEASURED: a real scan, which has bigger holes than these; and that it looks like a fly, which was looked at and not measured.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mapOf, surfaceOf, place, walk, ahead, carried, dot, plus } from "../../world/roomSurface.mjs";
import { FLY, newRoomFly, live, onWhat } from "../../world/roomFly.mjs";
import { bodyOf } from "../../world/roomFlyBody.mjs";
import { createFlyBrain } from "../../brain/townFlyBrain.mjs";
import { makeRig, pointOn } from "../../render/flyRealRig.mjs"; import { makePoser } from "../../render/flyRealPose.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify, r2 = (a) => a.map((x) => +x.toFixed(2)); let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const dice = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** 4 m by 3 m by 2.4 m seen from inside, and a chest 1 m by 0.6 m by 0.5 m in the middle. shelf: one sheet in the air in its place. */
function room({ rough = 0, dots = false, shelf = false } = {}) {
    const R = dice(5), v = [], f = [], quad = (o, a, b, n, m) => { const at = v.length / 3; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) for (let k = 0; k < 3; k++) v.push(o[k] + a[k] * i / n + b[k] * j / m + rough * (R() - 0.5)); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = at + j * (n + 1) + i; f.push(p, p + 1, p + n + 2, p, p + n + 2, p + n + 1); } };
    quad([-2, 0, -1.5], [0, 0, 3], [4, 0, 0], 30, 40); quad([-2, 0, -1.5], [4, 0, 0], [0, 2.4, 0], 40, 24); quad([2, 0, 1.5], [-4, 0, 0], [0, 2.4, 0], 40, 24); quad([-2, 0, 1.5], [0, 0, -3], [0, 2.4, 0], 30, 24); quad([2, 0, -1.5], [0, 0, 3], [0, 2.4, 0], 30, 24);
    if (shelf) quad([-0.5, 1, -0.3], [0, 0, 0.6], [1, 0, 0], 6, 10); else { quad([-0.5, 0.5, -0.3], [0, 0, 0.6], [1, 0, 0], 6, 10); quad([-0.5, 0, 0.3], [1, 0, 0], [0, 0.5, 0], 10, 5); quad([0.5, 0, -0.3], [-1, 0, 0], [0, 0.5, 0], 10, 5); quad([0.5, 0, 0.3], [0, 0, -0.6], [0, 0.5, 0], 6, 5); quad([-0.5, 0, -0.3], [0, 0, 0.6], [0, 0.5, 0], 6, 5); }
    if (!dots) return { positions: Float32Array.from(v), indices: Uint32Array.from(f) }; const P = []; for (let t = 0; t < f.length; t += 3) for (let q = 0; q < 12; q++) { let a = R(), b = R(); if (a + b > 1) { a = 1 - a; b = 1 - b; } for (let k = 0; k < 3; k++) P.push(v[3 * f[t] + k] * (1 - a - b) + v[3 * f[t + 1] + k] * a + v[3 * f[t + 2] + k] * b); } return { positions: Float32Array.from(P), indices: null };
}
const HERE = { x: 0, z: 0, turn: 0 }, on = async (soup, o = {}, at = HERE) => surfaceOf([{ map: await mapOf(soup, { cell: FLY.cell, ...o }), at }], { tall: FLY.tall });
const stand = (S, p, way) => { const q = S.feel(p); return place({ ...q, p: plus(q.at, q.up, S.tall) }, way); };
/** Walks and says what it passed: each up, and the largest turn of it in a step. */
function trek(S, b, far, step = 0.005) { const seen = []; let most = 0, gone = 0; while (gone < far) { const was = b.up; if (!walk(S, b, step)) break; gone += step; most = Math.max(most, Math.acos(Math.min(1, dot(was, b.up))) * 180 / Math.PI); const w = Math.abs(b.up[1]) > 0.95 ? "level" : Math.abs(b.up[1]) < 0.05 ? "wall" : ""; if (w && seen[seen.length - 1] !== w) seen.push(w); } return { seen: seen.join(">"), most, gone }; }

console.log("1. what it can stand on, and how it walks there");
const smooth = await on(room()), rough = await on(room({ rough: 0.03 })), dots = await on(room({ rough: 0.02, dots: true }));
for (const [name, S] of [["smooth", smooth], ["rough", rough], ["dots", dots]]) {
    const q = S.feel([1.2, 0.12, 0.9]), w = S.feel([1.9, 1.2, 0.2]); ok(`${name}: it finds the floor and the wall, and which way they face`, Math.abs(q.at[1]) < 0.012 && q.up[1] > 0.99 && Math.abs(w.at[0] - 2) < 0.012 && w.up[0] < -0.99, J([r2(q.at), r2(w.at)]));
    const b = stand(S, [1.2, 0.12, 0.9], [1, 0, 0]), a = trek(S, b, 2); ok(`!! ${name}: it walks over the floor and up the wall, without a jerk`, a.seen === "level>wall" && a.most < 5 && b.at[1] > 0.8 && b.ahead[1] > 0.99, J([a.seen, +a.most.toFixed(1), r2(b.at)]));
    const c = stand(S, [-1.2, 0.12, 0], [1, 0, 0]), d = trek(S, c, 3.4); ok(`!! ${name}: up the chest, over its top and down again, and on`, d.seen === "level>wall>level>wall>level" && d.most < 5 && Math.abs(c.at[1]) < 0.03 && c.at[0] > 1.2, J([d.seen, +d.most.toFixed(1), r2(c.at)]));
}
{
    const b = stand(smooth, [1.9, 1.2, 0.2], [0, 1, 0]), up = ahead(smooth, b, FLY.nose); const a = trek(smooth, b, 1.05), top = ahead(smooth, b, FLY.nose); ok("!! before the end of a wall it sees that nothing comes after", up.held > 0.95 && top.held < 0.5, J([+up.held.toFixed(2), +top.held.toFixed(2), r2(b.at)]));
    const s = await on(room({ shelf: true })), c = stand(s, [0, 1.12, 0], [1, 0, 0]), e = trek(s, c, 2); ok("!! a shelf that is one sheet has no underside: it does not go round the edge to where nothing is drawn", e.gone < 0.75 && c.up[1] > 0.1 && s.feel([0, 0.88, 0]) === null, J([+e.gone.toFixed(2), r2(c.at)]));
    ok("the backs of the walls are not there either", smooth.feel([2.12, 1.2, 0.2]) === null && dots.feel([2.12, 1.2, 0.2]) !== null);
    const d = await on(room(), { doors: [{ x: 2, z: 0, r: 0.6 }] }), w = stand(d, [1.9, 1.2, 1], [0, 0, -1]), g = trek(d, w, 2); ok("!! a doorway is a hole in the wall, and it stops at it", g.gone < 0.6 && w.at[2] > 0.4 && !!d.feel([2, 0.1, 0]) === true && smooth.feel([1.9, 1.2, 0]) !== null && d.feel([1.9, 1.2, 0]) === null, J([+g.gone.toFixed(2), r2(w.at)]));
    const t = await on(room(), {}, { x: 5, z: -3, turn: 35 }), { fromRoom } = await import("../../world/roomSolid.mjs"), [x, z] = fromRoom(1.2, 0.9, { x: 5, z: -3, turn: 35 }), [u, v] = fromRoom(1, 0, { x: 0, z: 0, turn: 35 }), k = stand(t, [x, 0.12, z], [u, 0, v]), m = trek(t, k, 2), plain = stand(smooth, [1.2, 0.12, 0.9], [1, 0, 0]); trek(smooth, plain, 2); const [px, pz] = fromRoom(plain.at[0], plain.at[2], { x: 5, z: -3, turn: 35 });
    ok("!! a room that was moved and turned in the house is walked the same", m.seen === "level>wall" && Math.hypot(k.at[0] - px, k.at[1] - plain.at[1], k.at[2] - pz) < 0.01, J([r2(k.at), r2([px, plain.at[1], pz])]));
    const n = carried([0, 1, 0], [1, 0, 0], [0, 1, 0]); ok("its way ahead is carried over an edge by the shortest turn", Math.hypot(n[0] + 1, n[1], n[2]) < 1e-9, J(r2(n)));
    const R = dice(3), all = Array.from({ length: 60 }, () => smooth.perch(R, { high: 0.9 })).filter(Boolean); ok("where it lands is in the room, on something, and no higher than asked", all.length > 40 && all.every((q) => q.at[1] <= 0.9 && Math.abs(q.at[0]) < 2.02 && Math.abs(q.at[2]) < 1.52 && q.held >= 0.8), String(all.length));
    ok("nothing to stand on: nowhere to land, and no error", surfaceOf([], { tall: 0.12 }).perch(R) === null && surfaceOf([], { tall: 0.12 }).feel([0, 0, 0]) === null);
}

console.log("2. what it does there");
const W8 = JSON.parse(fs.readFileSync(path.join(ENG, "brain/townFlyWeights.json"), "utf8")), brain = createFlyBrain(W8), dt = 1 / 60;
for (const [name, S, town] of [["rough", rough, 1], ["drawn at 60%", surfaceOf([{ map: await mapOf(room({ rough: 0.03 }), { cell: FLY.cell / 0.6 }), at: HERE }], { tall: FLY.tall / 0.6 }), 0.6]]) {
    const R = dice(11), f = newRoomFly(brain), high = 0.88 / town, t = {}, did = {}; let out = 0, top = 0, slow = 0, was = null; for (let i = 0; i < 60 * 420; i++) { const w = live(f, { surface: S, high, town, folk: [] }, dt, R); if (w) did[w] = (did[w] || 0) + 1; t[onWhat(f)] = (t[onWhat(f)] || 0) + dt; const b = f.body; if (f.trip) { was = null; continue; } top = Math.max(top, b.at[1] * town); if (Math.abs(b.at[0]) > 2.05 || Math.abs(b.at[2]) > 1.55 || b.at[1] < -0.05) out++; if (was) slow = Math.max(slow, Math.hypot(...plus(b.p, was, -1)) * town / dt); was = b.p; }
    ok(`!! ${name}: in seven minutes it never leaves the room, nor goes above where the walls are cut`, out === 0 && top < 0.98, J([out, +top.toFixed(2)])); ok(`${name}: it is on the walls most of the time, and flies now and then`, t.wall > 200 && t.floor > 10 && did.landed >= 5, J([Math.round(t.wall), Math.round(t.floor || 0), did]));
    ok(`${name}: on foot it goes at a walk, with no jump in it`, slow < 1.2, slow.toFixed(2) + " m/s");
}
// one that had gone by itself has met nobody
const meet = (v, tries = 24) => { const R = dice(17), at = []; let met = 0; for (let k = 0; k < tries; k++) { const f = newRoomFly(brain), S = { surface: smooth, high: 0.88, town: 1, folk: [] }; for (let i = 0; i < 60; i++) live(f, S, dt, R); if (f.trip) continue; let own = false; const a = 6.283 * R(), p = { n: 1, y: 0.85 }; for (let d = 6; d > 0.02; d -= v * dt) { if (f.trip) break; p.x = f.body.p[0] + Math.sin(a) * d; p.z = f.body.p[2] + Math.cos(a) * d; const w = live(f, { ...S, folk: [p] }, dt, R); if (w === "flew on") own = true; if (w === "jumped") { at.push(d); break; } } if (!own) met++; } return { met, n: at.length, mean: at.reduce((s, x) => s + x, 0) / Math.max(1, at.length) }; };
{
    const run = meet(5), creep = meet(0.55); ok("!! it flees from somebody who runs at it, from well off", run.met > 10 && run.n === run.met && run.mean > 1.5, J([run.met, run.n, +run.mean.toFixed(2)])); ok("!! and lets who creeps come close", creep.mean < 0.6, J([creep.met, creep.n, +creep.mean.toFixed(2)]));
    const R = dice(23), f = newRoomFly(brain), S = { surface: smooth, high: 2, town: 1, folk: [] }; for (let i = 0; i < 60 * 600 && !(f.body && !f.trip && f.body.at[1] > 1.5); i++) live(f, S, dt, R); const h = f.body.at[1], w = []; for (let i = 0; i < 240; i++) w.push(live(f, { ...S, high: 0.6 }, dt, R)); ok("!! the walls cut lower than where it sits, it goes lower", h > 1.5 && w.includes("went lower") && f.body.at[1] < 0.7, J([+h.toFixed(2), +f.body.at[1].toFixed(2)]));
    const same = (s) => { const g = newRoomFly(brain), D = dice(s); for (let i = 0; i < 1500; i++) live(g, { surface: smooth, high: 0.88, town: 1, folk: [] }, dt, D); return J([g.body.p, g.state]); }; ok("the same dice give the same life, and others another", same(9) === same(9) && same(9) !== same(10));
}

console.log("3. its body");
{
    const json = JSON.parse(fs.readFileSync(path.join(ENG, "vendor/flybody/fly.json"), "utf8")), bin = fs.readFileSync(path.join(ENG, "vendor/flybody/fly.bin")), f = bodyOf(json, bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length)), rig = makeRig(f.rig), poser = makePoser(rig), used = new Set(f.skin.bone), full = bodyOf(json, bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length), 1e-4);
    const span = (g) => { const lo = {}, hi = {}; g.bone.forEach((b, v) => { for (let k = 0; k < 3; k++) { const q = b + "." + k, x = g.position[3 * v + k]; lo[q] = Math.min(lo[q] ?? 9, x); hi[q] = Math.max(hi[q] ?? -9, x); } }); return { lo, hi }; }, A = span(f.skin), B = span(full.skin), off = Math.max(...Object.keys(B.lo).flatMap((q) => [Math.abs(A.lo[q] - B.lo[q]), Math.abs(A.hi[q] - B.hi[q])]));
    ok("!! it has a tenth of the triangles, every part of its body, and each at its size", f.skin.index.length / 3 < 32000 && full.skin.index.length > 5 * f.skin.index.length && used.size === new Set(full.skin.bone).size && off < 0.06, J([f.skin.index.length / 3, full.skin.index.length / 3, used.size, +off.toFixed(3)]));
    ok("no corner of it lies nowhere", [f.skin, ...f.wings.flatMap((w) => [w.film, w.veins])].every((g) => g.position.every(Number.isFinite) && g.normal.every(Number.isFinite) && g.index.every((i) => i < g.bone.length)));
    let low = 0; for (const s of ["rest", "walk", "groom", "freeze"]) for (let t = 0; t < 2; t += 0.13) { const p = poser.partsOf(poser.poseOf(s, t)).places, y = Object.values(rig.feet).map((q) => pointOn(p, q.body, q.point)[2]); low = Math.max(low, Math.abs(Math.min(...y))); } ok("its feet are on what it stands on", low < 0.03, low.toFixed(3) + " mm");
}

console.log("4. in the town");
const S0 = room(), obj = []; for (let i = 0; i < S0.positions.length; i += 3) obj.push(`v ${[0, 1, 2].map((k) => S0.positions[i + k].toFixed(4)).join(" ")} 0.6 0.75 0.7`); for (let t = 0; t < S0.indices.length; t += 3) obj.push(`f ${[0, 1, 2].map((k) => S0.indices[t + k] + 1).join(" ")}`);
const script = `async () => { const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, ms = 30000) => { const t = performance.now(); for (;;) { let v; try { v = f(); } catch (e) {} if (v) return v; if (performance.now() - t > ms) return null; await wait(30); } }, out = {};
    await new Promise((r) => { const q = indexedDB.deleteDatabase("swek.town.room"); q.onsuccess = q.onerror = r; }); const bad = [];
    const f = document.createElement("iframe"); f.style.cssText = "width:1000px;height:640px"; f.src = "/avatar-town.html"; document.body.appendChild(f); await new Promise((r) => f.onload = r); await until(() => f.contentDocument.body.dataset.town); const w = f.contentWindow, d = w.document, D = d.body.dataset, T = w.town, S = T.scanned(), was = w.console.error; w.console.error = (...a) => { bad.push(String(a[0]).slice(0, 200)); was.apply(w.console, a); };
    out.before = [D.roomFly || "", !!S.fly.parts]; await S.use("room.obj", new TextEncoder().encode(${J(obj.join("\n"))}).buffer, {}); await until(() => S.fly.at); w.requestAnimationFrame = () => 0; await wait(100); const B = S.fly, F = S.frame(); out.came = [D.roomFly, B.why, B.at, F]; const run = (n, folk = []) => { const all = []; for (let i = 0; i < n; i++) { const q = S.step(1 / 30, folk); if (q) all.push(q); } return all; };
    // what it is on, in the town: the wall it says, and its feet go as far as it does
    let off = 0, slip = 0, legs = 0, went = 0, seen = new Set(), last = null; for (let i = 0; i < 9000; i++) { S.step(1 / 30, []); const a = B.at, q = B.fly; seen.add(q.state); if (q.trip) { last = null; continue; } const x = Math.abs(a.x - F.x), z = Math.abs(a.z - F.z); if (x > 2.08 || z > 1.58 || a.y > ${0.4} + 1.35) off++; if (B.on === "wall") off += Math.min(Math.abs(x - 2), Math.abs(z - 1.5), Math.abs(x - 0.5), Math.abs(z - 0.3)) > 0.1 / Math.max(...q.body.up.map(Math.abs)) ? 1 : 0;   // within a hand of one; 2026-12-28: in a corner it leans off two at once and is that much farther from either, which failed one run in seven
        if (q.state === "walk" && Math.max(...q.body.up.map(Math.abs)) > 0.9999 && last && last.state === "walk") { const m = Math.hypot(a.x - last.x, a.y - last.y, a.z - last.z), s = last.slide; if (!q.stuck) { went += m; legs += last.by; } } last = { ...a, state: q.state, by: last ? (B.pose.slide - last.slide) * 0.11 : 0, slide: B.pose.slide }; }
    out.life = [off, [...seen].sort(), +went.toFixed(2), +legs.toFixed(2)];
    // drawn: shown and not shown are different pictures there
    for (let i = 0; i < 3000 && !(B.on === "wall" && B.fly.state !== "freeze"); i++) S.step(1 / 30, []); const c = T.cam.clone(), R = B.root, n = R.position.clone().set(0, 1, 0).applyQuaternion(R.quaternion), eye = R.position.clone().addScaledVector(n, 0.9); eye.y += 0.3; c.clearViewOffset(); c.fov = 40; c.updateProjectionMatrix(); c.position.copy(eye); c.lookAt(R.position); c.updateMatrixWorld(true);
    const look = () => { T.renderer.render(R.parent, c); const s = T.renderer.domElement, k = document.createElement("canvas"); k.width = 250; k.height = 160; const g = k.getContext("2d"); g.drawImage(s, 0, 0, 250, 160); return g.getImageData(0, 0, 250, 160).data; }, differ = (a, b) => { let m = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) m++; return m; };
    const one = look(); S.veil(true); out.veiled = [R.visible]; const none = look(); S.step(1 / 30, []); out.veiled.push(R.visible); S.veil(false); S.step(1 / 30, []); out.back = R.visible; R.visible = false; const bare = look(); R.visible = true; out.drawn = [differ(one, bare), differ(look(), bare)]; void none;
    // somebody comes; the hint; the house moves with it; the tick
    const m = B.at; out.hint = [S.hint(m.x + 0.5, m.z), S.hint(m.x + 5, m.z)]; for (let go = 0; go < 4 && !(out.fled && out.fled[0].includes("jumped")) && !(out.fled && !out.fled[0].includes("flew on")); go++) { /* 2026-12-28: one that had just gone off by itself was not put to it, so again */ const p = { n: "me", x: 0, z: 0 }, did = []; for (let i = 0; i < 900 && B.fly.trip; i++) S.step(1 / 30, []); const a = B.at; for (let q = 6; q > 0.3 && !did.includes("jumped"); q -= 5 / 30) { p.x = a.x + q; p.z = a.z; const r = S.step(1 / 30, [p]); if (r) did.push(r); } out.fled = [did, B.on, B.fly.state]; }
    for (let i = 0; i < 900 && B.fly.trip; i++) S.step(1 / 30, []); const h = B.at; S.set({ dz: 1 }); S.step(0, []); const g = B.at; out.moved = [g.x - h.x, g.z - h.z];
    const box = d.querySelector('#myroom input[aria-label="A fly lives on the walls"]'); d.getElementById("scanroom").click(); out.tick = [!!box, box.checked]; box.click(); S.step(1 / 30, []); out.off = [R.visible, S.place.fly, D.roomFly]; box.click(); S.step(1 / 30, []); out.on = [R.visible, S.place.fly];
    await S.export("home"); out.file = +D.roomSaved; const names = []; S.group.traverse((o) => names.push(o.type)); out.inFile = names.includes("SkinnedMesh");
    out.costs = (() => { const t = performance.now(); for (let i = 0; i < 300; i++) S.step(1 / 60, []); return (performance.now() - t) / 300; })(); out.bad = bad; return out; }`;
const b = await runInEngineOrigin({ engineRoot: ENG, script, timeoutMs: 110000 });
if (b.skipped) console.log(`  ----  the browser rows were not run: ${b.reason}`);
else {
    const x = b.result || {}; if (!b.ok) console.log("  page:", String(b.reason).slice(0, 400)); ok("without a room there is no fly, and nothing is fetched for one", J(x.before) === J(["", false]), J(x.before));
    ok("!! with a room it comes, and stands in it", x.came && !!x.came[0] && x.came[1] === "" && x.came[2] && Math.abs(x.came[2].x - x.came[3].x) < 2.1 && Math.abs(x.came[2].z - x.came[3].z) < 1.6, J(x.came));
    ok("!! five minutes in the town: always on something of the room when it is not flying", x.life && x.life[0] === 0 && x.life[1].includes("walk") && x.life[1].includes("groom"), J(x.life)); ok("!! it goes as far as its legs carry it, so that its feet do not slide", x.life && x.life[2] > 3 && Math.abs(x.life[2] / x.life[3] - 1) < 0.08, x.life && J([x.life[2], x.life[3]]));
    ok("!! it is drawn", x.drawn && x.drawn[0] > 300 && x.drawn[1] > 300, J(x.drawn)); ok("!! while everybody can see the town it is covered, with the room", x.veiled && x.veiled.every((v) => v === false) && x.back === true, J([x.veiled, x.back]));
    ok("the line below speaks of it to who stands by it, and only to them", x.hint && x.hint[0].startsWith("A fly") && x.hint[1] === "", J(x.hint)); ok("!! somebody runs at it in the town and it flies", x.fled && x.fled[0].includes("jumped") && x.fled[1] === "air", J(x.fled));
    ok("!! the house is moved, and it with it", x.moved && Math.abs(x.moved[0]) < 0.01 && Math.abs(x.moved[1] - 1) < 0.01, J(x.moved)); ok("unticked it is gone, ticked it is back", J([x.tick, x.off, x.on]) === J([[true, true], [false, false, ""], [true, true]]), J([x.tick, x.off, x.on]));
    ok("the file of the house has no fly in it", x.file > 50000 && x.inFile === false, J([x.file, x.inFile])); ok("a moment of it costs little", x.costs < 4, x.costs && x.costs.toFixed(2) + " ms"); ok("no error on the page", x.bad && x.bad.length === 0, J(x.bad));
}
{ const t = fs.readFileSync(path.join(ENG, "ai-bridge/townScan.js"), "utf8"); ok("a friend who sees the house is told whether there is a fly", /fly: !\(p && p\.fly === false\)/.test(t)); }
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
