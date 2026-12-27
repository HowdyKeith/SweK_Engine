// WebGLEngine/tools/ship/townRoom-selfcheck.mjs -- 2026-12-27 -- the gate for a scanned room in "My home" (avatar-town.html): world/roomScan.mjs, ai-bridge/townScan.js, ui/townRoom.mjs.
// Run: node tools/ship/townRoom-selfcheck.mjs (about 20 s; one headless page). The room is made here, and recon3d is stood in for by a script.
// NOT MEASURED: recon3d itself (it needs an NVIDIA GPU), so how good a real scan is, and whether its floor is found in one.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { Readable } from "node:stream";
import { parseObj, parsePly, parseSplat, level, fit } from "../../world/roomScan.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const require = createRequire(import.meta.url), ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify; let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const throws = (f) => { try { f(); return ""; } catch (e) { return e.message; } };

// a room 4 m wide, 3 m deep, 2.4 m high, seen from inside (faces look inward), turned 30 degrees, then put as a phone held 25 degrees down would have it: y down, z ahead
function room() {
    const v = [], f = [], quad = (o, a, b, n, m) => { const at = v.length; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) v.push([0, 1, 2].map((k) => o[k] + a[k] * i / n + b[k] * j / m)); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = at + j * (n + 1) + i; f.push([p, p + 1, p + n + 2], [p, p + n + 2, p + n + 1]); } };
    quad([-2, 0, -1.5], [0, 0, 3], [4, 0, 0], 30, 40); quad([-2, 0, -1.5], [4, 0, 0], [0, 2.4, 0], 40, 24); quad([2, 0, 1.5], [-4, 0, 0], [0, 2.4, 0], 40, 24); quad([-2, 0, 1.5], [0, 0, -3], [0, 2.4, 0], 30, 24); quad([2, 0, -1.5], [0, 0, 3], [0, 2.4, 0], 30, 24);
    quad([-0.5, 0.7, -0.3], [0, 0, 0.6], [1, 0, 0], 6, 10);   // a table top
    const c = Math.cos(Math.PI / 6), s = Math.sin(Math.PI / 6), C = Math.cos(0.44), S = Math.sin(0.44);
    return { v: v.map(([x, y, z]) => { const X = x * c + z * s, Z = z * c - x * s, Y = y - 1.5, ry = Y * C - Z * S, rz = Y * S + Z * C; return [X + 0.7, -ry, -rz]; }), f };
}
const R = room(), obj = R.v.map((p) => `v ${p.join(" ")} 1 0.5 0`).join("\n") + "\n" + R.f.map((t) => "f " + t.map((i) => `${i + 1}//${i + 1}`).join(" ")).join("\n") + "\n";
{
    const s = parseObj(obj); ok("an OBJ as Open3D writes it is read: points, their colours and faces", s.positions.length === 3 * R.v.length && s.indices.length === 3 * R.f.length && s.colors[0] === 1 && Math.abs(s.colors[1] - 0.5) < 1e-6);
    const m = level(s, { flip: true }), ys = []; for (let i = 1; i < m.positions.length; i += 3) ys.push(m.positions[i]);
    const floor = ys.filter((y) => Math.abs(y) < 0.02).length, [w, h, d] = m.size, sides = [w, d].sort((a, b) => a - b);
    ok("!! a room scanned tilted and turned stands up: the floor at 0, 2.4 m to the top, its walls along the axes", m.found && floor > 1100 && Math.abs(h - 2.4) < 0.05 && Math.abs(sides[0] - 3) < 0.08 && Math.abs(sides[1] - 4) < 0.08, J({ found: m.found, floor, size: m.size.map((x) => +x.toFixed(3)) }));
    ok("!! the floor is under the room and not over it", Math.min(...ys) > -0.05, String(Math.min(...ys)));
    const head = (fmt) => `ply\nformat ${fmt} 1.0\nelement vertex 3\nproperty float x\nproperty float y\nproperty float z\nproperty uchar red\nproperty uchar green\nproperty uchar blue\nelement face 1\nproperty list uchar int vertex_indices\nend_header\n`;
    const a = parsePly(new TextEncoder().encode(head("ascii") + "0 0 0 255 0 0\n1 0 0 0 255 0\n0 1 0 0 0 255\n3 0 1 2\n").buffer);
    const text = new TextEncoder().encode(head("binary_little_endian")), bin = new Uint8Array(text.length + 3 * 15 + 13), dv = new DataView(bin.buffer); bin.set(text); let at = text.length; for (const [x, y, z] of [[0, 0, 0], [1, 0, 0], [0, 1, 0]]) { for (const q of [x, y, z]) { dv.setFloat32(at, q, true); at += 4; } dv.setUint8(at, 255); at += 3; } dv.setUint8(at++, 3); for (const i of [0, 1, 2]) { dv.setInt32(at, i, true); at += 4; }
    const b = parsePly(bin.buffer); ok("a PLY mesh is read, as text and as bytes", a.indices.length === 3 && a.colors[4] === 1 && b.indices[2] === 2 && b.positions[3] === 1 && b.colors[0] === 1);
    const sp = new TextEncoder().encode("ply\nformat ascii 1.0\nelement vertex 1\nproperty float x\nproperty float y\nproperty float z\nproperty float f_dc_0\nproperty float f_dc_1\nproperty float f_dc_2\nend_header\n1 2 3 1.7724538 -1.7724538 0\n");
    const g = parsePly(sp.buffer); ok("Gaussian splats are dots in their base colour", g.indices === null && Math.abs(g.colors[0] - 1) < 1e-5 && g.colors[1] < 1e-5 && Math.abs(g.colors[2] - 0.5) < 1e-5);
    const two = new ArrayBuffer(64), t = new DataView(two); t.setFloat32(0, 1.5, true); t.setUint8(24, 255); t.setUint8(27, 255); ok("a .splat is read, and its clear dots are left out", parseSplat(two).positions.length === 3 && parseSplat(two).positions[0] === 1.5);
    ok("!! a file that is not one, or lies, is refused", !!throws(() => parsePly(new TextEncoder().encode("hello").buffer)) && !!throws(() => parseObj("v 0 0 0\nf 1 2 3\n")) && !!throws(() => parseObj("v a b c\n")) && !!throws(() => parseSplat(new ArrayBuffer(33))));
    ok("a room is made smaller to fit the house, and never larger", Math.abs(fit([12, 3, 6], { x: 6, z: 6 }) - 0.5) < 1e-9 && fit([2, 2, 2], { x: 6, z: 6 }) === 1 && Math.abs(fit([12, 3, 6], { x: 6, z: 12 }, 90) - 1) < 1e-9);
}

// ---- the bridge
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "swek-room-")), fake = path.join(tmp, "recon3d"), roomFile = path.join(tmp, "room.obj"); fs.writeFileSync(roomFile, obj);
fs.writeFileSync(fake, `#!${process.execPath}\nconst fs=require("fs"),p=require("path"),a=process.argv.slice(2);const out=a[a.indexOf("-o")+1];fs.mkdirSync(out,{recursive:true});fs.writeFileSync(p.join(out,"args.json"),JSON.stringify(a));console.log("Exporting mesh...");fs.copyFileSync(${J(roomFile)},p.join(out,"scene.obj"));\n`, { mode: 0o755 });
const { createTownScan } = require(path.join(ENG, "ai-bridge/townScan.js")), route = require(path.join(ENG, "ai-bridge/routes/town.js")), dir = path.join(tmp, "scans");
if (process.platform !== "win32") {
    const scan = createTownScan({ dir, env: { SWEK_RECON3D: fake } }), call = (method, url, { body, mine = true, headers = {} } = {}) => new Promise((done) => {
        const req = Readable.from(body ? [Buffer.from(body)] : []); Object.assign(req, { method, url, headers });
        route(req, { writeHead() {} }, { sendJson: (o, code = 200) => done({ code, o }), scan, scanOwner: () => mine });
    });
    ok("!! somebody who is not the owner can neither read nor send", (await call("GET", "/town/scan", { mine: false })).code === 403 && (await call("POST", "/town/scan?name=a.mp4", { mine: false, body: "x" })).code === 403);
    ok("!! a page of another website is refused, reading too", (await call("GET", "/town/scan", { headers: { host: "localhost:8787", origin: "https://example.com", "sec-fetch-site": "cross-site" } })).code === 403);
    ok("only a video is taken", (await call("POST", "/town/scan?name=a.exe", { body: "x" })).code === 415 && (await call("POST", "/town/scan?name=a.mp4")).code === 400);
    const sent = await call("POST", "/town/scan?name=../../My%20Room.MOV&small=1", { body: "not really a video" }); ok("a video is taken and recon3d is started on it", sent.code === 200 && sent.o.job && sent.o.available, J(sent.o));
    for (let i = 0; i < 200 && scan.status().job.state === "working"; i++) await new Promise((r) => setTimeout(r, 50));
    const job = scan.status().job, args = JSON.parse(fs.readFileSync(path.join(dir, job.id, "out", "args.json"), "utf8"));
    ok("!! it is run with a mesh and no viewer, on a file name of our own, and the small GPU is told", job.state === "done" && J(job.files) === J(["scene.obj"]) && args[0] === "run" && args[1] === path.join(dir, job.id, "video.mov") && args.includes("--mesh") && args.includes("--no-viewer") && args.includes("640"), J([job.state, args]));
    ok("!! only the files a scan makes can be asked for, by a scan's name", !!scan.file(job.id, "scene.obj") && !scan.file(job.id, "args.json") && !scan.file("..", "scene.obj") && (await call("GET", `/town/scan/${job.id}/..%2F..%2Froom.obj`)).code === 404);
    await call("DELETE", "/town/scan/" + job.id); ok("deleting a scan takes its video off the disk", !fs.existsSync(path.join(dir, job.id)) && scan.status().job === null);
    ok("without recon3d it says so", createTownScan({ dir, env: { PATH: "" } }).status().available === false);
} else console.log("  ----  the bridge rows were not run: the stand-in for recon3d is a script Windows cannot start");

// ---- the town
const script = `async () => { const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, ms = 40000) => { const t = performance.now(); for (;;) { let v; try { v = f(); } catch (e) {} if (v) return v; if (performance.now() - t > ms) return null; await wait(40); } }, out = {};
    await new Promise((r) => { const q = indexedDB.deleteDatabase("swek.town.room"); q.onsuccess = q.onerror = r; });
    const frame = async () => { const f = document.createElement("iframe"); f.style.cssText = "width:1000px;height:640px"; f.src = "/avatar-town.html"; document.body.appendChild(f); await new Promise((r) => f.onload = r); await until(() => f.contentDocument.body.dataset.town); return f; };
    let f = await frame(), w = f.contentWindow, d = w.document; const D = () => d.body.dataset; out.town = D().town; out.button = !!d.getElementById("scanroom");
    d.getElementById("scanroom").click(); out.open = !d.getElementById("myroom").hidden;
    const dt = new w.DataTransfer(); dt.items.add(new w.File([${J(obj)}], "scene.obj")); const input = d.querySelector('#myroom input[aria-label="Open a room file"]'); input.files = dt.files; input.dispatchEvent(new w.Event("change"));
    await until(() => D().room3d, 15000); const T = w.town, S = T.scanned(); out.in = [D().room3d, D().roomScale, S.group.visible, S.room.size.map((x) => +x.toFixed(1))];
    const btn = (t) => [...d.querySelectorAll("#myroom button")].find((b) => b.textContent === t); btn("Take me there").click(); out.there = [T.me().x, T.me().z, d.getElementById("myroom").hidden]; T.tick(0.03); T.draw(0.03);
    S.veil(true); out.veiled = S.group.visible; S.veil(false);
    await S.export(false); out.room = +D().roomSaved; D().roomSaved = ""; await S.export(true); out.house = +D().roomSaved;
    S.set({ turn: 90 }); await wait(2500); f.remove(); f = await frame(); w = f.contentWindow; d = w.document; await until(() => d.body.dataset.room3d, 15000); const S2 = w.town.scanned(); out.kept = [d.body.dataset.room3d, S2.place.turn];
    return out; }`;
const b = await runInEngineOrigin({ engineRoot: ENG, script, timeoutMs: 120000 });
if (b.skipped) console.log(`  ----  the browser rows were not run: ${b.reason}`);
else {
    const x = b.result || {}; ok("the town has the button, and it opens the panel", x.town === "ready" && x.button && x.open, J([x.town, x.button, x.open, b.ok ? "" : b.reason]));
    ok("!! a room file opened here stands in the house at its size", x.in && x.in[0] === "scene.obj" && x.in[1] === "1.000" && x.in[2] === true && Math.abs(x.in[3][1] - 2.4) < 0.15, J(x.in));
    ok("Take me there puts you at your house", x.there && Math.abs(x.there[0] - 11.7) < 0.5 && Math.abs(x.there[1]) < 0.5 && x.there[2] === true, J(x.there));
    ok("!! while everybody can see the town it is covered", x.veiled === false);
    ok("!! the room, and the house with it, are written as .glb", x.room > 50000 && x.house > x.room, J([x.room, x.house]));
    ok("the room is still there, turned as you left it, when the page is opened again", J(x.kept) === J(["scene.obj", 90]), J(x.kept));
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
