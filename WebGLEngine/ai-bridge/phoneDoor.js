"use strict";
// WebGLEngine/ai-bridge/phoneDoor.js -- 2026-12-28 -- A SECURE DOOR FOR THE PHONE, for one page: room-corners.html, with which you tap your room's corners (Keith: "Add phone corner taps").
//
// A phone's browser gives a page its sense of where it is only when the page came over https, and SweK speaks plain http at home. So for half an hour after the owner asks for it, there is a second address, https, on port
// 8788 or another free one. It hands out the FILES below and takes ONE parcel of rooms, with the code that the computer showed, from this computer or its own network, and does nothing else: it does not lead to the rest of the bridge.
// Its certificate is made here, with Node alone, and nobody vouches for it: the phone warns once, and you go on by "Advanced". It is kept in ~/.swek/phone-door, so that it is the same one next time, and is made anew when
// this computer's address changes or it runs out. The key stays in that folder and is good for nothing else. Gates: tools/ship/roomCorners-selfcheck.mjs, tools/ship/roomHeadset-selfcheck.mjs.
// AND FOR A HEADSET (2026-12-28, "Add Quest room scan"), room-headset.html: there one types, so its address is short, /quest, and works without https in front (a plain call is sent on to the secure one); and in place of the long
// code one types six digits, which are good for TRIES wrong guesses and then dead. What it sends may be larger, for the headset's mesh comes along (world/roomHeadset.mjs).
// /ride rides along in the Quake that is played on the owner's computer (2026-12-29, ai-bridge/quakeAlong.js).
// /quake is the owner's Quake with the fly in it (2026-12-29): the same folder that the bridge itself gives this network without https, for a browser hands a headset only to a secure page.
// /fly is room-fly.html, the fly on your real walls: it is given what it is made of and sends nothing, so it asks no number.
const fs = require("fs"), os = require("os"), path = require("path"), https = require("https"), net = require("net"), crypto = require("crypto"), { pathToFileURL } = require("url");
const { fromHere } = require("./fromHere.js"), { createPairs } = require("./townScan.js");

const ROOT = path.resolve(__dirname, ".."), SCAN = 48 * 1024 * 1024, TRIES = 6, OPEN_FOR = 30 * 60 * 1000, DAYS = 390;
/** What room-fly.html is made of: each named, for this door hands out nothing that is not named. The gate holds that it is all it asks for and no more. */
const FLY = ["/brain/gfVisualTopology.mjs", "/brain/gfcTopology.mjs", "/brain/rl/maskedCircuitPolicy.mjs", "/brain/rl/paintCircuitPolicy.mjs", "/brain/townFlyBrain.mjs", "/brain/zebrafishTopology.mjs", "/physics/ocean/oceanSurface.mjs", "/render/flyBody.mjs", "/render/flyGun.mjs", "/render/flyRealMesh.mjs", "/render/flyRealPose.mjs", "/render/flyRealRig.mjs", "/ui/flyClimb.mjs", "/ui/roomFlyHere.mjs", "/vendor/three/three.core.js", "/vendor/three/three.module.js", "/world/avatarTown.mjs", "/world/labYard.mjs", "/world/roomFly.mjs", "/world/roomFlyBody.mjs", "/world/roomFlyScene.mjs", "/world/roomFlyWorker.mjs", "/world/roomSolid.mjs", "/world/roomSurface.mjs", "/world/townBeach.mjs", "/world/townBoard.mjs", "/world/townFly.mjs", "/world/townFlyStand.mjs", "/world/townHome.mjs", "/world/townMind.mjs", "/world/townPlaces.mjs", "/world/townPond.mjs", "/world/townScreen.mjs", "/world/townVegas.mjs"];
/** And what the Quake page is made of, beside the owner's own Quake folder (ai-bridge/quakeHost.js): for riding with the fly in there (ui/flyQuakeRide.mjs). */
const QUAKE = ["/brain/flyEmdLplc2Gf.mjs", "/brain/flyEyeView.mjs", "/engine/xrInput.mjs", "/engine/xrSession.mjs", "/render/flyBody.mjs", "/render/flyGun.mjs", "/render/flyRealMesh.mjs", "/render/flyRealPose.mjs", "/render/flyRealRig.mjs", "/ui/flyBehind.mjs", "/ui/flyBody.mjs", "/ui/flyBreed.mjs", "/ui/flyClimb.mjs", "/ui/flyCup.mjs", "/ui/flyDoomFace.mjs", "/ui/flyDoomMap.mjs", "/ui/flyFlight.mjs", "/ui/flyLight.mjs", "/ui/flyMemory.mjs", "/ui/flyQuake.js", "/ui/flyQuakeAlong.mjs", "/ui/flyQuakeBody.mjs", "/ui/flyQuakeMatch.mjs", "/ui/flyQuakeRide.mjs", "/ui/flyQuakeSeat.js", "/ui/flyReact.mjs", "/ui/flyRideBoard.mjs", "/ui/flyRideDeck.mjs", "/ui/flyRideView.mjs", "/ui/flySound.mjs", "/ui/flyTv.mjs", "/ui/flyViews.mjs", "/ui/steadyClock.mjs", "/world/flyAlive.mjs", "/world/flyAliveWorker.mjs", "/world/flyRide.mjs", "/world/roomWays.mjs", "/world/townFlyStand.mjs", "/world/townFlyStandWorker.mjs"];
const GAME = Object.freeze({ "/vendor/flybody/heads.png": "image/png", "/vendor/flybody/fly.json": "application/json", "/vendor/flybody/fly.bin": "application/octet-stream", ...Object.fromEntries(QUAKE.map((f) => [f, "text/javascript; charset=utf-8"])) });
const FILES = Object.freeze({ "/room-fly.html": "text/html; charset=utf-8", "/brain/townFlyWeights.json": "application/json", "/vendor/flybody/fly.json": "application/json", "/vendor/flybody/fly.bin": "application/octet-stream", ...Object.fromEntries(FLY.map((f) => [f, "text/javascript; charset=utf-8"])), "/room-corners.html": "text/html; charset=utf-8", "/room-headset.html": "text/html; charset=utf-8", "/ui/roomPages.mjs": "text/javascript; charset=utf-8", "/world/roomParcel.mjs": "text/javascript; charset=utf-8", "/world/roomJoin.mjs": "text/javascript; charset=utf-8", "/world/roomPaint.mjs": "text/javascript; charset=utf-8", "/world/roomThings.mjs": "text/javascript; charset=utf-8", "/ui/roomCamera.mjs": "text/javascript; charset=utf-8", "/world/roomHeadset.mjs": "text/javascript; charset=utf-8", "/ui/roomTaps.mjs": "text/javascript; charset=utf-8", "/world/roomCorners.mjs": "text/javascript; charset=utf-8" });

// ---- the certificate: X.509 v3 in DER, written out by hand
const tlv = (tag, ...parts) => { const b = Buffer.concat(parts), n = b.length, l = n < 128 ? [n] : n < 256 ? [0x81, n] : [0x82, n >> 8, n & 255]; return Buffer.concat([Buffer.from([tag, ...l]), b]); };
const oid = (s) => { const [a, b, ...more] = s.split(".").map(Number), out = [40 * a + b]; for (const v of more) { const q = [v & 127]; for (let r = Math.floor(v / 128); r; r = Math.floor(r / 128)) q.unshift(128 | (r & 127)); out.push(...q); } return tlv(6, Buffer.from(out)); };
const seq = (...p) => tlv(0x30, ...p), when = (t) => { const s = new Date(t).toISOString().replace(/[-:T]/g, "").slice(0, 14) + "Z"; return +s.slice(0, 4) < 2050 ? tlv(0x17, Buffer.from(s.slice(2))) : tlv(0x18, Buffer.from(s)); }, extra = (id, value, must = false) => seq(oid(id), ...(must ? [tlv(1, Buffer.from([255]))] : []), tlv(4, value));
/** { key, cert } in PEM, for these IPv4 addresses and localhost. Its own signature is on it, and it may sign no other. */
function makeCert(addresses, now = Date.now()) {
    const { privateKey, publicKey } = crypto.generateKeyPairSync("ec", { namedCurve: "prime256v1" }), sha = seq(oid("1.2.840.10045.4.3.2")), name = seq(tlv(0x31, seq(oid("2.5.4.3"), tlv(12, Buffer.from("SweK on this computer"))))), serial = crypto.randomBytes(16); serial[0] = (serial[0] & 0x7f) | 0x40;
    const names = seq(tlv(0x82, Buffer.from("localhost")), ...addresses.map((a) => tlv(0x87, Buffer.from(a.split(".").map(Number))))), exts = tlv(0xa3, seq(extra("2.5.29.19", seq(), true), extra("2.5.29.15", tlv(3, Buffer.from([7, 0x80])), true), extra("2.5.29.37", seq(oid("1.3.6.1.5.5.7.3.1"))), extra("2.5.29.17", names)));
    const body = seq(tlv(0xa0, tlv(2, Buffer.from([2]))), tlv(2, serial), sha, name, seq(when(now - 86400000), when(now + DAYS * 86400000)), name, publicKey.export({ type: "spki", format: "der" }), exts), der = seq(body, sha, tlv(3, Buffer.from([0]), crypto.sign("sha256", body, privateKey)));
    return { key: privateKey.export({ type: "pkcs8", format: "pem" }), cert: `-----BEGIN CERTIFICATE-----\n${der.toString("base64").match(/.{1,64}/g).join("\n")}\n-----END CERTIFICATE-----\n` };
}
/** The one kept in dir, if it is still good for these addresses for a month; else a new one. */
function keptCert(dir, addresses, now = Date.now()) {
    const k = path.join(dir, "key.pem"), c = path.join(dir, "cert.pem"); try { const got = { key: fs.readFileSync(k, "utf8"), cert: fs.readFileSync(c, "utf8") }, x = new crypto.X509Certificate(got.cert); if (Date.parse(x.validTo) > now + 30 * 86400000 && addresses.every((a) => x.checkIP(a)) && x.checkPrivateKey(crypto.createPrivateKey(got.key))) return got; } catch (e) {}
    const made = makeCert(addresses, now); try { fs.mkdirSync(dir, { recursive: true, mode: 0o700 }); fs.writeFileSync(k, made.key, { mode: 0o600 }); fs.writeFileSync(c, made.cert); } catch (e) {} return made;   // not kept: then it is another one next time, no more than that
}

/** near(): this computer's address on its network, or "". mine(req): whether it comes from this computer or its own network. */
function createPhoneDoor({ dir = path.join(os.homedir(), ".swek", "phone-door"), port = 8788, near = () => "", mine = () => false, quake = null, openFor = OPEN_FOR, root = ROOT } = {}) {
    let server = null, opening = null, timer = null, room = null, count = 0, digits = null; const live = new Set(), pairs = createPairs();
    const said = (res, code, o) => { res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store", Connection: "close" }); res.end(JSON.stringify(o)); };
    function serve(req, res) {
        const [path9, ask = ""] = String(req.url || "/").split("?"), at = path9 === "/quest" ? "/room-headset.html" : path9 === "/fly" ? "/room-fly.html" : path9, no = (code, error) => { req.resume(); said(res, code, { ok: false, error }); }; if (!mine(req)) return no(403, "only on the owner's own network");
        if (quake && req.method === "GET" && (at === "/quake" || at === "/quake/")) { res.writeHead(302, { Location: "/quake/index.htm?" + (ask || "+map%20start"), "Content-Length": 0 }); return res.end(); }
        if (quake && at === "/ride" && req.method === "GET") { res.writeHead(302, { Location: "/quake/index.htm?-along", "Content-Length": 0 }); return res.end(); }
        if (quake && (req.method === "GET" || req.method === "HEAD" || (req.method === "POST" && at.startsWith("/quake/along/"))) && at.startsWith("/quake/")) return quake.file(req, at.slice(7), res);
        if ((req.method === "GET" || req.method === "HEAD") && (Object.hasOwn(FILES, at) || (quake && Object.hasOwn(GAME, at)))) { let b; try { b = fs.readFileSync(path.join(root, at)); } catch (e) { return no(404, "not here"); } res.writeHead(200, { "Content-Type": FILES[at] || GAME[at], "Content-Length": b.length, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "X-Frame-Options": "DENY" }); return res.end(req.method === "HEAD" ? undefined : b); }
        if (at === "/digits" && req.method === "POST") {   // six digits for the long code
            if (!fromHere(req)) return no(403, "not from this page"); req.resume(); if (!digits || !pairs.good(digits.code) || digits.left < 1) return said(res, 403, { ok: false, error: "that number is not good any more: ask the computer for a new one" });
            if (new URLSearchParams(ask).get("n") !== digits.n) { digits.left--; return said(res, 403, { ok: false, error: digits.left ? "that is not the number" : "that was wrong too often: ask the computer for a new number" }); } return said(res, 200, { ok: true, code: digits.code });
        }
        if (at !== "/scan" || req.method !== "POST") return no(404, "not here"); if (!fromHere(req)) return no(403, "not from this page"); const code = new URLSearchParams(ask).get("code") || ""; if (!pairs.good(code)) return no(403, "this code is not good any more: ask the computer for a new one");
        let got = 0, over = false; const parts = [], most = SCAN; if (+req.headers["content-length"] > most) return no(413, "that is too much for a room"); req.on("data", (d) => { got += d.length; if (got > most && !over) { over = true; no(413, "that is too much for a house"); } else if (!over) parts.push(d); });
        // what comes is packed anew: only what was understood goes on
        req.on("end", async () => { if (over) return; try { const { pack, unpack } = await import(pathToFileURL(path.join(ROOT, "world", "roomParcel.mjs")).href), rooms = unpack(Buffer.concat(parts)); if (!pairs.take(code)) return no(403, "this code has sent its room"); room = { id: ++count, at: Date.now(), rooms: rooms.length, bytes: Buffer.from(pack(rooms).buffer), from: new URLSearchParams(ask).get("from") === "headset" ? "headset" : "phone" }; said(res, 200, { ok: true }); } catch (e) { said(res, 400, { ok: false, error: e instanceof SyntaxError ? "that is not a room" : e.message }); } });
        req.on("error", () => {});
    }
    async function listen() {
        const address = new URL(near() || "http://127.0.0.1").hostname, creds = keptCert(dir, [...new Set([address, "127.0.0.1"])]);
        const safe = https.createServer({ ...creds, requestTimeout: 60000 }, serve); safe.on("tlsClientError", () => {}); safe.on("error", () => {});
        const knock = (c) => {   // the first byte says whether it speaks https; whoever does not is told where it is spoken
            live.add(c); c.on("close", () => live.delete(c)); c.on("error", () => {}); c.setTimeout(60000, () => c.destroy());
            c.once("data", (d) => { c.pause(); if (d[0] === 0x16) { c.unshift(d); safe.emit("connection", c); return; } const host = (/^host: *([\w.[\]:-]{1,80})\r?$/im.exec(d.toString("latin1")) || [])[1], to = /^GET (\/[\w./-]{0,60})[ ?]/.exec(d.toString("latin1")); c.end(host && to && mine({ socket: c, headers: {} }) ? `HTTP/1.1 307 Over https\r\nLocation: https://${host}${to[1]}\r\nContent-Length: 0\r\nConnection: close\r\n\r\n` : "HTTP/1.1 400 Bad Request\r\nContent-Length: 0\r\nConnection: close\r\n\r\n"); });
        };
        for (const p of [port, 0]) { const s = net.createServer(knock); const e = await new Promise((done) => { s.once("error", done); s.listen(p, () => { s.removeListener("error", done); done(null); }); }); if (!e) { s.on("error", () => {}); s.unref(); server = s; return; } if (!p) throw e; }
    }
    const close = () => { clearTimeout(timer); const s = server; server = null; if (s) { s.close(); for (const c of live) c.destroy(); } };
    return {
        /** A code for the phone, and the address with it. Opens the door, or keeps it open for longer. */
        async pair() {
            const host = new URL(near() || "http://127.0.0.1").hostname; if (server && serve.host !== host) close(); if (!server) { opening ||= listen().finally(() => { opening = null; }); await opening; serve.host = host; }
            clearTimeout(timer); timer = setTimeout(close, openFor); timer.unref?.(); const p = pairs.make(), there = !!near() && !/^127\./.test(host); digits = { n: String(crypto.randomInt(1e6)).padStart(6, "0"), code: p.code, left: TRIES }; return { ok: true, ...p, digits: digits.n, short: there ? `${host}:${server.address().port}/quest` : "", url: there ? `https://${host}:${server.address().port}/room-corners.html#${p.code}` : "", port: server.address().port };
        },
        /** What came last: { id, at, rooms (how many), from, bytes (world/roomParcel.mjs) }, or null. */ get room() { return room; }, get open() { return !!server; }, close,
    };
}
module.exports = { createPhoneDoor, makeCert, keptCert, FILES, GAME };
