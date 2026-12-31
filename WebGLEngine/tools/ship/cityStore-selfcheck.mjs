// WebGLEngine/tools/ship/cityStore-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). (~1 s)
//
// Run: node tools/ship/cityStore-selfcheck.mjs
//
// The gate for ai-bridge/cityStore.js: real places kept on this computer. Everything is asked of a stand-in for the internet; the real hosts are never asked.
// NOT GRADED: that opencities.dev, the Overpass servers or Nominatim are up, or what they send.
"use strict";
import { bridgeText } from "./bridgeText.mjs";
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import http from "node:http"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const { createCityStore, mayFetch, townAsk, townQuery, FRESH } = createRequire(import.meta.url)("../../ai-bridge/cityStore.js"), ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let failed = 0;
const ok = (name, cond, detail = "") => { if (cond === true) console.log("  pass  " + name); else { failed++; console.log("  FAIL  " + name + "   " + detail); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "swek-city-")), P = "https://opencities.dev/places/"; let clock = Date.now(), asked = [], net = () => new Response("{}"), waits = [];
const store = (dir = "a") => createCityStore({ dir: path.join(tmp, dir), get: async (u, o) => { asked.push([u, o]); return net(u, o); }, now: () => clock, wait: async (ms) => { waits.push(ms); } });
console.log("cityStore-selfcheck");
try {
    console.log(" 1 what may be fetched");
    ok("OpenCities' files, on its two hosts and over https", mayFetch(P + "us/chicago/scene.json") && mayFetch(P + "index.json") && mayFetch("https://maps.opencities.dev/us/hanover/be41/scene.json"));
    ok("*** and nothing else: another host, http, another path, a port, a name in front, a way up, this computer ***", ["http://opencities.dev/places/index.json", "https://opencities.dev/api/mcp", "https://opencities.dev.evil.org/places/x.json", "https://opencities.dev:8080/places/x.json", "https://me@opencities.dev/places/x.json", P + "..%2f..", "http://127.0.0.1/", "file:///etc/passwd", "", "x"].every((u) => !mayFetch(u)));
    const s = store(); let r = await s.file("http://127.0.0.1/x"); ok("a refused one is never asked for", !r.ok && r.code === 400 && asked.length === 0);
    console.log(" 2 kept");
    net = (u) => (u.includes("maps.") ? new Response('{"a":1}', { headers: { "content-type": "application/json" } }) : new Response(null, { status: 307, headers: { location: "https://maps.opencities.dev/us/x/1/scene.json" } }));
    r = await s.file(P + "us/x/scene.json"); ok("a file is brought, also when it is sent on to the other host", r.ok && r.from === "new" && r.body.toString() === '{"a":1}' && asked.length === 2 && asked.every(([, o]) => o.redirect === "manual"));
    asked = []; net = () => { throw new Error("no internet"); }; r = await store().file(P + "us/x/scene.json"); ok("*** the second time it is there without the internet, also after a restart ***", r.ok && r.from === "kept" && r.body.toString() === '{"a":1}' && r.type === "application/json" && asked.length === 0);
    clock += FRESH + 1000; r = await store().file(P + "us/x/scene.json"); ok("when it has grown old it is asked for again, and if nobody answers the old one is served", r.ok && r.from === "kept" && asked.length === 1);
    net = () => new Response('{"a":2}'); r = await store().file(P + "us/x/scene.json"); ok("  ...and a newer one takes its place", r.from === "new" && (await store().file(P + "us/x/scene.json")).body.toString() === '{"a":2}');
    asked = []; net = () => new Response(null, { status: 302, headers: { location: "http://192.168.1.1/admin" } }); r = await s.file(P + "us/y/scene.json"); ok("*** sent on to any other place, it does not go there ***", !r.ok && asked.length === 1, JSON.stringify([r, asked.length]));
    net = () => new Response("no", { status: 404 }); r = await s.file(P + "us/x/edits.json"); ok("a file that is not there is 404 and is not kept", !r.ok && r.code === 404 && r.error === "opencities.dev answered 404");
    asked = []; net = async () => { await new Promise((f) => setTimeout(f, 20)); return new Response("{}"); }; await Promise.all([s.file(P + "us/z/place.json"), s.file(P + "us/z/place.json")]); ok("two who ask at once are one question", asked.length === 1);
    console.log(" 3 a town");
    const a = townAsk(43.70341, -72.28862, 1500); ok("*** the servers are told the block and not the door: the point is rounded to about 100 m ***", a.at.join() === "43.703,-72.289" && !townQuery(a.box).includes("43.70341"));
    ok("the box is as wide as it is high, in metres", Math.abs((a.box[2] - a.box[0]) * 111320 - 3000) < 3 && Math.abs((a.box[3] - a.box[1]) * 111320 * Math.cos(43.703 * Math.PI / 180) - 3000) < 3);
    ok("not a place, or a size that is not on offer, is refused", [[91, 0, 1500], [0, 181, 1500], ["x", 0, 1500], [1, 1, 50000], [1, 1, "1500;out"]].every((x) => townAsk(...x) === null));
    asked = []; waits = []; net = (u) => (u.includes("private.coffee") && asked.length > 3 ? new Response(JSON.stringify({ elements: [{ type: "way", id: 1 }] })) : new Response("busy", { status: 429 }));
    r = await s.town(43.70341, -72.28862, 1500); ok("busy servers are asked in turn, twice round with a pause between", r.ok && asked.length === 6 && new Set(asked.map((x) => x[0])).size === 3 && waits.join() === "8000", JSON.stringify([r.error, asked.length, waits]));
    asked = []; r = await s.town(43.70339, -72.28858, 1500); ok("a neighbour's point is the same town, and is there already", r.from === "kept" && asked.length === 0 && JSON.parse(r.body).elements.length === 1);
    net = () => new Response(JSON.stringify({ elements: [], remark: "runtime error: Query timed out" })); r = await s.town(10, 10, 600); ok("half an answer is not an answer", !r.ok && r.code === 503 && /busy/.test(r.error));
    ok("what is kept can be listed", s.saved().some((x) => x.kind === "town" && x.half === 1500) && s.saved().some((x) => x.kind === "file"));
    if (process.platform !== "win32") ok("only you can read it: it says where you live", (fs.statSync(path.join(tmp, "a")).mode & 0o77) === 0 && fs.readdirSync(path.join(tmp, "a")).every((f) => (fs.statSync(path.join(tmp, "a", f)).mode & 0o77) === 0));
    console.log(" 4 an address, and the routes");
    asked = []; const n = s.saved().length; net = () => new Response(JSON.stringify([{ display_name: "1 Main St", lat: "43.7", lon: "-72.2" }, { display_name: "bad", lat: "x", lon: "1" }])); r = await s.find("1 main st & more"); ok("an address is asked for once, safely written, and is not kept", r.found.length === 1 && r.found[0].at.join() === "43.7,-72.2" && asked[0][0].endsWith("q=1%20main%20st%20%26%20more") && s.saved().length === n);
    const srv = http.createServer((q, w) => { if (!s.route(q, w)) { w.writeHead(404); w.end("none"); } }); await new Promise((f) => srv.listen(0, "127.0.0.1", f)); const B = `http://127.0.0.1:${srv.address().port}/city/`, get = async (p) => { const x = await fetch(B + p); return [x.status, await x.text()]; };
    const [f1, f2, f3, f4, f5] = [await get("file?u=" + encodeURIComponent(P + "us/x/scene.json")), await get("file?u=http://127.0.0.1/"), await get("town?lat=43.7034&lon=-72.2886&half=1500"), await get("town"), await get("other")]; srv.close(); srv.closeAllConnections?.();
    ok("the routes answer: a file, a refusal, a town, a town of nowhere, and what is not theirs is left alone", f1.join() === '200,{"a":2}' && f2[0] === 400 && f3[0] === 200 && f4[0] === 400 && f5.join() === "404,none", JSON.stringify([f1, f2, f4, f5]).slice(0, 300));
    const srvText = bridgeText(path.join(ENG, "ai-bridge", "server.js")); ok("*** the server lets only the owner at them, before anything is done ***", /req\.url\.startsWith\("\/city\/"\)\) \{ if \(!_isOwner\(req\)\) \{[^}]*\}, 403\); return; \} if \(cityStore\.route\(req, res\)\) return; \}/.test(srvText));
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
console.log(failed ? `cityStore-selfcheck: ${failed} FAILED` : "cityStore-selfcheck: all checks pass"); process.exit(failed ? 1 : 0);
