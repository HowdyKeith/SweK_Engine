"use strict";
// WebGLEngine/ai-bridge/flyVisits.js -- 2026-12-30 -- THE FLIES OF THIS VOXEL WORLD VISIT ANOTHER SWEK'S, on the same network. The owner: "Your family visits a friend".
//
// A page here says who goes (names, ages, what they have from their parents: no more than that leaves this computer). This bridge asks the other one; the owner there sees who comes, with a number both screens show, and says yes or no EACH TIME: nothing
// is kept for the next. The page there lets them in, and when their days are over it says how it went, which this bridge asks for whenever the page here wants to know. So the two worlds never touch: a visitor is a new fly there with the old one's name.
//   NOBODY IS LOST: whatever goes wrong (the other one is off, says no, forgets, takes too long), the trip is over and they come home as they left.
//   A SECRET is made for each visit and crosses the network once, when it asks; each call after that is signed with it over a number that is good once. Not encrypted here, as with ai-bridge/tvPeers.js: who reads all of the house's network could read the names of flies.
//   Only from the same network or the same computer, never through a tunnel, never from a web page (server.js). What comes from another bridge is taken apart and made anew: plain letters, numbers in their range, so many and no more.
// All of it is in memory: a bridge that is started again knows of no visit, and both sides then send everybody home.
// createFlyVisits({ me, peers, now }): for the traveller around(), go(id, party), trip(), home(); for the host hello(), ask(d, ip), known(header, what), stands(key), recall(key), guests(), answer(key, yes), take(key, who), done(key, news).
// Gate: tools/ship/flyVisit-selfcheck.mjs.
const crypto = require("crypto"), http = require("http"), https = require("https");
const WAIT = 5 * 60e3, DOOR = 30 * 60e3, STAY = 3 * 3600e3, LOST = 5 * 60e3, REFUSED = 2 * 60e3, NONCE = 60e3, PENDING = 3, MOST = 3;   // ms: how long an asking stands; how long they wait to be let in; the longest visit; how long the other one may be silent; how long a no does; how long a number is good. askings at once; how many travel
const GENES = { size: [0.75, 1.3], pace: [0.7, 1.4], appetite: [0.6, 1.6], wary: [0.2, 1], span: [0.6, 1.6] };   // world/flyLife.mjs; the gate holds the two together
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex"), keyOf = (secret) => sha("swek-fly-key:" + secret).slice(0, 24), codeOf = (secret) => String(parseInt(sha("swek-fly-code:" + secret).slice(0, 8), 16) % 10000).padStart(4, "0"), sign = (secret, nonce, what) => crypto.createHmac("sha256", secret).update(nonce + "\n" + what).digest("hex"), same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const plain = (s, n = 40) => String(s == null ? "" : s).replace(/[^\p{L}\p{N} ._'()-]/gu, "").trim().slice(0, n), num = (v, a, b, or) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : or);
/** Who comes, made anew from what another one said; null when it is no such thing. */
function partyOf(list) { if (!Array.isArray(list) || !list.length || list.length > MOST) return null; const out = list.map((p) => (p && typeof p === "object" && plain(p.name, 20) && p.genes && typeof p.genes === "object" ? { name: plain(p.name, 20), female: !!p.female, age: num(p.age, 5, 80, 6), genes: Object.fromEntries(Object.entries(GENES).map(([k, [a, b]]) => [k, num(p.genes[k], a, b, 1)])) } : null)); return out.every(Boolean) ? out : null; }
const BY = ["age", "water", "fall", "touched", "hunger", "spider"];
/** How it went for each of them, in the order they were sent: { let, days, alive, by, kids: [names] }. */
function newsOf(d, many) { const one = (p) => { p = p && typeof p === "object" ? p : {}; return { let: p.let === true, days: num(p.days, 0, 60, 0), alive: p.alive !== false, by: BY.includes(p.by) ? p.by : "", kids: (Array.isArray(p.kids) ? p.kids : []).slice(0, 8).map((n) => plain(n, 20)).filter(Boolean) }; }; return Array.isArray(d) ? Array.from({ length: many }, (_, i) => one(d[i])) : null; }

function createFlyVisits({ me, peers, now = Date.now }) {
    const visits = new Map(), refused = new Map(), nonces = new Map(), seen = new Map(); let trip = null;
    const old = () => { for (const [k, v] of visits) { const t = now() - v.at; if ((v.state === "asked" && t > WAIT) || (v.state === "allowed" && t > DOOR) || (v.state === "there" && t > STAY + DOOR) || (["over", "no"].includes(v.state) && t > STAY)) visits.delete(k); } for (const [k, t] of refused) if (now() - t > REFUSED) refused.delete(k); for (const [k, t] of nonces) if (now() - t > NONCE) nonces.delete(k); };
    const fresh = () => { if (nonces.size > 500) nonces.delete(nonces.keys().next().value); const nonce = crypto.randomBytes(16).toString("hex"); nonces.set(nonce, now()); return nonce; };

    // ---- THE HOST: another one's flies come here ----
    function hello() { old(); return { ok: true, flies: 1, ...me(), nonce: fresh() }; }
    function ask({ id, name, secret, party } = {}, ip = "") {
        old(); const who = partyOf(party); if (!/^[0-9a-f]{16}$/.test(String(id)) || !/^[0-9a-f]{64}$/.test(String(secret)) || !who) return { ok: false, error: "not an asking" }; const key = keyOf(secret); if (visits.has(key)) return { ok: true, state: visits.get(key).state }; if (refused.has(ip)) return { ok: false, state: "no", error: "it said no a moment ago" };
        for (const [k, v] of visits) if (v.ip === ip && v.state === "asked") visits.delete(k); if ([...visits.values()].filter((v) => ["asked", "allowed", "there"].includes(v.state)).length >= PENDING) return { ok: false, error: "it has too many guests already" };
        visits.set(key, { id, name: plain(name) || "Another SweK", secret, ip, party: who, state: "asked", at: now(), news: null, recall: false }); return { ok: true, state: "asked" };
    }
    /** Whether a call was signed with the secret of a visit; the number is used up. header: "<key> <number> <signature>". */
    function known(header, what) { old(); const [key, nonce, sig] = String(header || "").split(" "), v = visits.get(key); return v && nonces.delete(nonce) && same(sig, sign(v.secret, nonce, what)) ? key : null; }
    const stands = (key) => { const v = visits.get(key); return v ? { ok: true, state: v.state, news: v.news } : { ok: false, state: "unknown" }; };
    /** Their own calls them home. One that is still at the door is gone at once. */
    function recall(key) { const v = visits.get(key); if (!v) return { ok: false, state: "unknown" }; v.recall = true; if (["asked", "allowed"].includes(v.state)) { v.state = "over"; v.at = now(); } return stands(key); }
    /** For the owner's own pages: who asks, who is at the door and who is there. */
    function guests() { old(); return { ok: true, ...me(), guests: [...visits].filter(([, v]) => ["asked", "allowed", "there"].includes(v.state)).map(([key, v]) => ({ key, name: v.name, ip: v.ip, code: codeOf(v.secret), state: v.state, party: v.party, recall: v.recall })) }; }
    function answer(key, yes) { old(); const v = visits.get(key); if (!v || v.state !== "asked") return { ok: false, error: "nobody asks any more" }; v.state = yes ? "allowed" : "no"; v.at = now(); if (!yes) refused.set(v.ip, now()); return { ok: true }; }
    /** A page lets them in: the first one that does has them. */
    function take(key) { old(); const v = visits.get(key); if (!v || v.state !== "allowed") return { ok: false, error: "they are not at the door" }; v.state = "there"; v.at = now(); return { ok: true, party: v.party }; }
    function done(key, news) { const v = visits.get(key); if (!v || v.state !== "there") return { ok: false, error: "they are not here" }; v.state = "over"; v.at = now(); v.news = newsOf(news, v.party.length); return { ok: true }; }

    // ---- THE TRAVELLER: ours go to another one ----
    const call = (base, where, { headers = {}, body = null, ms = 2500 } = {}) => new Promise((ok) => {
        let u; try { u = new URL(where, base); } catch (e) { return ok({ ok: false, silent: true }); } const text = body ? JSON.stringify(body) : null, q = (u.protocol === "https:" ? https : http).request(u, { method: text ? "POST" : "GET", headers: { ...headers, ...(text ? { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(text) } : {}) } }, (r) => { let d = ""; r.setEncoding("utf8"); r.on("data", (c) => { d += c; if (d.length > 1e5) q.destroy(); }); r.on("end", () => { try { const j = JSON.parse(d); ok(j && typeof j === "object" ? j : { ok: false, silent: true }); } catch (e) { ok({ ok: false, silent: true }); } }); r.on("error", () => ok({ ok: false, silent: true })); });
        const t = setTimeout(() => { q.destroy(); ok({ ok: false, silent: true }); }, ms); q.on("close", () => clearTimeout(t)); q.on("error", () => ok({ ok: false, silent: true })); q.end(text || undefined);
    });
    /** The other SweKs that answer and know of this: each once, never ourselves. */
    async function around() { const urls = [...new Set(peers())].slice(0, 12), hi = await Promise.all(urls.map((u) => call(u, "/fly/peer/hello", { ms: 1800 }))); hi.forEach((h, i) => { if (h.ok && h.flies && /^[0-9a-f]{16}$/.test(String(h.id)) && h.id !== me().id) seen.set(h.id, { id: h.id, name: plain(h.name) || "Another SweK", url: urls[i], at: now() }); }); return { ok: true, friends: [...seen.values()].filter((p) => now() - p.at < 60e3).map(({ id, name }) => ({ id, name })) }; }
    const told = () => (trip ? { ok: true, trip: { no: trip.no, id: trip.id, name: trip.name, code: codeOf(trip.secret), state: trip.state, why: trip.why, news: trip.news } } : { ok: true, trip: null }), end = (why, news = null) => { trip.state = "over"; trip.why = why; trip.news = news; };
    async function go(id, party) {
        const who = partyOf(party); if (!who) return { ok: false, error: "nobody to send" }; if (trip && trip.state !== "over") return { ok: false, error: "some of them are away already" }; if (!seen.has(id)) await around(); const p = seen.get(id); if (!p) return { ok: false, error: "that computer does not answer any more" };
        const secret = crypto.randomBytes(32).toString("hex"), r = await call(p.url, "/fly/peer/ask", { body: { ...me(), secret, party: who }, ms: 4000 }); if (!r.ok) return { ok: false, error: plain(r.error, 80) || "it did not answer" }; trip = { no: secret.slice(0, 8) /* tells the page which trip this is; the rest stays here */, id, name: p.name, url: p.url, secret: secret, many: who.length, state: "asked", why: "", news: null, at: now(), heard: now() }; return told();
    }
    const signed = async (what) => { const h = await call(trip.url, "/fly/peer/hello"); if (!h.ok || h.id !== trip.id) return { ok: false, silent: true }; return call(trip.url, "/fly/peer/" + what, { headers: { "x-swek-fly": `${keyOf(trip.secret)} ${h.nonce} ${sign(trip.secret, h.nonce, what)}` }, ...(what === "recall" ? { body: {} } : {}) }); };
    function hear(r) { if (!trip || trip.state === "over") return; const t = now(); if (r.silent) { if (t - trip.heard > LOST) end("silent"); return; } trip.heard = t; if (r.state === "over") end("", newsOf(r.news, trip.many)); else if (r.state === "no") end("no"); else if (["asked", "allowed", "there"].includes(r.state)) { trip.state = r.state; if (t - trip.at > STAY + DOOR) end("long"); } else end("forgot"); }
    let busy = null; /** How the trip stands; asks the other one, one call at a time. */
    async function where() { if (!trip || trip.state === "over") return told(); busy = busy || signed("stands").then(hear).finally(() => { busy = null; }); await busy; return told(); }
    /** Call them home: at once when they are not in yet or nobody answers; else when the page there has let them go. */
    async function home() { if (!trip || trip.state === "over") return told(); const r = await signed("recall"); if (trip && trip.state !== "over") { if (r.silent) end("silent"); else hear(r); } return told(); }
    /** The page has them back: it is forgotten. */
    function back(no) { if (trip && trip.no === no && trip.state === "over") trip = null; return { ok: true }; }
    return { hello, ask, known, stands, recall, guests, answer, take, done, around, go, where, home, back };
}
module.exports = { createFlyVisits, partyOf, newsOf, keyOf, codeOf, sign, GENES, MOST };
