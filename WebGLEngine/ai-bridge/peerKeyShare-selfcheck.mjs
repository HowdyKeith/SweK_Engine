// WebGLEngine/ai-bridge/peerKeyShare-selfcheck.mjs -- THE SIGNING KEY HANDED TO A NEW PEER, HELD (ai-bridge/peerKeyShare.js). (~0.3s)
// Two shares in one process, a holder and a requester, wired through an in-memory "network": the requester asks, the holder's owner types the code,
// the key arrives and is saved. Then every way it must NOT arrive: a wrong code, a reject, another address collecting, a swapped public key, a holder
// with no key, a peer not on the list, the ten minutes, a tampered box, and the routes' trust split (approve only from the holder's own browser).
// Sabotage log (2026-12-10, each in a scratch copy of peerKeyShare.js, restored after):
//   S1 decide() skips the code comparison                 -> section 2 "a wrong code" red by name
//   S2 collect() ignores the asking address               -> section 2 "another address" red by name
//   S3 /pending answers isTrusted instead of isLocal       -> section 4 "a LAN peer the server trusts" red by name
//   S4 codeOf keeps 20 bits instead of 50                  -> section 1 "50 bits" red by name
//   S5 open() drops setAuthTag                             -> section 2 "the key arrives and is saved" red by name (GCM refuses to finish without a tag, so nothing
//      is accepted unchecked; the tamper row stays green because it throws either way)
import { bridgeText } from "../tools/ship/bridgeText.mjs";
import { createRequire } from "node:module";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const K = require("./peerKeyShare.js");
let fails = 0; const ok = (name, cond, detail) => { console.log((cond ? "  PASS  " : "  FAIL  ") + name + (cond || detail === undefined ? "" : "  -- " + detail)); if (!cond) fails++; };

const SECRET = "correct horse battery staple 2026";
let clock = 1e12;
function rig(o = {}) {
    let saved = null; const net = {};
    const holder = K.createShare({ readKey: () => (o.noKey ? "" : SECRET), now: () => clock, selfName: () => "Greener" });
    const reqAddr = o.addr || "192.168.1.50";
    const call = async (fn) => { const r = await fn(); return r.body; };
    net.post = (b, p, body) => call(async () => (p === "/peerkey/ask" ? holder.ask(o.swapPub ? { ...body, pub: o.swapPub } : body, reqAddr) : { body: { ok: false } }));
    net.get = (b, p) => call(async () => holder.collect(new URL("http://x" + p).searchParams.get("id"), o.collectAddr || reqAddr));
    const asker = K.createShare({ readKey: () => "", writeKey: (k) => { saved = k; }, peers: () => ["http://greener:8787"], postJSON: net.post, getJSON: net.get, now: () => clock, selfName: () => "MacBook" });
    return { holder, asker, saved: () => saved };
}

console.log("1. the code");
{
    const kp = crypto.generateKeyPairSync("x25519"), pub = kp.publicKey.export({ type: "spki", format: "der" }).toString("base64"), c = K.codeOf(pub);
    ok("ten base32 characters in two groups, no I/O/0/1", /^[A-HJ-NP-Z2-9]{5}-[A-HJ-NP-Z2-9]{5}$/.test(c), c);
    ok("50 bits: 2000 keys give 2000 different codes, and the 50th bit is used (codes differ in their first character)",
        (() => { const s = new Set(), f = new Set(); for (let i = 0; i < 2000; i++) { const p = crypto.generateKeyPairSync("x25519").publicKey.export({ type: "spki", format: "der" }).toString("base64"), cc = K.codeOf(p); s.add(cc); f.add(cc[0]); } return s.size === 2000 && f.size > 20; })());
    ok("typed loosely (lower case, no dash, spaces) it still matches", K.normCode(" " + c.toLowerCase().replace("-", "") + " ") === c);
}

console.log("\n2. asked, approved with the code, received -- and every way it must not arrive");
{
    let R = rig(); let r = await R.asker.request({ peer: "http://greener:8787" });
    ok("the request names the holder and shows a code", r.status === 200 && r.body.state === "waiting" && r.body.holder === "Greener" && /^[A-Z2-9]{5}-[A-Z2-9]{5}$/.test(r.body.code));
    const code = r.body.code, p = R.holder.pending();
    ok("the holder lists it with the asker's name and address, and NOT its code", p.length === 1 && p[0].name === "MacBook" && p[0].addr === "192.168.1.50" && !("code" in p[0]) && !JSON.stringify(p).includes(code));
    ok("before approval the asker is still waiting and nothing is saved", (await R.asker.poll()).body.state === "waiting" && R.saved() === null);
    r = R.holder.decide({ id: p[0].id, code: code.toLowerCase() }, true);
    ok("approved with the code", r.status === 200 && r.body.approved);
    r = await R.asker.poll();
    ok("the key arrives and is saved, exactly", r.body.state === "saved" && R.saved() === SECRET, JSON.stringify(r.body));
    ok("it is collected once: the holder forgets it", R.holder._asks.size === 0 && R.holder.collect(p[0].id, "192.168.1.50").status === 404);
    ok("the asker forgets its private key", R.asker._mine().priv === null);

    R = rig(); r = await R.asker.request({ peer: "http://greener:8787" });
    const id = R.holder.pending()[0].id, wrong = r.body.code.replace(/^./, (ch) => (ch === "A" ? "B" : "A"));
    r = R.holder.decide({ id, code: wrong }, true);
    ok("a wrong code: refused, the request dropped, nothing sent", r.status === 409 && R.holder._asks.size === 0 && (await R.asker.poll()).body.state === "dropped" && R.saved() === null);

    R = rig(); await R.asker.request({ peer: "http://greener:8787" }); R.holder.decide({ id: R.holder.pending()[0].id }, false);
    ok("rejected: the asker hears so, nothing saved", (await R.asker.poll()).body.state === "rejected" && R.saved() === null);

    R = rig({ collectAddr: "192.168.1.66" }); r = await R.asker.request({ peer: "http://greener:8787" }); R.holder.decide({ id: R.holder.pending()[0].id, code: r.body.code }, true);
    ok("another address collecting an approved request gets nothing", (await R.asker.poll()).body.state === "dropped" && R.saved() === null && [...R.holder._asks.values()][0].state === "approved");

    const mitm = crypto.generateKeyPairSync("x25519"), mitmPub = mitm.publicKey.export({ type: "spki", format: "der" }).toString("base64");
    R = rig({ swapPub: mitmPub }); r = await R.asker.request({ peer: "http://greener:8787" });
    const shown = r.body.code, mitmCode = K.codeOf(mitmPub);
    ok("a public key swapped on the way: the asker's screen and the code that would approve it differ", shown !== mitmCode && R.holder.decide({ id: R.holder.pending()[0].id, code: shown }, true).status === 409);

    R = rig({ noKey: true }); r = await R.asker.request({ peer: "http://greener:8787" });
    ok("a holder with no key refuses the ask", r.status === 502 && /no signing key/.test(r.body.message));

    R = rig(); r = await R.asker.request({ peer: "http://evil.example:80" });
    ok("a peer not on this box's list is not asked", r.status === 400 && R.holder._asks.size === 0);

    R = rig(); r = await R.asker.request({ peer: "http://greener:8787" }); clock += K.TTL_MS + 1;
    ok("after ten minutes: gone on the holder, expired on the asker", R.holder.pending().length === 0 && (await R.asker.poll()).body.state === "expired");
    clock += 1;

    R = rig(); for (let i = 0; i < 6; i++) R.holder.ask({ name: "x" + i, pub: crypto.generateKeyPairSync("x25519").publicKey.export({ type: "spki", format: "der" }).toString("base64") }, "10.0.0." + i);
    ok("at most four waiting asks", R.holder.pending().length === 4);
    const pk = crypto.generateKeyPairSync("x25519").publicKey.export({ type: "spki", format: "der" }).toString("base64");
    R = rig(); R.holder.ask({ name: "a", pub: pk }, "10.0.0.9"); R.holder.ask({ name: "b", pub: pk }, "10.0.0.9");
    ok("a new ask from the same address replaces its old one", R.holder.pending().length === 1 && R.holder.pending()[0].name === "b");
    ok("names and keys are checked", R.holder.ask({ name: "<script>", pub: pk }, "1.1.1.1").status === 400 && R.holder.ask({ name: "ok", pub: "AAAA" }, "1.1.1.1").status === 400 &&
        R.holder.ask({ name: "ok", pub: crypto.generateKeyPairSync("ed25519").publicKey.export({ type: "spki", format: "der" }).toString("base64") }, "1.1.1.1").status === 400);
}

console.log("\n3. the box");
{
    const kp = crypto.generateKeyPairSync("x25519"), pub = kp.publicKey.export({ type: "spki", format: "der" }).toString("base64");
    const box = K.seal(SECRET, pub);
    ok("opens with the right private key", K.open(box, kp.privateKey, pub) === SECRET);
    ok("does not carry the key in clear", !JSON.stringify(box).includes(SECRET) && !JSON.stringify(box).includes(Buffer.from(SECRET).toString("base64")));
    const other = crypto.generateKeyPairSync("x25519");
    let threw = false; try { K.open(box, other.privateKey, pub); } catch (e) { threw = true; }
    ok("another private key cannot open it", threw);
    const ct = Buffer.from(box.ct, "base64"); ct[0] ^= 1; threw = false; try { K.open({ ...box, ct: ct.toString("base64") }, kp.privateKey, pub); } catch (e) { threw = true; }
    ok("a changed byte is refused (GCM tag)", threw);
}

console.log("\n4. the routes: who may call which");
{
    const holder = K.createShare({ readKey: () => SECRET, peers: () => [], postJSON: async () => ({}), getJSON: async () => ({}) });
    const call = async (method, url, { local = false, trusted = false, body } = {}) => {
        const chunks = body ? [Buffer.from(JSON.stringify(body))] : [];
        const req = { method, url, socket: { remoteAddress: "192.168.1.9" }, on: (ev, f) => { if (ev === "data") chunks.forEach(f); if (ev === "end") setImmediate(f); return req; }, destroy() {} };
        let out = null; await holder.handle(req, null, { sendJson: (b, s = 200) => { out = { s, b }; }, isLocal: () => local, isTrusted: () => trusted });
        return out;
    };
    ok("/pending refuses a LAN peer the server trusts (isTrusted true, isLocal false)", (await call("GET", "/peerkey/pending", { trusted: true })).s === 403);
    ok("/approve refuses the same", (await call("POST", "/peerkey/approve", { trusted: true, body: { id: "0".repeat(32), code: "AAAAA-AAAAA" } })).s === 403);
    ok("/pending answers a browser on this computer", (await call("GET", "/peerkey/pending", { local: true })).s === 200);
    ok("/request and /status are the owner's", (await call("POST", "/peerkey/request", { body: { peer: "x" } })).s === 403 && (await call("GET", "/peerkey/status")).s === 403);
    ok("/ask answers any peer (it carries nothing back but an id)", (await call("POST", "/peerkey/ask", { body: { name: "Mac", pub: crypto.generateKeyPairSync("x25519").publicKey.export({ type: "spki", format: "der" }).toString("base64") } })).s === 200);
    ok("owns() takes /peerkey and nothing near it", K.owns("/peerkey/ask") && K.owns("/peerkey") && !K.owns("/peerkeys") && !K.owns("/peerjobs/key"));
}

console.log("\n5. the page and the server");
{
    const fs = require("node:fs"), path = require("node:path"), here = path.dirname(fileURLToPath(import.meta.url));
    const S = bridgeText(path.join(here, "server.js")), H = fs.readFileSync(path.join(here, "..", "server.html"), "utf8");
    ok("the server hands the holder routes the socket check, not the LAN exemption", /peerKeyShare\.handle\(req, res, \{ sendJson, isLocal: _isLocalReq, isTrusted: _isTrustedReq \}\)/.test(S));
    ok("the requester may only ask this box's own peers", /peers: \(\) => _chatPeers\(\)/.test(S));
    ok("the page has the request button and the holder's approval box with a code field", H.includes('id="pkAsk"') && H.includes('id="pkReqs"') && H.includes("data-pkcode") && /post\("request",\{peer:p\}\)/.test(H));
}

console.log(fails ? `\n${fails} FAILED` : "\nALL GREEN");
process.exit(fails ? 1 : 0);
