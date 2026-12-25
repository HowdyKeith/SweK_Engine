"use strict";
// WebGLEngine/ai-bridge/routes/town.js -- 2026-12-24 -- FRIENDS IN AVATAR TOWN (avatar-town.html, ui/townFriends.mjs).
//
// A friend opens this engine's own link to the town, so this bridge is where you meet: each page says where it is a few times a second and is told where the others are. Nothing is written
// to disk and nothing is sent anywhere else. A room is a word in the link; it is made by the first who comes and is gone when the last has left.
//   POST /town/step    { room, key, name, avatar, x, z, y, head, doing, aboard, hands, since, say }  ->  { ok, you, folk, lines, at }
//   GET  /town/invite  this computer only: the addresses a friend could open
//   GET, POST /town/home   the owner's real lamps and switches: ai-bridge/townHome.js says what is on the list and who may use it
//   GET, POST /town/clip, GET /town/clip/<name>   a film on its way to a TV (ai-bridge/townClips.js): this computer and its own network only
// WHAT A STRANGER WITH THE LINK CAN DO: be seen, and say a line of text. What they send is held to numbers, short plain text and the path of a .glb on this bridge, and is only ever drawn.
// `key` is a page's own secret, so that nobody can move somebody else; the others are given a number in its place. Gate: tools/ship/townFriends-selfcheck.mjs.
//
// 2026-12-24 -- THE PHYSICS LAB'S YARD (world/labYard.mjs, ui/townLab.mjs). One page in the room runs the experiment and says where its points are; this passes them on to whoever has not had
// them, and passes on to that page what the others would like turned. `lab` in a step: { see, take?, own?, ask? }; in the answer: { by, run, id, set, status, q, quiet, things, look?, frames, asks?, has? }.
// Everything in it is held to numbers, a few short words and a size, because the others draw it; a look that does not add up is refused whole, so that no page is asked to draw a billion dots.
const GONE = 9000, MOST = 8, ROOMS = 24, KEEP = 40, rooms = new Map();
// a path on this bridge only: "//host/a.glb" is another site's address, and one that climbs is nobody's
const num = (v, lo, hi) => (Number.isFinite(+v) ? Math.max(lo, Math.min(hi, +v)) : 0), text = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, " ").trim().slice(0, n);
const glb = (v) => (/^\/(?!\/)(?!.*\.\.)[\w/ .()-]{1,160}\.glb$/i.test(String(v || "")) ? String(v) : ""), roomOf = (v) => (/^[a-z0-9-]{3,24}$/.test(String(v || "")) ? String(v) : "");

const HANDS = /^(?:[lr][A-Za-z0-9_-]{43}){1,2}$/;   // 2026-12-24 -- a headset wearer's hands, as world/townHands.mjs writes them: 44 letters each

// ---- the lab's yard
const LAB = { POINTS: 3300, LINKS: 9000, FACES: 9000, FRAME: 27000, FRAMES: 5, THINGS: 16, ASKS: 24 }, whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi, listed = (v, most, ok) => Array.isArray(v) && v.length <= most && v.every(ok);
const runOf = (v) => (/^[a-z0-9]{4,24}$/.test(String(v || "")) ? String(v) : ""), nameOf = (v) => (/^[a-z0-9-]{2,30}$/.test(String(v || "")) ? String(v) : "");
const setOf = (v) => { const out = {}; for (const [k, x] of Object.entries(v && typeof v === "object" ? v : {}).slice(0, 12)) if (/^[A-Za-z][A-Za-z0-9]{0,19}$/.test(k) && Number.isFinite(x)) out[k] = x; return out; };
/** What an experiment looks like, copied field by field, or null when any of it is not what world/labYard.mjs writes. */
function lookOf(l) {
    if (!l || typeof l !== "object" || !whole(l.n, 1, LAB.POINTS) || !whole(l.key, 1, 1e9)) return null; const runs = (v, ok) => Array.isArray(v) && v.length <= 2 * LAB.POINTS && v.length % 2 === 0 && v.every((x, i) => (i % 2 ? ok(x) : whole(x, 1, LAB.POINTS))) && v.reduce((a, x, i) => a + (i % 2 ? 0 : x), 0) === l.n, colour = (x) => whole(x, 0, 0xffffff);
    if (!runs(l.ball, (x) => Number.isFinite(x) && x >= 0 && x <= 6) || !runs(l.cols, colour)) return null;
    if (!listed(l.chains, LAB.LINKS, (c) => Array.isArray(c) && c.length === 2 && whole(c[0], 0, l.n - 2) && whole(c[1], 1, l.n - 1 - c[0])) || l.chains.reduce((a, c) => a + c[1], 0) > LAB.LINKS) return null;
    if (!listed(l.pairs, LAB.LINKS, (c) => Array.isArray(c) && c.length === 2 && c.every((i) => whole(i, 0, l.n - 1))) || !listed(l.faces, LAB.FACES, (i) => whole(i, 0, l.n - 1)) || l.faces.length % 3) return null;
    if (!listed(l.props, 12, (p) => Array.isArray(p) && p.length <= 10 && /^[a-z]{2,8}$/.test(p[0]) && p.slice(1).every((x) => Number.isFinite(x) && Math.abs(x) <= 0xffffff)) || !Number.isFinite(l.bar) || l.bar < 0 || l.bar > 1 || !colour(l.skin)) return null;
    return { key: l.key, n: l.n, ball: l.ball, cols: l.cols, chains: l.chains, pairs: l.pairs, bar: l.bar, faces: l.faces, skin: l.skin, flat: l.flat === true, cube: l.cube === true, props: l.props };
}
/** One page's word about the yard. Whoever takes it runs it, and only they are believed about where its points are. */
function labIn(r, p, d, now) {
    const t = d.take, o = d.own, a = d.ask; let L = r.lab;
    if (t && typeof t === "object" && runOf(t.run) && nameOf(t.id) && !(L && L.run === t.run)) L = r.lab = { by: p.n, run: runOf(t.run), id: nameOf(t.id), set: setOf(t.set), status: "", things: [], look: null, frames: [], q: L ? L.q : 0, asks: [], at: now };
    if (!L) return; if (o && typeof o === "object" && L.by === p.n && o.run === L.run) { L.at = now;
        if (o.set) L.set = setOf(o.set); if (typeof o.status === "string") L.status = text(o.status, 600); if (listed(o.things, LAB.THINGS, (q) => Array.isArray(q) && q.length === 4 && q.every((x) => Number.isFinite(x) && Math.abs(x) < 50))) L.things = o.things; if (o.look) L.look = lookOf(o.look) || L.look;
        for (const f of Array.isArray(o.frames) ? o.frames.slice(0, LAB.FRAMES) : []) if (Array.isArray(f) && Number.isFinite(f[0]) && whole(f[1], 1, 1e9) && typeof f[2] === "string" && f[2].length <= LAB.FRAME && /^[A-Za-z0-9+/]*={0,2}$/.test(f[2])) L.frames.push([++L.q, f[0], f[1], f[2]]); while (L.frames.length > LAB.FRAMES) L.frames.shift();
    }
    if (L.by !== p.n && Array.isArray(a)) for (const q of a.slice(0, 8)) if (Array.isArray(q) && Object.keys(setOf({ [q[0]]: q[1] })).length && L.asks.length < LAB.ASKS) L.asks.push([q[0], q[1]]);
}
/** What this page has not had yet. A guest's brain asks only for the things it would see. */
function labOut(r, p, see, now) {
    const L = r.lab; if (!L) return null; if (L.by && ![...r.folk.values()].some((q) => q.n === L.by)) L.by = 0;   // whoever ran it has gone: the others see that, and one of them starts it again
    if (see.things === true) return { by: L.by, run: L.run, things: L.things }; const out = { by: L.by, run: L.run, id: L.id, set: L.set, status: L.status, q: L.q, quiet: now - L.at }; if (L.by === p.n) return { ...out, has: L.look ? L.look.key : 0, asks: L.asks.splice(0) };
    const same = see.run === L.run; if (L.look && !(same && see.look === L.look.key)) out.look = L.look; return { ...out, things: L.things, frames: L.frames.filter((f) => !same || !(f[0] <= see.q)).map(([, t, k, b]) => [t, k, b]) };
}

function step(d, now = Date.now()) {
    const id = roomOf(d.room), key = text(d.key, 64); if (!id || key.length < 12) return [{ ok: false, error: "a room and a key are needed" }, 400];
    for (const [k, r] of rooms) { for (const [q, p] of r.folk) if (now - p.at > GONE) r.folk.delete(q); if (!r.folk.size) rooms.delete(k); }
    let r = rooms.get(id); if (!r) { if (rooms.size >= ROOMS) return [{ ok: false, error: "every room is taken" }, 503]; rooms.set(id, r = { folk: new Map(), lines: [], next: 1, said: 1 }); }
    let p = r.folk.get(key); if (!p) { if (r.folk.size >= MOST) return [{ ok: false, error: `this town is full: ${MOST} at once` }, 503]; r.folk.set(key, p = { n: r.next++, spoke: 0 }); }
    if (d.leave === true) { r.folk.delete(key); if (!r.folk.size) rooms.delete(id); return [{ ok: true, you: p.n, folk: [], lines: [], at: r.said - 1 }, 200]; }
    Object.assign(p, { at: now, name: text(d.name, 24) || "Friend", avatar: glb(d.avatar), x: num(d.x, -300, 300), y: num(d.y, -5, 10), z: num(d.z, -300, 300), head: num(d.head, -1e4, 1e4), doing: text(d.doing, 40), aboard: d.aboard === true, hands: HANDS.test(d.hands) ? d.hands : "" });
    const lab = d.lab && typeof d.lab === "object" ? d.lab : null; if (lab) labIn(r, p, lab, now);
    const line = text(d.say, 200); if (line && now - p.spoke > 700) { p.spoke = now; r.lines.push({ id: r.said++, n: p.n, name: p.name, text: line }); if (r.lines.length > KEEP) r.lines.shift(); }
    const since = Number.isInteger(d.since) ? d.since : r.said - 1;   // whoever has just come is not told what was said before
    return [{ ok: true, you: p.n, at: r.said - 1, lines: r.lines.filter((l) => l.id > since && l.n !== p.n).map(({ id: i, n, name, text: t }) => ({ id: i, n, name, text: t })), folk: [...r.folk.values()].filter((q) => q !== p).map(({ n, name, avatar, x, y, z, head, doing, aboard, hands }) => ({ n, name, avatar, x, y, z, head, doing, aboard, ...(hands ? { hands } : {}) })), ...(lab ? { lab: labOut(r, p, lab.see && typeof lab.see === "object" ? lab.see : {}, now) } : {}) }, 200];
}
/** A wish for a real lamp comes from a page of this bridge: a page on any other site is refused, whoever has it open. */
const fromHere = (req) => { const h = req.headers || {}; if (/^cross-/.test(h["sec-fetch-site"] || "") || h["sec-fetch-site"] === "same-site") return false; if (!h.origin) return true; try { return new URL(h.origin).host === h.host; } catch (e) { return false; } };
module.exports = function townRoutes(req, res, { sendJson, readJson, _isTrustedReq, _isRemoteReq = () => false, links, home = null, clips = null, owner = () => false }) {
    const u = req.url.split("?")[0]; if (!u.startsWith("/town/")) return false;
    if (u === "/town/home" && home && (req.method === "GET" || req.method === "POST")) {
        const mine = owner(req), broke = (e) => sendJson({ ok: false, error: String((e && e.message) || e) }, 500); if (req.method === "GET") { home.list({ mine }).then((l) => sendJson(l)).catch(broke); return true; }
        if (!fromHere(req)) { sendJson({ ok: false, error: "not from this page" }, 403); return true; } readJson((d) => home.act(d && typeof d === "object" ? d : {}, { mine }).then(([o, code]) => sendJson(o, code)).catch(broke)); return true;
    }
    if (clips && (u === "/town/clip" || u.startsWith("/town/clip/"))) {
        const mine = owner(req), get = req.method === "GET" || req.method === "HEAD"; if (u === "/town/clip" && get) { sendJson({ ok: true, yours: mine, largest: clips.largest }); return true; } if (!mine || (!get && !fromHere(req))) { sendJson({ ok: false, error: mine ? "not from this page" : "only the computer that runs this engine, and its own network" }, 403); return true; }
        if (get) { clips.serve(req, res, u.slice(11)); return true; } if (req.method === "POST" && u === "/town/clip") { clips.take(req).then(([o, code]) => sendJson(o, code)).catch((e) => sendJson({ ok: false, error: String((e && e.message) || e) }, 500)); return true; } sendJson({ ok: false, error: "GET or POST" }, 405); return true;
    }
    if (u === "/town/step" && req.method === "POST") { readJson((d) => sendJson(...step(d && typeof d === "object" ? d : {}))); return true; }
    if (u === "/town/invite" && req.method === "GET") { if (_isRemoteReq(req) || !_isTrustedReq(req)) { // a tunnel's visitors arrive from this very computer, so being local is not enough
        sendJson({ ok: false, error: "local only" }, 403); return true; } sendJson({ ok: true, ...links() }); return true; }
    return false;
};
module.exports.step = step; module.exports.rooms = rooms; module.exports.LIMITS = { GONE, MOST, ROOMS, KEEP, LAB }; module.exports.lookOf = lookOf;
