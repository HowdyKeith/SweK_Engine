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
import { footprint, together, beside, snap, inHouse, toHouse, fromHouse, cutDoors } from "../../world/roomSolid.mjs";
import * as Town from "../../world/avatarTown.mjs";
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

// ---- solid, doorways, more rooms than one
{
    const m = level(parseObj(obj), { flip: true }), print = footprint(m, { low: 0.2, high: 1.4 }), wall = m.size[0] / 2, long = m.size[0] > m.size[2];
    ok("!! the walls and the table are solid, and the open floor is not", print.touches(wall, 0.9, 0.1) && print.touches(0, m.size[2] / 2, 0.1) && print.touches(0, 0, 0.3) && !print.touches(long ? 1.3 : 0, long ? 0 : 1.3, 0.2), J(m.size));
    const house = { x: 10, z: 4, turn: 35, scale: 0.8, mid: [0.5, -0.25] }, there = fromHouse(1.2, -0.7, house), again = toHouse(there[0], there[1], house);
    ok("a place in the house and in the town are each other's", Math.abs(again[0] - 1.2) < 1e-9 && Math.abs(again[1] + 0.7) < 1e-9);
    const rooms = [{ at: { x: 0, z: 0, turn: 0 }, print, doors: [] }], flat = { x: 0, z: 0, turn: 0, scale: 1, mid: [0, 0] };
    ok("in the town, a wall of the house stops you", inHouse(wall + 0.15, 0.9, flat, rooms) && !inHouse(wall + 0.6, 0.9, flat, rooms));
    rooms[0].doors.push({ x: wall, z: 0.9, r: 0.7 }); ok("!! a doorway lets you through there, and only there", !inHouse(wall, 0.9, flat, rooms) && inHouse(wall, -0.9, flat, rooms));
    const cut = cutDoors(m.positions, m.indices, rooms[0].doors, 2.1), low = []; for (const i of cut) if (Math.hypot(m.positions[3 * i] - wall, m.positions[3 * i + 2] - 0.9) < 0.69) low.push(m.positions[3 * i + 1]);
    ok("!! the doorway is cut out of the picture too, but not the floor nor the wall over it", cut.length < m.indices.length && low.length > 0 && low.every((y) => y <= 0.08 || y >= 2.1), J([m.indices.length - cut.length, low.length]));
    const a = { size: [4, 2.4, 3], at: { x: 0, z: 0, turn: 0 } }, at = beside([a], [2, 2.4, 2]); ok("a second room goes beside the first", at.x === 3 && at.z === 0 && J(together([a, { size: [2, 2.4, 2], at }]).size) === J([6, 2.4, 3]), J(at));
    const near = snap([2, 2.4, 2], { x: 3.15, z: 0.4, turn: 0 }, [a]); ok("!! a room let go near another's wall goes against it, and one let go far off stays", Math.abs(near.x - 3) < 1e-9 && Math.abs(near.z - 0.5) < 1e-9 && snap([2, 2.4, 2], { x: 5, z: 5, turn: 0 }, [a]).x === 5, J(near));
    Town.setSolid((x) => x > 1 && x < 2); const out = Town.move({ x: 0, z: 14 }, 1.5, 0), free = Town.move({ x: 1.5, z: 14 }, 1, 0); Town.setSolid(null);
    ok("!! a walker stops at what is solid, and one that was put inside can walk out", out.x <= 1 && Math.abs(free.x - 2.5) < 1e-6, J([out.x, free.x]));
    const sp = new ArrayBuffer(32), d = new DataView(sp); [1, 2, 3, 0.1, 0.2, 0.3].forEach((v, i) => d.setFloat32(4 * i, v, true)); [255, 0, 0, 128, 255, 128, 128, 128].forEach((v, i) => d.setUint8(24 + i, v));
    const one = parseSplat(sp).splats; ok("a splat keeps its size, its turn and how thick it is", Math.abs(one.scales[2] - 0.3) < 1e-6 && Math.abs(one.alphas[0] - 128 / 255) < 1e-6 && one.quats[0] > 0.99 && one.quats[1] === 0);
}

// ---- the bridge
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "swek-room-")), fake = path.join(tmp, "recon3d"), roomFile = path.join(tmp, "room.obj"); fs.writeFileSync(roomFile, obj);
fs.writeFileSync(fake, `#!${process.execPath}\nconst fs=require("fs"),p=require("path"),a=process.argv.slice(2);const out=a[a.indexOf("-o")+1];fs.mkdirSync(out,{recursive:true});fs.writeFileSync(p.join(out,"args.json"),JSON.stringify(a));console.log("Exporting mesh...");fs.copyFileSync(${J(roomFile)},p.join(out,"scene.obj"));\n`, { mode: 0o755 });
const { createTownScan } = require(path.join(ENG, "ai-bridge/townScan.js")), route = require(path.join(ENG, "ai-bridge/routes/town.js")), dir = path.join(tmp, "scans");
if (process.platform !== "win32") {
    const scan = createTownScan({ dir, env: { SWEK_RECON3D: fake } }), call = (method, url, { body, mine = true, headers = {} } = {}) => new Promise((done) => {
        const req = Readable.from(body ? [Buffer.from(body)] : []); Object.assign(req, { method, url, headers });
        route(req, { writeHead() {} }, { sendJson: (o, code = 200) => done({ code, o }), scan, scanOwner: () => mine, links: () => ({ near: "http://10.0.0.2:8787" }) });
    });
    ok("!! somebody who is not the owner can neither read nor send", (await call("GET", "/town/scan", { mine: false })).code === 403 && (await call("POST", "/town/scan?name=a.mp4", { mine: false, body: "x" })).code === 403);
    ok("!! a page of another website is refused, reading too", (await call("GET", "/town/scan", { headers: { host: "localhost:8787", origin: "https://example.com", "sec-fetch-site": "cross-site" } })).code === 403);
    ok("only a video is taken", (await call("POST", "/town/scan?name=a.exe", { body: "x" })).code === 415 && (await call("POST", "/town/scan?name=a.mp4")).code === 400);
    const sent = await call("POST", "/town/scan?name=../../My%20Room.MOV&small=1", { body: "not really a video" }); ok("a video is taken and recon3d is started on it", sent.code === 200 && sent.o.job && sent.o.available, J(sent.o));
    for (let i = 0; i < 200 && scan.status().job.state === "working"; i++) await new Promise((r) => setTimeout(r, 50));
    const job = scan.status().job, args = JSON.parse(fs.readFileSync(path.join(dir, job.id, "out", "args.json"), "utf8"));
    ok("!! it is run with a mesh and no viewer, on a file name of our own, and the small GPU is told", job.state === "done" && J(job.files) === J(["scene.obj"]) && args[0] === "run" && args[1].startsWith(dir) && args[1].split(/[\\/]/).slice(-2).join("/") === job.id + "/video.mov" && args.includes("--mesh") && args.includes("--no-viewer") && args.includes("640"), J([job.state, args]));
    ok("!! only the files a scan makes can be asked for, by a scan's name", !!scan.file(job.id, "scene.obj") && !scan.file(job.id, "args.json") && !scan.file("..", "scene.obj") && (await call("GET", `/town/scan/${job.id}/..%2F..%2Froom.obj`)).code === 404);
    // a phone, with the owner's code
    const lan = (method, url, { body, owner = true, scanner = scan, headers = {} } = {}) => new Promise((done) => {
        const req = Readable.from(body ? [Buffer.isBuffer(body) ? body : Buffer.from(body)] : []); Object.assign(req, { method, url, headers });
        let status = 200; route(req, { writeHead(c) { status = c; }, end(b) { done({ code: status, bytes: b }); } }, { sendJson: (o, code = 200) => done({ code, o }), readJson: (cb) => cb(body), scan: scanner, scanOwner: () => false, owner: () => owner, links: () => ({ near: "http://10.0.0.2:8787" }) });
    });
    const paired = await call("POST", "/town/scan/pair"); ok("the owner makes a code, and an address for the phone with it", /^[0-9a-f]{32}$/.test(paired.o.code) && paired.o.url.endsWith("/room-scan.html#" + paired.o.code), J(paired.o));
    const code = paired.o.code, send = `/town/scan?name=a.mp4&code=${code}`;
    ok("!! a phone without the code, with a wrong one, or from outside the network sends nothing", (await lan("POST", "/town/scan?name=a.mp4", { body: "x" })).code === 403 && (await lan("POST", "/town/scan?name=a.mp4&code=" + "0".repeat(32), { body: "x" })).code === 403 && (await lan("POST", send, { body: "x", owner: false })).code === 403);
    ok("!! the code reads nothing of the house", (await lan("GET", "/town/scan?code=" + code)).code === 403 && (await lan("DELETE", "/town/scan/x?code=" + code)).code === 403);
    const first = await lan("POST", send, { body: "video" }); ok("!! the code sends one video, and no second one", first.code === 200 && first.o.ok && !first.o.job && (await lan("POST", send, { body: "video" })).code === 403, J(first.o));
    for (let i = 0; i < 200 && scan.status().job.state === "working"; i++) await new Promise((r) => setTimeout(r, 50));
    ok("the phone hears how its video is getting on", (await lan("GET", "/town/scan/phone?code=" + code)).o.state === "done");
    // the house a friend may see
    const town = route.step({ room: "abc123", key: "friend-key-0001", name: "F", x: 0, z: 0 }); const head = { "x-town-room": "abc123", "x-town-key": "friend-key-0001" };
    const meta = Buffer.from(J({ room: "abc123", place: { turn: 90 }, rooms: [{ name: "scene.obj", flip: true, at: { x: 1 }, doors: [], bytes: 5 }] })), n = Buffer.alloc(4); n.writeUInt32LE(meta.length);
    const put = (body, mine) => new Promise((done) => { const req = Readable.from([body]); Object.assign(req, { method: "POST", url: "/town/house", headers: {} }); route(req, {}, { sendJson: (o, c = 200) => done({ code: c, o }), scan, scanOwner: () => mine }); });
    const whole = Buffer.concat([n, meta, Buffer.from("HOUSE")]);
    ok("!! only the owner shares a house, and a cut-off one is refused", (await put(whole, false)).code === 403 && (await put(whole.subarray(0, whole.length - 2), true)).code === 400);
    const shared = await put(whole, true), seen = await lan("GET", "/town/house", { headers: head }), bytes = await lan("GET", `/town/house/${shared.o.v}/0`, { headers: head });
    ok("!! somebody in the town is given the house and its files", town[0].ok && seen.o.v === shared.o.v && seen.o.rooms[0].at.x === 1 && seen.o.place.turn === 90 && String(bytes.bytes) === "HOUSE", J([town[0].ok, seen.o]));
    ok("!! somebody who is not in that town is not", (await lan("GET", "/town/house", { headers: { "x-town-room": "abc123", "x-town-key": "nobody" } })).code === 403 && (await lan("GET", `/town/house/${shared.o.v}/0`)).code === 403);
    scan.house.drop(); ok("unshared, it is gone", (await lan("GET", "/town/house", { headers: head })).o.v === 0 && (await lan("GET", `/town/house/${shared.o.v}/0`, { headers: head })).code === 404); route.rooms.clear();

    await call("DELETE", "/town/scan/" + job.id); ok("deleting a scan takes its video off the disk", !fs.existsSync(path.join(dir, job.id)) && (!scan.status().job || scan.status().job.id !== job.id));
    {   // a program that will not listen: it is still there after being asked, and gone after being made to
        const deaf = path.join(tmp, "deaf"); fs.writeFileSync(deaf, `#!${process.execPath}\nprocess.on("SIGTERM",()=>{});console.log("PID "+process.pid);setInterval(()=>{},1000);\n`, { mode: 0o755 });
        const s = createTownScan({ dir: path.join(tmp, "deaf-scans"), env: { SWEK_RECON3D: deaf }, patience: 500 }), up = () => new Promise((done) => { const req = Readable.from([Buffer.from("video")]); s.upload(req, "a.mp4", false, (o, code) => done(code)); }), until = async (f) => { for (let i = 0; i < 100 && !f(); i++) await new Promise((r) => setTimeout(r, 50)); return !!f(); };
        await up(); await until(() => /PID \d+/.test(s.status().job.tail)); const id = s.status().job.id, pid = +/PID (\d+)/.exec(s.status().job.tail)[1], alive = () => { try { process.kill(pid, 0); return true; } catch (e) { return false; } };
        const asked = s.remove(id), again = await up(), still = alive(), freed = await until(() => !s.status().busy), dead = !alive();
        ok("!! stopped, it is busy until the program is really gone, and no second one starts beside it", asked.busy && again === 409 && still && freed && dead, J([asked.busy, again, still, freed, dead]));
        ok("!! and then its folder is taken away", await until(() => !fs.existsSync(path.join(tmp, "deaf-scans", id))));
    }
    ok("without recon3d it says so", createTownScan({ dir, env: { PATH: "" } }).status().available === false);
} else console.log("  ----  the bridge rows were not run: the stand-in for recon3d is a script Windows cannot start");

// ---- the town
const script = `async () => { const wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, ms = 40000) => { const t = performance.now(); for (;;) { let v; try { v = f(); } catch (e) {} if (v) return v; if (performance.now() - t > ms) return null; await wait(40); } }, out = {};
    await new Promise((r) => { const q = indexedDB.deleteDatabase("swek.town.room"); q.onsuccess = q.onerror = r; });
    const frame = async () => { const f = document.createElement("iframe"); f.style.cssText = "width:1000px;height:640px"; f.src = "/avatar-town.html"; document.body.appendChild(f); await new Promise((r) => f.onload = r); await until(() => f.contentDocument.body.dataset.town); return f; };
    let f = await frame(), w = f.contentWindow, d = w.document; const D = () => d.body.dataset; out.town = D().town; out.button = !!d.getElementById("scanroom");
    d.getElementById("scanroom").click(); out.open = !d.getElementById("myroom").hidden;
    const dt = new w.DataTransfer(); dt.items.add(new w.File([${J(obj)}], "scene.obj")); const input = d.querySelector('#myroom input[aria-label="Open a room file"]'); input.files = dt.files; input.dispatchEvent(new w.Event("change"));
    await until(() => D().room3d, 15000); const T = w.town, S = T.scanned(); out.in = [D().room3d, D().roomScale, S.group.visible, S.rooms[0].size.map((x) => +x.toFixed(1))];
    const btn = (t) => [...d.querySelectorAll("#myroom button")].find((b) => b.textContent === t); btn("Take me there").click(); out.there = [T.me().x, T.me().z, d.getElementById("myroom").hidden]; T.tick(0.03); T.draw(0.03);
    S.veil(true); out.veiled = S.group.visible; S.veil(false);
    await S.export("room"); out.room = +D().roomSaved; D().roomSaved = ""; await S.export("home"); out.house = +D().roomSaved;
    // a second room, solid walls, a doorway, splats
    await S.use("two.obj", new TextEncoder().encode(${J(obj)}).buffer, { flip: true }); out.two = [S.rooms.length, +(S.rooms[1].at.x - S.rooms[0].at.x).toFixed(1), +S.frame().scale.toFixed(2)];
    S.pick(1); btn("Take this room out").click(); out.one = S.rooms.length;
    const Town = await w.eval('import("/world/avatarTown.mjs")'), F = S.frame(), east = F.x + 2 * F.scale;   // the far wall of the room, seen from the square
    out.camera = [Town.blocked(east, F.z + 1), Town.standing(east, F.z + 1)]; const bump = () => Town.move({ x: east - 1.2, z: F.z + 1 }, 2.4, 0).x; out.stop = bump() - east;
    Object.assign(T.me(), { x: east - 0.4, z: F.z + 1 }); out.door = await S.doorway(); out.through = bump() - east; await S.undoDoor(); out.shut = bump() - east;
    const splat = new ArrayBuffer(32 * 400), dv = new DataView(splat); for (let i = 0; i < 400; i++) { const x = i % 20, z = Math.floor(i / 20); [x * 0.15 - 1.5, 0, z * 0.15 - 1.5, 0.08, 0.01, 0.08].forEach((v, k) => dv.setFloat32(32 * i + 4 * k, v, true)); [255, 0, 255, 255, 255, 128, 128, 128].forEach((v, k) => dv.setUint8(32 * i + 24 + k, v)); }
    await S.use("s.splat", splat, { replace: 0 }); Object.assign(T.me(), { x: F.x - 4, z: F.z }); T.tick(0.03); T.draw(0.03); T.draw(0.03);
    { const c = d.getElementById("c"), k = document.createElement("canvas"); k.width = c.width; k.height = c.height; T.draw(0.03); const g = k.getContext("2d"); g.drawImage(c, 0, 0); const px = g.getImageData(0, 0, k.width, k.height).data; let pink = 0; for (let i = 0; i < px.length; i += 4) if (px[i] > 200 && px[i + 1] < 60 && px[i + 2] > 200) pink++; out.pink = pink; }
    await S.use("scene.obj", new TextEncoder().encode(${J(obj)}).buffer, { flip: true, replace: 0 });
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
    ok("!! a second room stands beside the first, and can be taken out again", x.two && x.two[0] === 2 && Math.abs(x.two[1] - 4) < 0.2 && x.two[2] < 1 && x.one === 1, J([x.two, x.one]));
    ok("!! in the town the wall stops you; a doorway cut where you stand lets you out; closed, it stops you again", x.stop < -0.1 && x.door === 1 && x.through > 0.5 && x.shut < -0.1, J([x.stop, x.door, x.through, x.shut]));
    ok("!! the camera looks over your walls: they stop you and not it", J(x.camera) === J([true, false]), J(x.camera));
    ok("!! splats are drawn", x.pink > 500, J(x.pink));
    ok("the room is still there, turned as you left it, when the page is opened again", J(x.kept) === J(["scene.obj", 90]), J(x.kept));
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
