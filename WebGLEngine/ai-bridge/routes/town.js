"use strict";
// WebGLEngine/ai-bridge/routes/town.js -- 2026-12-24 -- FRIENDS IN AVATAR TOWN (avatar-town.html, ui/townFriends.mjs).
//
// A friend opens this engine's own link to the town, so this bridge is where you meet: each page says where it is a few times a second and is told where the others are. Nothing is written
// to disk and nothing is sent anywhere else. A room is a word in the link; it is made by the first who comes and is gone when the last has left.
//   POST /town/step    { room, key, name, avatar, x, z, y, head, doing, aboard, since, say }  ->  { ok, you, folk, lines, at }
//   GET  /town/invite  this computer only: the addresses a friend could open
// WHAT A STRANGER WITH THE LINK CAN DO: be seen, and say a line of text. What they send is held to numbers, short plain text and the path of a .glb on this bridge, and is only ever drawn.
// `key` is a page's own secret, so that nobody can move somebody else; the others are given a number in its place. Gate: tools/ship/townFriends-selfcheck.mjs.
const GONE = 9000, MOST = 8, ROOMS = 24, KEEP = 40, rooms = new Map();
// a path on this bridge only: "//host/a.glb" is another site's address, and one that climbs is nobody's
const num = (v, lo, hi) => (Number.isFinite(+v) ? Math.max(lo, Math.min(hi, +v)) : 0), text = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, " ").trim().slice(0, n);
const glb = (v) => (/^\/(?!\/)(?!.*\.\.)[\w/ .()-]{1,160}\.glb$/i.test(String(v || "")) ? String(v) : ""), roomOf = (v) => (/^[a-z0-9-]{3,24}$/.test(String(v || "")) ? String(v) : "");

function step(d, now = Date.now()) {
    const id = roomOf(d.room), key = text(d.key, 64); if (!id || key.length < 12) return [{ ok: false, error: "a room and a key are needed" }, 400];
    for (const [k, r] of rooms) { for (const [q, p] of r.folk) if (now - p.at > GONE) r.folk.delete(q); if (!r.folk.size) rooms.delete(k); }
    let r = rooms.get(id); if (!r) { if (rooms.size >= ROOMS) return [{ ok: false, error: "every room is taken" }, 503]; rooms.set(id, r = { folk: new Map(), lines: [], next: 1, said: 1 }); }
    let p = r.folk.get(key); if (!p) { if (r.folk.size >= MOST) return [{ ok: false, error: `this town is full: ${MOST} at once` }, 503]; r.folk.set(key, p = { n: r.next++, spoke: 0 }); }
    if (d.leave === true) { r.folk.delete(key); if (!r.folk.size) rooms.delete(id); return [{ ok: true, you: p.n, folk: [], lines: [], at: r.said - 1 }, 200]; }
    Object.assign(p, { at: now, name: text(d.name, 24) || "Friend", avatar: glb(d.avatar), x: num(d.x, -300, 300), y: num(d.y, -5, 10), z: num(d.z, -300, 300), head: num(d.head, -1e4, 1e4), doing: text(d.doing, 40), aboard: d.aboard === true });
    const line = text(d.say, 200); if (line && now - p.spoke > 700) { p.spoke = now; r.lines.push({ id: r.said++, n: p.n, name: p.name, text: line }); if (r.lines.length > KEEP) r.lines.shift(); }
    const since = Number.isInteger(d.since) ? d.since : r.said - 1;   // whoever has just come is not told what was said before
    return [{ ok: true, you: p.n, at: r.said - 1, lines: r.lines.filter((l) => l.id > since && l.n !== p.n).map(({ id: i, n, name, text: t }) => ({ id: i, n, name, text: t })), folk: [...r.folk.values()].filter((q) => q !== p).map(({ n, name, avatar, x, y, z, head, doing, aboard }) => ({ n, name, avatar, x, y, z, head, doing, aboard })) }, 200];
}
module.exports = function townRoutes(req, res, { sendJson, readJson, _isTrustedReq, _isRemoteReq = () => false, links }) {
    const u = req.url.split("?")[0]; if (!u.startsWith("/town/")) return false;
    if (u === "/town/step" && req.method === "POST") { readJson((d) => sendJson(...step(d && typeof d === "object" ? d : {}))); return true; }
    if (u === "/town/invite" && req.method === "GET") { if (_isRemoteReq(req) || !_isTrustedReq(req)) { // a tunnel's visitors arrive from this very computer, so being local is not enough
        sendJson({ ok: false, error: "local only" }, 403); return true; } sendJson({ ok: true, ...links() }); return true; }
    return false;
};
module.exports.step = step; module.exports.rooms = rooms; module.exports.LIMITS = { GONE, MOST, ROOMS, KEEP };
