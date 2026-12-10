// WebGLEngine/ai-bridge/peerKeyShare.js -- HAND THE PEER-JOBS SIGNING KEY TO A NEW SWEK PEER, ASKED FOR FROM THE NEW ONE, APPROVED ON THE ONE THAT HAS IT.
//
// 2026-12-10 (Keith: "Could we add a button to request and import the key from other swek peer which has the key?" -- a MacBook joining the rig).
//
// THE KEY IS THE ONE SECRET EVERY PEER HOLDS: whoever has it can sign jobs that every runner will execute. So:
//   1. The NEW box (the requester) makes a one-time X25519 key pair and asks a peer it already knows (one of its own peer list, never a typed URL):
//      POST <peer>/peerkey/ask { name, pub }. It shows a CODE, the first 50 bits of sha256(pub) in base32 ("ABCDE-FGHJK").
//   2. The HOLDER keeps the ask in memory (at most 4, ten minutes each) and lists it ONLY to a browser on the holder itself (`isLocal`, the
//      socket address: not the LAN exemption and not a session token, because with auth off a token check passes everyone).
//   3. The owner, at the holder, TYPES THE CODE they see on the new box and presses Approve. The code is the requester's public key's fingerprint, so a
//      machine in the middle that swapped in its own key would show a different code; 50 bits cannot be ground to match inside ten minutes.
//   4. The holder encrypts the key to the requester's public key (X25519 with a fresh key of its own, HKDF-SHA256, AES-256-GCM) and the requester
//      collects it ONCE: GET <peer>/peerkey/collect?id=..., from the same address that asked. Only the private key the requester never sent can open it.
//   5. The requester decrypts and saves it where the Brain Job Runner looks (`writeKey`), and forgets its private key.
// Nothing here runs a job, reads a file other than the key, or writes on the holder. A reject, a wrong code or the ten minutes ending drops the ask.
"use strict";
const crypto = require("crypto");

const PREFIX = "/peerkey";
const TTL_MS = 10 * 60 * 1000, MAX_ASKS = 4;
const B32 = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";          // no I, O, 0, 1: read aloud or typed from another screen
const NAME = /^[A-Za-z0-9 ._-]{1,40}$/, ID = /^[0-9a-f]{32}$/;
const owns = (u) => { const p = String(u || "").split("?")[0]; return p === PREFIX || p.startsWith(PREFIX + "/"); };

/** The fingerprint of a public key (base64 of its SPKI DER): 50 bits of sha256 as ten base32 characters, "ABCDE-FGHJK". */
function codeOf(pubB64) {
    const h = crypto.createHash("sha256").update(Buffer.from(String(pubB64), "base64")).digest();
    let bits = 0n; for (let i = 0; i < 7; i++) bits = (bits << 8n) | BigInt(h[i]);
    bits >>= 6n;                                               // 56 bits read, 50 kept
    let s = ""; for (let i = 0; i < 10; i++) { s = B32[Number(bits & 31n)] + s; bits >>= 5n; }
    return s.slice(0, 5) + "-" + s.slice(5);
}
const normCode = (c) => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^(.{5})(.{5})$/, "$1-$2");
/** A requester's public key as it is sent: base64 SPKI DER of an X25519 key, or null. */
function pubFrom(b64) {
    if (typeof b64 !== "string" || b64.length > 200) return null;
    try { const k = crypto.createPublicKey({ key: Buffer.from(b64, "base64"), format: "der", type: "spki" }); return k.asymmetricKeyType === "x25519" ? k : null; } catch (e) { return null; }
}
const kdf = (shared, salt) => Buffer.from(crypto.hkdfSync("sha256", shared, salt, Buffer.from("swek peerjobs key v1"), 32));
/** Encrypts `secret` to the requester's public key: { eph, iv, ct, tag }, all base64. `eph` is a fresh key the holder throws away. */
function seal(secret, pubB64) {
    const pub = pubFrom(pubB64); if (!pub) throw new Error("not an X25519 public key");
    const e = crypto.generateKeyPairSync("x25519"), ephB64 = e.publicKey.export({ type: "spki", format: "der" }).toString("base64");
    const key = kdf(crypto.diffieHellman({ privateKey: e.privateKey, publicKey: pub }), Buffer.from(ephB64 + "|" + pubB64));
    const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", key, iv);
    const ct = Buffer.concat([c.update(Buffer.from(String(secret), "utf8")), c.final()]);
    return { eph: ephB64, iv: iv.toString("base64"), ct: ct.toString("base64"), tag: c.getAuthTag().toString("base64") };
}
/** The requester's side of seal: the secret, or throws (a wrong key, a changed byte). */
function open(box, privateKey, pubB64) {
    const eph = pubFrom(box && box.eph); if (!eph) throw new Error("the holder's key is not X25519");
    const key = kdf(crypto.diffieHellman({ privateKey, publicKey: eph }), Buffer.from(box.eph + "|" + pubB64));
    const d = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(String(box.iv), "base64")); d.setAuthTag(Buffer.from(String(box.tag), "base64"));
    return Buffer.concat([d.update(Buffer.from(String(box.ct), "base64")), d.final()]).toString("utf8");
}
const keyOk = (k) => typeof k === "string" && k.length >= 8 && k.length <= 200 && !/[\r\n\0]/.test(k);

/**
 * deps: readKey() -> the key or "" (holder); writeKey(k) (requester); peers() -> the base URLs this box may ask; postJSON(base, path, body) and
 * getJSON(base, path) -> parsed JSON; now(); selfName().
 */
function createShare(deps) {
    const d = Object.assign({ now: Date.now, selfName: () => require("os").hostname() }, deps || {});
    const asks = new Map();      // holder: id -> { id, name, addr, pub, code, at, state: "waiting"|"approved"|"rejected", box }
    let mine = null;             // requester: { peer, id, code, pub, priv, at, state, error }
    const gc = () => { const t = d.now(); for (const [k, a] of asks) if (t - a.at > TTL_MS) asks.delete(k); if (mine && t - mine.at > TTL_MS && mine.state === "waiting") { mine.state = "expired"; mine.priv = null; } };
    const addrOf = (req) => String((req && req.socket && req.socket.remoteAddress) || "").replace(/^::ffff:/, "");

    // ---- the holder ----
    function ask(body, addr) {
        gc();
        if (!keyOk(d.readKey())) return { status: 409, body: { ok: false, error: "no-key", message: "this peer has no signing key to give" } };
        if (!body || typeof body.name !== "string" || !NAME.test(body.name)) return { status: 400, body: { ok: false, error: "name", message: "name is 1 to 40 letters, digits, spaces, dots, dashes or underscores" } };
        if (!pubFrom(body.pub)) return { status: 400, body: { ok: false, error: "pub", message: "pub must be an X25519 public key (base64 SPKI)" } };
        for (const [k, a] of asks) if (a.addr === addr && a.state === "waiting") asks.delete(k);   // a new ask from the same address replaces its old one
        if ([...asks.values()].filter((a) => a.state === "waiting").length >= MAX_ASKS) return { status: 429, body: { ok: false, error: "busy", message: "too many key requests are waiting on this peer" } };
        const id = crypto.randomBytes(16).toString("hex");
        asks.set(id, { id, name: body.name, addr, pub: body.pub, code: codeOf(body.pub), at: d.now(), state: "waiting", box: null });
        return { status: 200, body: { ok: true, id, holder: d.selfName(), expiresInS: TTL_MS / 1000 } };
    }
    function collect(id, addr) {
        gc();
        const a = ID.test(String(id)) ? asks.get(id) : null;
        if (!a || a.addr !== addr) return { status: 404, body: { ok: false, error: "unknown", message: "no such key request from this address (it may have expired)" } };
        if (a.state === "waiting") return { status: 200, body: { ok: true, state: "waiting" } };
        asks.delete(id);                                         // answered once, approved or not
        if (a.state === "rejected") return { status: 200, body: { ok: true, state: "rejected" } };
        return { status: 200, body: { ok: true, state: "approved", box: a.box } };
    }
    function pending() { gc(); return [...asks.values()].filter((a) => a.state === "waiting").map((a) => ({ id: a.id, name: a.name, addr: a.addr, at: new Date(a.at).toISOString(), expiresInS: Math.max(0, Math.round((TTL_MS - (d.now() - a.at)) / 1000)) })); }
    function decide(body, approve) {
        gc();
        const a = body && ID.test(String(body.id)) ? asks.get(body.id) : null;
        if (!a || a.state !== "waiting") return { status: 404, body: { ok: false, error: "unknown", message: "no such waiting key request" } };
        if (!approve) { a.state = "rejected"; return { status: 200, body: { ok: true, rejected: true } }; }
        if (normCode(body.code) !== a.code) { asks.delete(a.id); return { status: 409, body: { ok: false, error: "code", message: "that is not the code the requesting computer shows; the request is dropped -- ask again from that computer" } }; }
        const k = d.readKey(); if (!keyOk(k)) return { status: 409, body: { ok: false, error: "no-key", message: "this peer has no signing key to give" } };
        a.box = seal(k, a.pub); a.state = "approved";
        return { status: 200, body: { ok: true, approved: true, name: a.name } };
    }

    // ---- the requester ----
    async function request(body) {
        gc();
        const peer = body && typeof body.peer === "string" ? body.peer.replace(/\/+$/, "") : "";
        if (!peer || !d.peers().includes(peer)) return { status: 400, body: { ok: false, error: "peer", message: "peer must be one of this box's peers (the peer list)" } };
        const kp = crypto.generateKeyPairSync("x25519"), pub = kp.publicKey.export({ type: "spki", format: "der" }).toString("base64");
        const name = String(d.selfName() || "peer").replace(/[^A-Za-z0-9 ._-]/g, "").slice(0, 40) || "peer";
        const r = await d.postJSON(peer, PREFIX + "/ask", { name, pub });
        if (!r || !r.ok || !ID.test(String(r.id))) { mine = null; return { status: 502, body: { ok: false, error: "ask", message: (r && (r.message || r.error)) || "the peer did not answer" } }; }
        mine = { peer, id: r.id, code: codeOf(pub), pub, priv: kp.privateKey, at: d.now(), state: "waiting", holder: r.holder || "" };
        return { status: 200, body: { ok: true, state: "waiting", peer, holder: mine.holder, code: mine.code, expiresInS: TTL_MS / 1000 } };
    }
    async function poll() {
        gc();
        if (!mine) return { status: 200, body: { ok: true, state: "none" } };
        const view = (extra) => ({ status: 200, body: Object.assign({ ok: true, state: mine.state, peer: mine.peer, holder: mine.holder, code: mine.code }, extra || {}) });
        if (mine.state !== "waiting") return view(mine.error ? { message: mine.error } : null);
        const r = await d.getJSON(mine.peer, PREFIX + "/collect?id=" + mine.id);
        if (!r || !r.ok) { if (r && r.error === "unknown") { mine.state = "dropped"; mine.priv = null; mine.error = "the peer no longer has this request (a wrong code, a restart, or ten minutes passed)"; } return view(r && !r.unreachable ? null : { message: "the peer did not answer; still waiting" }); }
        if (r.state === "waiting") return view();
        if (r.state === "rejected") { mine.state = "rejected"; mine.priv = null; return view(); }
        try {
            const k = open(r.box, mine.priv, mine.pub); if (!keyOk(k)) throw new Error("what arrived is not a key");
            d.writeKey(k); mine.state = "saved";
        } catch (e) { mine.state = "failed"; mine.error = "could not open what the peer sent: " + (e && e.message); }
        mine.priv = null;
        return view(mine.error ? { message: mine.error } : null);
    }

    /** ctx: { sendJson, isLocal(req) (the holder's own browser), isTrusted(req) (this box's owner: the requester's routes) }. */
    async function handle(req, res, ctx) {
        const { sendJson, isLocal, isTrusted } = ctx;
        const url = new URL(req.url, "http://x"), route = url.pathname.slice(PREFIX.length) || "/", post = req.method === "POST";
        const send = (r) => sendJson(r.body, r.status);
        const body = post ? await readBody(req) : {};
        if (body && body.__bad) return sendJson({ ok: false, error: "bad-json" }, 400);
        if (route === "/ask" && post) return send(ask(body, addrOf(req)));
        if (route === "/collect" && !post) return send(collect(url.searchParams.get("id"), addrOf(req)));
        if (["/pending", "/approve", "/reject"].includes(route)) {
            if (!isLocal(req)) return sendJson({ ok: false, error: "forbidden", message: "approve a key request from a browser on this computer" }, 403);
            if (route === "/pending") return sendJson({ ok: true, hasKey: keyOk(d.readKey()), requests: pending() });
            if (!post) return sendJson({ ok: false, error: "method" }, 405);
            return send(decide(body, route === "/approve"));
        }
        if (route === "/request" || route === "/status") {
            if (!isTrusted(req)) return sendJson({ ok: false, error: "forbidden", message: "the key request is for this machine's owner" }, 403);
            if (route === "/request") return post ? send(await request(body)) : sendJson({ ok: false, error: "method" }, 405);
            return send(await poll());
        }
        return sendJson({ ok: false, error: "unknown-route", route }, 404);
    }
    return { handle, ask, collect, pending, decide, request, poll, _asks: asks, _mine: () => mine };
}
function readBody(req) {
    return new Promise((resolve) => { let s = ""; req.on("data", (x) => { s += x; if (s.length > 4096) { req.destroy(); resolve({ __bad: true }); } }); req.on("end", () => { try { resolve(s ? JSON.parse(s) : {}); } catch (e) { resolve({ __bad: true }); } }); req.on("error", () => resolve({ __bad: true })); });
}
module.exports = { PREFIX, owns, codeOf, normCode, seal, open, createShare, TTL_MS };
