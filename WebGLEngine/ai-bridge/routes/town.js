"use strict";
// WebGLEngine/ai-bridge/routes/town.js -- 2026-12-24 -- FRIENDS IN AVATAR TOWN (avatar-town.html, ui/townFriends.mjs).
//
// A friend opens this engine's own link to the town, so this bridge is where you meet: each page says where it is a few times a second and is told where the others are. Nothing is written
// to disk and nothing is sent anywhere else. A room is a word in the link; it is made by the first who comes and is gone when the last has left.
//   POST /town/step    { room, key, name, avatar, x, z, y, head, doing, aboard, hands, pose, since, say }  ->  { ok, you, folk, lines, at }
//   GET  /town/invite  this computer only: the addresses a friend could open
//   GET, POST /town/home   the owner's real lamps and switches: ai-bridge/townHome.js says what is on the list and who may use it
//   GET, POST /town/clip, GET /town/clip/<name>   a film on its way to a TV (ai-bridge/townClips.js): this computer and its own network only
//   POST /town/screen, /town/screen/next   the big screen's pictures one by one, for whoever a direct link does not reach
//   GET /town/machines   the owner's SweK computers, which are on and what they do (ai-bridge/townMachines.js): the owner only
//   GET, POST, DELETE /town/house   a scanned house friends may see, when its owner says so
//   POST /town/scan/pair   a code for a phone to send one video with (room-scan.html)
//   POST /town/scan/corners/pair, GET /town/scan/corners   a code and an https address for a phone to tap the room's corners with (room-corners.html, ai-bridge/phoneDoor.js), and the room that came of it: the owner only
//   GET /town/scan/corners/parcel   and the rooms themselves, as world/roomParcel.mjs packs them
//   GET /quake/...   WebQuake from a folder of the owner's, with the fly added (ai-bridge/quakeHost.js): the owner only
//   GET /town/newvegas, POST /town/newvegas/start {where}|stop   NVForever on this computer (ai-bridge/nvForeverHost.js): the owner only
//   GET /town/flykeys, POST /town/flykeys/arm|press|go|off   the fly's movement keys in a game on this computer (ai-bridge/gameKeys.js): the owner only
//   POST /town/film/pair, POST /town/film?name=&code=, GET /town/film, GET, DELETE /town/film/<id>   a film of you moving, from your phone to the town's page (ai-bridge/townFilm.js, move-film.html)
//   GET /town/scan, POST /town/scan?name=, POST /town/scan/stop, GET, DELETE /town/scan/<id>[/<file>]   a video of your room made into a 3D room (ai-bridge/townScan.js): the owner only
//   GET, POST /town/board, /town/bell   notes that stay, and a real lamp that blinks when a friend comes (ai-bridge/townDoor.js)
//   GET, POST /town/things, POST /town/things/file, GET /town/things/file/<id>   models, signs and pictures the owner has put in the town (ai-bridge/townThings.js)
//   GET /town/mind   what the GPU brain on its pedestal is mapping (ai-bridge/townMind.js); POST: the town itself for it to map, while no game does
//   GET /town/vegas?find=, GET /town/vegas/file?name=   the models in the owner's own copy of Fallout: New Vegas (ai-bridge/vegasFiles.js): the owner only
//   GET, POST /town/row   the houses of the owner's SweK computers (ai-bridge/townPeers.js)
// WHAT A STRANGER WITH THE LINK CAN DO: be seen, say a line of text, and leave a short note on the board. What they send is held to numbers, short plain text and the path of a .glb on this bridge, and is only ever drawn.
// `key` is a page's own secret, so that nobody can move somebody else; the others are given a number in its place. Gate: tools/ship/townFriends-selfcheck.mjs.
// 2026-12-27 -- A FRIEND WITH A SWEK ENGINE OF THEIR OWN, anywhere, walks in from their own Avatar Town (ui/townFriends.mjs `at`): their page comes from their own computer, and only the steps come here, by way of their bridge
// (ai-bridge/otherBox.js). What a town over there answers is held to these same rules on this side (heard, below), because our own page draws it.
//
// 2026-12-24 -- THE PHYSICS LAB'S YARD (world/labYard.mjs, ui/townLab.mjs). One page in the room runs the experiment and says where its points are; this passes them on to whoever has not had
// them, and passes on to that page what the others would like turned. `lab` in a step: { see, take?, own?, ask? }; in the answer: { by, run, id, set, status, q, quiet, things, look?, frames, asks?, has? }.
// Everything in it is held to numbers, a few short words and a size, because the others draw it; a look that does not add up is refused whole, so that no page is asked to draw a billion dots.
//
// 2026-12-25 -- THE BIG SCREEN (world/townScreen.mjs, ui/screenLink.mjs). One page at a time shows its webcam, a window, a film or a game of pinball to the others: the first who does, until it stops or leaves. The picture goes
// from browser to browser. Here they only find each other: `screen` in a step is { show: { id, what } or null, mail: [{ to, id, kind, sdp }] }, and in the answer { on: { by, id, what, name } or null, mail: [{ from,
// id, kind, sdp }] }. Only whoever shows may offer a picture, and only to people in the town; everybody else may write to them alone, so no page can be made to call another by a third. Where a network lets no
// direct link through, the page that shows hands in single pictures (JPEG) and the others fetch them: the newest one is kept, in memory, until the next.
// 2026-12-28 -- a fly in Quake or Doom says five numbers more, show.fly and on.fly, for the big one on its pedestal (world/townFlyStand.mjs's tellOf): held to numbers here, and anything else is left out.
//
// 2026-12-30 -- FRIENDS' VOICES (ui/townVoice.mjs). `voice` in a step is { id, mail }: id is a word for the microphone that is on, or "", and stands with that person in everybody's answer, so that all see whose is on. Only whoever's
// microphone it is may offer its sound under that word, and only they are written to about it. Where no direct line stands, it comes in pieces of at most PIECE bytes to POST /town/voice and is fetched from /town/voice/next: the last
// KEPT of them are held in memory, two seconds or so, and none once it is off.
//
// 2026-12-31 -- THE ALIEN GARDEN (world/townGarden.mjs). A room's nine beds, in memory: { bed, recipe, when it was planted, by whom }. `garden` in a step is { seen, do?: [[bed, recipe or ""]], offer?: [[bed, recipe,
// seconds old]] }; the first who speaks of a garden brings theirs, and may dig up anything in it, everybody else only what they planted; an empty bed is anybody's. In the answer { v, may, made?, beds? }, beds only when
// they are not the ones that page has. A recipe is held to letters, numbers and ( * ) . here, and read for good by whoever draws it, so nobody can plant anything but a plant.
const THING_MOST = 30e6 + 1, GONE = 9000, MOST = 8, ROOMS = 24, KEEP = 40, rooms = new Map();
// a path on this bridge only: "//host/a.glb" is another site's address, and one that climbs is nobody's
const num = (v, lo, hi) => (Number.isFinite(+v) ? Math.max(lo, Math.min(hi, +v)) : 0), text = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, " ").trim().slice(0, n);
const glb = (v) => (/^\/(?!\/)(?!.*\.\.)[\w/ .()-]{1,160}\.glb$/i.test(String(v || "")) ? String(v) : ""), roomOf = (v) => (/^[a-z0-9-]{3,24}$/.test(String(v || "")) ? String(v) : "");

const HANDS = /^(?:[lr][A-Za-z0-9_-]{43}){1,2}$/;   // 2026-12-24 -- a headset wearer's hands, as world/townHands.mjs writes them: 44 letters each
const POSE = /^[A-Za-z0-9_-]{50}$/;   // 2026-12-27 -- how somebody who dances stands this moment, as world/moveSolve.mjs writes it
const GAME = /^\d{1,6}\.\d{1,9}\.\d{1,9}$/;   // 2026-12-30 -- a player's word on the game of tag, as world/townTag.mjs writes it
const STREET = /^\d{1,3}(?:,-?\d{1,3}(?:\.\d)?){0,12}$/;   // 2026-12-30 -- what the street is like in the weather of that page, ice and fires, as world/townFire.mjs writes it: for the car a friend's computer sends
const manFrom = (d) => ({ name: text(d.name, 24) || "Friend", avatar: glb(d.avatar), x: num(d.x, -300, 300), y: num(d.y, -5, 10), z: num(d.z, -300, 300), head: num(d.head, -1e4, 1e4), doing: text(d.doing, 40), aboard: d.aboard === true, hands: HANDS.test(d.hands) ? d.hands : "", pose: POSE.test(d.pose) ? d.pose : "", game: typeof d.game === "string" && GAME.test(d.game) ? d.game : "", street: typeof d.street === "string" && STREET.test(d.street) ? d.street : "" });

// ---- the lab's yard
const LAB = { POINTS: 3300, LINKS: 9000, FACES: 9000, FRAME: 27000, FRAMES: 5, THINGS: 16, ASKS: 24 }, whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi, listed = (v, most, ok) => Array.isArray(v) && v.length <= most && v.every(ok);
const runOf = (v) => (/^[a-z0-9]{4,24}$/.test(String(v || "")) ? String(v) : ""), nameOf = (v) => (/^[a-z0-9-]{2,30}$/.test(String(v || "")) ? String(v) : "");
const thingsOf = (v) => (listed(v, LAB.THINGS, (q) => Array.isArray(q) && q.length === 4 && q.every((x) => Number.isFinite(x) && Math.abs(x) < 50)) ? v : null), frameOk = (f) => Array.isArray(f) && Number.isFinite(f[0]) && whole(f[1], 1, 1e9) && typeof f[2] === "string" && f[2].length <= LAB.FRAME && /^[A-Za-z0-9+/]*={0,2}$/.test(f[2]), askOk = (q) => Array.isArray(q) && Object.keys(setOf({ [q[0]]: q[1] })).length > 0;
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
        if (o.set) L.set = setOf(o.set); if (typeof o.status === "string") L.status = text(o.status, 600); L.things = thingsOf(o.things) || L.things; if (o.look) L.look = lookOf(o.look) || L.look;
        for (const f of Array.isArray(o.frames) ? o.frames.slice(0, LAB.FRAMES) : []) if (frameOk(f)) L.frames.push([++L.q, f[0], f[1], f[2]]); while (L.frames.length > LAB.FRAMES) L.frames.shift();
    }
    if (L.by !== p.n && Array.isArray(a)) for (const q of a.slice(0, 8)) if (askOk(q) && L.asks.length < LAB.ASKS) L.asks.push([q[0], q[1]]);
}
/** What this page has not had yet. A guest's brain asks only for the things it would see. */
function labOut(r, p, see, now) {
    const L = r.lab; if (!L) return null; if (L.by && ![...r.folk.values()].some((q) => q.n === L.by)) L.by = 0;   // whoever ran it has gone: the others see that, and one of them starts it again
    if (see.things === true) return { by: L.by, run: L.run, things: L.things }; const out = { by: L.by, run: L.run, id: L.id, set: L.set, status: L.status, q: L.q, quiet: now - L.at }; if (L.by === p.n) return { ...out, has: L.look ? L.look.key : 0, asks: L.asks.splice(0) };
    const same = see.run === L.run; if (L.look && !(same && see.look === L.look.key)) out.look = L.look; return { ...out, things: L.things, frames: L.frames.filter((f) => !same || !(f[0] <= see.q)).map(([, t, k, b]) => [t, k, b]) };
}

// ---- the garden
const BEDS = 9, RECIPE = /^(?=.{5,160}$)[(]{0,7}[a-z]{3,20}\.[1-9]\d{0,5}(?:[*(a-z.)\d]{0,160})$/, recipeOf = (v) => (typeof v === "string" && RECIPE.test(v) ? v : ""), bedOk = (v) => whole(v, 0, BEDS - 1);
function gardenIn(r, p, d, now) {
    if (d.look === true) return false;   // a guest with a brain of its own (town-brain.html) only looks: no garden becomes a fly's
    let G = r.garden, made = false; if (!G) { if (!Array.isArray(d.offer)) return; G = r.garden = { v: 1 + Math.floor(now / 1000) % 9e8 /* never the count of a garden that stood here before */, host: p.n, beds: new Map() }; made = true; for (const q of d.offer.slice(0, BEDS)) if (Array.isArray(q) && bedOk(q[0]) && recipeOf(q[1])) G.beds.set(q[0], { recipe: q[1], at: now - 1000 * num(q[2], 0, 1e7), by: p.n }); }
    if (!manOf(r, G.host)) G.host = p.n;   // whose it was has gone: somebody has to be able to tidy it
    for (const q of Array.isArray(d.do) ? d.do.slice(0, 4) : []) { if (!Array.isArray(q) || !bedOk(q[0])) continue; const was = G.beds.get(q[0]); if (q[1] === "") { if (was && (was.by === p.n || G.host === p.n)) { G.beds.delete(q[0]); G.v++; } } else if (!was && recipeOf(q[1])) { G.beds.set(q[0], { recipe: q[1], at: now, by: p.n }); G.v++; } else G.v++; }   // refused: the next answer says how it stands
    return made;
}
const gardenOut = (r, p, seen, made, now) => { const G = r.garden; return G ? { v: G.v, may: G.host === p.n, ...(made ? { made } : {}), ...(seen === G.v ? {} : { beds: [...G.beds].map(([i, b]) => [i, b.recipe, Math.round((now - b.at) / 1000), b.by === p.n]) }) } : null; };

// ---- the big screen
const SCREEN = { MAIL: 8, BOX: 24, SDP: 16000, PICTURE: 400000, EVERY: 90, WAIT: 4000 }, SHOWN = new Set(["webcam", "window", "film", "pinball", "quake", "doom"]), sdpOf = (v) => (typeof v === "string" && v.length <= SCREEN.SDP && /^v=0\r?\n[\x20-\x7e\r\n]*$/.test(v) ? v : ""), manOf = (r, n) => [...r.folk.values()].find((q) => q.n === n) || null;
const flyOf = (what, v) => ((what === "quake" || what === "doom") && Array.isArray(v) && v.length === 5 && v.every(Number.isFinite) ? [...v.slice(0, 3).map((x) => num(x, -1, 1)), Math.floor(num(v[3], 0, 7)), Math.floor(num(v[4], 0, 1e6))] : null);
/** Whoever shows something and has gone shows nothing any more; those who wait for its next picture are told. */
function screenOff(r) { const S = r.screen; r.screen = null; if (S) for (const w of [...S.waiting]) w(null); }
/** One page's word about the screen: what it shows to everybody, and its letters. */
function screenIn(r, p, d) {
    const s = d.show && typeof d.show === "object" && runOf(d.show.id) && SHOWN.has(d.show.what) ? d.show : null; if (r.screen && r.screen.by === p.n && !(s && r.screen.id === s.id)) screenOff(r); if (s && !r.screen) r.screen = { by: p.n, id: s.id, what: s.what, n: 0, picture: null, at: 0, asked: 0, waiting: new Set() };
    const S = r.screen; if (!S) return; if (S.by === p.n) S.fly = flyOf(S.what, s.fly); for (const l of Array.isArray(d.mail) ? d.mail.slice(0, SCREEN.MAIL) : []) {
        if (!l || typeof l !== "object" || l.id !== S.id) continue; const mine = S.by === p.n, needs = l.kind === "offer" || l.kind === "answer", sdp = needs ? sdpOf(l.sdp) : ""; if (needs && !sdp) continue; if (!(mine ? /^(offer|bye)$/ : /^(want|answer|slow|bye)$/).test(String(l.kind))) continue;
        const to = manOf(r, mine ? l.to : S.by); if (!to || to === p) continue; to.box = to.box || []; to.box.push({ from: p.n, id: S.id, kind: l.kind, ...(sdp ? { sdp } : {}) }); if (to.box.length > SCREEN.BOX) to.box.shift();
    }
}
const screenOut = (r, p) => ({ on: r.screen ? { by: r.screen.by, id: r.screen.id, what: r.screen.what, name: manOf(r, r.screen.by).name, ...(r.screen.fly ? { fly: r.screen.fly } : {}) } : null, mail: (p.box || []).splice(0).filter((l) => r.screen && l.id === r.screen.id) });
/** Who asks, or null: only somebody who is in this town, by the secret of their own page. */
const memberOf = (room, key) => { const r = rooms.get(roomOf(room)), p = r && r.folk.get(String(key || "")); return p ? { r, p } : null; };
/** A picture handed in by the page that shows: the newest is kept, and whoever waited for it has it. */
function takePicture(who, id, body, now = Date.now()) {
    const S = who && who.r.screen; if (!S || S.by !== who.p.n || S.id !== id) return [{ ok: false, error: "you are showing nothing to this town" }, 409]; if (!(body.length > 100 && body[0] === 0xff && body[1] === 0xd8 && body[2] === 0xff)) return [{ ok: false, error: "not a JPEG picture" }, 415];
    if (now - S.at >= SCREEN.EVERY) { S.at = now; S.picture = body; S.n++; for (const w of [...S.waiting]) w(S); } return [{ ok: true, watching: S.asked && now - S.asked < 3 * SCREEN.WAIT }, 200];
}
/** The next picture after number `after`, as soon as there is one: done(S), done(null) when the show is over, or done(undefined) when none came in time. Gives what calls the waiting off. */
function nextPicture(who, id, after, done, now = Date.now()) {
    const S = who && who.r.screen; if (!S || S.id !== id || S.by === who.p.n) { done(null); return () => {}; } S.asked = now; if (S.picture && S.n > after) { done(S); return () => {}; }
    let timer = 0; const w = (v) => { S.waiting.delete(w); clearTimeout(timer); if (v !== false) done(v); }; S.waiting.add(w); timer = setTimeout(() => w(undefined), SCREEN.WAIT); if (timer.unref) timer.unref(); return () => w(false);
}

// ---- voices
const VOICE = { MAIL: 16, BOX: 40, PIECE: 8000, KEPT: 10, EVERY: 90, WAIT: 4000 };
function voiceOff(p) { const V = p.voice; p.voice = null; if (V) for (const w of [...V.waiting]) w(null); }
function voiceIn(r, p, d) {
    const id = runOf(d.id); if (!id || (p.voice && p.voice.id !== id)) voiceOff(p); if (id && !p.voice) p.voice = { id, by: p.n, pieces: [], n: 0, at: 0, asked: 0, waiting: new Set() };
    for (const l of Array.isArray(d.mail) ? d.mail.slice(0, VOICE.MAIL) : []) {
        const to = l && typeof l === "object" ? manOf(r, l.to) : null; if (!to || to === p) continue; const mine = l.kind === "offer", whose = mine ? p : to; if (!whose.voice || whose.voice.id !== l.id || !/^(offer|want|answer|slow|bye)$/.test(String(l.kind))) continue;
        const needs = mine || l.kind === "answer", sdp = needs ? sdpOf(l.sdp) : ""; if (needs && !sdp) continue; to.vbox = to.vbox || []; to.vbox.push({ from: p.n, id: l.id, kind: l.kind, ...(sdp ? { sdp } : {}) }); if (to.vbox.length > VOICE.BOX) to.vbox.shift();
    }
}
const voiceOf = (who, id) => { if (who) for (const q of who.r.folk.values()) if (q.voice && q.voice.id === id) return q.voice; return null; };
/** A piece of somebody's sound, handed in by their own page. */
function takeSound(who, id, body, now = Date.now()) {
    const V = who && who.p.voice; if (!V || V.id !== id) return [{ ok: false, error: "your microphone is not on in this town" }, 409]; if (!body.length || body.length > VOICE.PIECE) return [{ ok: false, error: "a piece is empty or too long" }, 413];
    if (now - V.at >= VOICE.EVERY) { V.at = now; V.pieces.push([++V.n, body]); if (V.pieces.length > VOICE.KEPT) V.pieces.shift(); for (const w of [...V.waiting]) w(V); } return [{ ok: true, listening: V.asked && now - V.asked < 3 * VOICE.WAIT }, 200];
}
/** What has come after piece `after`: done({ n, bytes }), done(null) once it is off, done(undefined) when nothing came in time. Whoever has just come gets the newest and not two seconds of what was. */
function nextSound(who, id, after, done, now = Date.now()) {
    const V = voiceOf(who, id); if (!V || V.by === who.p.n) { done(null); return () => {}; } V.asked = now; const have = () => { const l = V.pieces.filter(([n]) => n > after), q = after ? l : l.slice(-1); return q.length ? { n: q[q.length - 1][0], bytes: Buffer.concat(q.map((x) => x[1])) } : null; }, h = have(); if (h) { done(h); return () => {}; }
    let timer = 0; const w = (v) => { V.waiting.delete(w); clearTimeout(timer); if (v !== false) done(v ? have() : v); }; V.waiting.add(w); timer = setTimeout(() => w(undefined), VOICE.WAIT); if (timer.unref) timer.unref(); return () => w(false);
}

function step(d, now = Date.now()) {
    const id = roomOf(d.room), key = text(d.key, 64); if (!id || key.length < 12) return [{ ok: false, error: "a room and a key are needed" }, 400];
    for (const [k, r] of rooms) { for (const [q, p] of r.folk) if (now - p.at > GONE) { voiceOff(p); r.folk.delete(q); } if (r.screen && !manOf(r, r.screen.by)) screenOff(r); if (!r.folk.size) rooms.delete(k); }
    let r = rooms.get(id); if (!r) { if (rooms.size >= ROOMS) return [{ ok: false, error: "every room is taken" }, 503]; rooms.set(id, r = { folk: new Map(), lines: [], next: 1, said: 1, screen: null }); }
    let p = r.folk.get(key); if (!p) { if (r.folk.size >= MOST) return [{ ok: false, error: `this town is full: ${MOST} at once` }, 503]; r.folk.set(key, p = { n: r.next++, spoke: 0 }); }
    if (d.leave === true) { voiceOff(p); r.folk.delete(key); if (!r.folk.size) rooms.delete(id); return [{ ok: true, you: p.n, folk: [], lines: [], at: r.said - 1 }, 200]; }
    Object.assign(p, manFrom(d), { at: now });
    const lab = d.lab && typeof d.lab === "object" ? d.lab : null; if (lab) labIn(r, p, lab, now); const screen = d.screen && typeof d.screen === "object" ? d.screen : null; if (screen) screenIn(r, p, screen); const voice = d.voice && typeof d.voice === "object" ? d.voice : null; if (voice) voiceIn(r, p, voice); const garden = d.garden && typeof d.garden === "object" ? d.garden : null, made = garden ? gardenIn(r, p, garden, now) : false;
    const line = text(d.say, 200); if (line && now - p.spoke > 700) { p.spoke = now; r.lines.push({ id: r.said++, n: p.n, name: p.name, text: line }); if (r.lines.length > KEEP) r.lines.shift(); }
    const since = Number.isInteger(d.since) ? d.since : r.said - 1;   // whoever has just come is not told what was said before
    return [{ ok: true, you: p.n, at: r.said - 1, lines: r.lines.filter((l) => l.id > since && l.n !== p.n).map(({ id: i, n, name, text: t }) => ({ id: i, n, name, text: t })), folk: [...r.folk.values()].filter((q) => q !== p).map(({ n, name, avatar, x, y, z, head, doing, aboard, hands, pose, game, street, voice: v }) => ({ n, name, avatar, x, y, z, head, doing, aboard, ...(hands ? { hands } : {}), ...(pose ? { pose } : {}), ...(game ? { game } : {}), ...(street ? { street } : {}), ...(v ? { voice: v.id } : {}) })), ...(voice ? { voice: { mail: (p.vbox || []).splice(0) } } : {}), ...(lab ? { lab: labOut(r, p, lab.see && typeof lab.see === "object" ? lab.see : {}, now) } : {}), ...(screen ? { screen: screenOut(r, p) } : {}), ...(garden ? { garden: gardenOut(r, p, garden.seen, made, now) } : {}) }, 200];
}
/** What a town of another SweK box answers to a step, copied field by field as a page's own word is above: an avatar is the path of a .glb and nothing else, for our page fetches it here, and a look that does not add up is left out. */
function heard(j) {
    const some = (v, most) => (Array.isArray(v) ? v.slice(-most) : []).filter((x) => x && typeof x === "object"), n = (v) => (whole(v, 0, 1e12) ? v : 0); if (!j || typeof j !== "object" || j.ok !== true) return { ok: false, error: text(j && j.error, 200) || "that is no town" };
    const l = j.lab, s = j.screen, v = j.voice, g = j.garden, look = l && typeof l === "object" && l.look ? lookOf(l.look) : null, said = (k, f) => (l[k] === undefined ? {} : { [k]: f(l[k]) }); return { ok: true, you: n(j.you), at: n(j.at), lines: some(j.lines, KEEP).map((q) => ({ id: n(q.id), n: n(q.n), name: text(q.name, 24), text: text(q.text, 200) })), folk: some(j.folk, MOST).map((p) => { const { hands, pose, game, street, ...m } = manFrom(p); return { n: n(p.n), ...m, ...(hands ? { hands } : {}), ...(pose ? { pose } : {}), ...(game ? { game } : {}), ...(street ? { street } : {}), ...(runOf(p.voice) ? { voice: runOf(p.voice) } : {}) }; }),
        ...(v && typeof v === "object" ? { voice: { mail: some(v.mail, VOICE.BOX).filter((q) => runOf(q.id) && /^(want|offer|answer|slow|bye)$/.test(q.kind)).map((q) => ({ from: n(q.from), id: q.id, kind: q.kind, ...(q.sdp === undefined ? {} : { sdp: sdpOf(q.sdp) }) })) } } : {}),
        ...(g && typeof g === "object" && whole(g.v, 1, 1e9) ? { garden: { v: g.v, may: g.may === true, ...(g.made === true ? { made: true } : {}), ...(Array.isArray(g.beds) ? { beds: g.beds.slice(0, BEDS).filter((q) => Array.isArray(q) && bedOk(q[0]) && recipeOf(q[1])).map((q) => [q[0], q[1], num(q[2], 0, 1e7), q[3] === true]) } : {}) } } : {}),
        ...(l && typeof l === "object" && runOf(l.run) ? { lab: { by: n(l.by), run: l.run, ...said("id", nameOf), ...said("set", setOf), ...said("status", (v) => text(v, 600)), ...said("q", n), ...said("quiet", (v) => num(v, 0, 1e9)), ...said("things", (v) => thingsOf(v) || []), ...(look ? { look } : {}), ...said("frames", (v) => some(v, LAB.FRAMES).filter(frameOk)), ...said("asks", (v) => some(v, LAB.ASKS).filter(askOk)), ...said("has", n) } } : {}),
        ...(s && typeof s === "object" ? { screen: { on: s.on && runOf(s.on.id) && SHOWN.has(s.on.what) ? { by: n(s.on.by), id: s.on.id, what: s.on.what, name: text(s.on.name, 24) } : null, mail: some(s.mail, SCREEN.BOX).filter((q) => runOf(q.id) && /^(want|offer|answer|slow|bye)$/.test(q.kind)).map((q) => ({ from: n(q.from), id: q.id, kind: q.kind, ...(q.sdp === undefined ? {} : { sdp: sdpOf(q.sdp) }) })) } } : {}) };
}
/** A wish for a real lamp comes from a page of this bridge: a page on any other site is refused, whoever has it open. */
const { fromHere } = require("../fromHere.js");
const fs = require("fs");
const { HOUSE_MOST } = require("../townScan.js"), { markOf } = require("../townDoor.js");
module.exports = function townRoutes(req, res, { sendJson, readJson, _isTrustedReq, _isRemoteReq = () => false, links, home = null, clips = null, owner = () => false, scan = null, corners = null, movie = null, scanOwner = () => false, keys = null, quake = null, doom = null, vegas = null, machines = null, door = null, things = null, peers = null, mind = null, here = () => true }) {
    const u = req.url.split("?")[0]; if (!u.startsWith("/town/") && !/^\/(quake|doom)(\/|$)/.test(u)) return false;
    if (u === "/town/home" && home && (req.method === "GET" || req.method === "POST")) {
        const mine = owner(req), broke = (e) => sendJson({ ok: false, error: String((e && e.message) || e) }, 500); if (req.method === "GET") { home.list({ mine }).then((l) => sendJson(l)).catch(broke); return true; }
        if (!fromHere(req)) { sendJson({ ok: false, error: "not from this page" }, 403); return true; } readJson((d) => home.act(d && typeof d === "object" ? d : {}, { mine }).then(([o, code]) => sendJson(o, code)).catch(broke)); return true;
    }
    if (u === "/town/machines" && machines) {   // 2026-12-31 -- the owner's other computers: for the owner only, and anybody else is told that and nothing more
        if (req.method !== "GET") { sendJson({ ok: false, error: "GET" }, 405); return true; } if (!scanOwner(req)) { sendJson({ ok: true, yours: false, rows: [] }); return true; } machines.list().then((rows) => sendJson({ ok: true, yours: true, rows })).catch((e) => sendJson({ ok: false, error: String((e && e.message) || e) }, 500)); return true;
    }
    if (clips && (u === "/town/clip" || u.startsWith("/town/clip/"))) {
        const mine = owner(req), get = req.method === "GET" || req.method === "HEAD"; if (u === "/town/clip" && get) { sendJson({ ok: true, yours: mine, largest: clips.largest }); return true; } if (!mine || (!get && !fromHere(req))) { sendJson({ ok: false, error: mine ? "not from this page" : "only the computer that runs this engine, and its own network" }, 403); return true; }
        if (get) { clips.serve(req, res, u.slice(11)); return true; } if (req.method === "POST" && u === "/town/clip") { clips.take(req).then(([o, code]) => sendJson(o, code)).catch((e) => sendJson({ ok: false, error: String((e && e.message) || e) }, 500)); return true; } sendJson({ ok: false, error: "GET or POST" }, 405); return true;
    }
    if (u === "/town/screen" && req.method === "POST") {
        const h = req.headers || {}, who = memberOf(h["x-town-room"], h["x-town-key"]), parts = []; let size = 0, over = false; if (!who) { sendJson({ ok: false, error: "you are not in this town" }, 403); req.resume(); return true; }
        req.on("data", (c) => { if (over) return; size += c.length; if (size > SCREEN.PICTURE) { over = true; parts.length = 0; sendJson({ ok: false, error: `a picture has at most ${SCREEN.PICTURE / 1000} kB` }, 413); } else parts.push(c); }); req.on("end", () => { if (!over) sendJson(...takePicture(who, String(h["x-town-show"] || ""), Buffer.concat(parts))); }); return true;
    }
    if (u === "/town/screen/next" && req.method === "POST") {
        readJson((d) => { const o = d && typeof d === "object" ? d : {}, who = memberOf(o.room, o.key); if (!who) return sendJson({ ok: false, error: "you are not in this town" }, 403); const off = nextPicture(who, String(o.id || ""), Number.isFinite(o.after) ? o.after : 0, (S) => {
            if (res.writableEnded || res.destroyed) return; if (S === null) return sendJson({ ok: false, over: true, error: "nothing is shown any more" }, 410); if (S === undefined) return sendJson({ ok: true, none: true });
            res.writeHead(200, { "Content-Type": "image/jpeg", "Content-Length": S.picture.length, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Town-N": String(S.n) }); res.end(S.picture); }); res.on("close", off); }); return true;
    }
    if (u === "/town/voice" && req.method === "POST") {
        const h = req.headers || {}, who = memberOf(h["x-town-room"], h["x-town-key"]), parts = []; let size = 0, over = false; if (!who) { sendJson({ ok: false, error: "you are not in this town" }, 403); req.resume(); return true; }
        req.on("data", (c) => { if (over) return; size += c.length; if (size > VOICE.PIECE) { over = true; parts.length = 0; sendJson({ ok: false, error: "a piece is too long" }, 413); } else parts.push(c); }); req.on("end", () => { if (!over) sendJson(...takeSound(who, String(h["x-town-voice"] || ""), Buffer.concat(parts))); }); return true;
    }
    if (u === "/town/voice/next" && req.method === "POST") {
        readJson((d) => { const o = d && typeof d === "object" ? d : {}, who = memberOf(o.room, o.key); if (!who) return sendJson({ ok: false, error: "you are not in this town" }, 403); const off = nextSound(who, String(o.id || ""), Number.isFinite(o.after) ? o.after : 0, (g) => {
            if (res.writableEnded || res.destroyed) return; if (g === null) return sendJson({ ok: false, over: true, error: "it is off" }, 410); if (!g) return sendJson({ ok: true, none: true });
            res.writeHead(200, { "Content-Type": "application/octet-stream", "Content-Length": g.bytes.length, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Town-N": String(g.n) }); res.end(g.bytes); }); res.on("close", off); }); return true;
    }
    const den = /^\/(quake|doom)(?:\/(.*))?$/.exec(u), game = den && { quake, doom }[den[1]];
    if (den && !game) return false;
    if (game) {   // 2026-12-27 -- the game the fly lives in, from a folder of the owner's: the owner only, and no other site
        if (!scanOwner(req) || !fromHere(req)) { req.resume(); sendJson({ ok: false, error: "only the owner, on a page of this bridge" }, 403); return true; }
        if (den[2] === "status") { req.resume(); sendJson(game.status()); return true; }
        if (req.method !== "GET" && req.method !== "HEAD" && !(den[1] === "quake" && req.method === "POST" && /^along\//.test(den[2] || ""))) { sendJson({ ok: false, error: "no such thing" }, 404); return true; }
        if (den[2] === undefined) { res.writeHead(302, { Location: u + "/" }); res.end(); return true; }
        game.file(req, den[2], res); return true;
    }
    if (vegas && vegas.files && (u === "/town/vegas" || u === "/town/vegas/file")) {   // 2026-12-31 -- the models in the owner's own copy of the game: the owner only, since they are not ours to pass on
        if (!scanOwner(req) || !fromHere(req)) { req.resume(); sendJson({ ok: false, error: "only the owner, on a page of this bridge" }, 403); return true; } if (req.method !== "GET") { req.resume(); sendJson({ ok: false, error: "it can only be read" }, 405); return true; } const q9 = new URL(req.url, "http://x").searchParams;
        try { if (u === "/town/vegas") sendJson(vegas.files.find(q9.get("find") || "")); else { const f = vegas.files.read(q9.get("name")); if (!f) sendJson({ ok: false, error: "no such file in the game" }, 404); else { res.writeHead(200, { "Content-Type": "application/octet-stream", "Content-Length": f.length, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Cross-Origin-Resource-Policy": "same-origin" }); res.end(f); } } } catch (e) { sendJson({ ok: false, error: String((e && e.message) || e).replace(/[A-Z]:\\[^'"]*|\/[^'" ]{6,}/g, "a file of the game") }, 500); } return true;
    }
    if (vegas && (u === "/town/newvegas" || u.startsWith("/town/newvegas/"))) {   // 2026-12-28 -- starts a program on this computer: the owner only, and no other site
        if (!scanOwner(req) || !fromHere(req)) { req.resume(); sendJson({ ok: false, error: "only the owner, on a page of this bridge" }, 403); return true; }
        if (u === "/town/newvegas" && req.method === "GET") { sendJson({ ...vegas.status(), ...(vegas.setup ? { setup: vegas.setup.status() } : {}) }); return true; }
        if (vegas.setup && (u === "/town/newvegas/setup" || u === "/town/newvegas/setup/stop") && req.method === "POST") { req.resume(); if (u.endsWith("/stop")) vegas.setup.stop().then((a) => sendJson({ ok: true, setup: a })); else sendJson({ ok: true, setup: vegas.setup.start() }); return true; }   // 2026-12-28 -- fetches it (ai-bridge/nvForeverSetup.js)
        if (u === "/town/newvegas/start" && req.method === "POST") { readJson((d) => vegas.start(String((d && d.where) || "")).then((a) => sendJson(a)).catch((e) => sendJson({ ok: false, error: String((e && e.message) || e) }, 500))); return true; }
        if (u === "/town/newvegas/stop" && req.method === "POST") { req.resume(); vegas.stop().then((a) => sendJson(a)); return true; }
        sendJson({ ok: false, error: "no such thing" }, 404); return true;
    }
    if (keys && u.startsWith("/town/flykeys")) {   // 2026-12-27 -- the fly's keys, pressed in a game on this computer: the owner only, and no other site
        if (!scanOwner(req) || !fromHere(req)) { req.resume(); sendJson({ ok: false, error: "only the owner, on a page of this bridge" }, 403); return true; }
        const broke = (e) => sendJson({ ok: false, error: String((e && e.message) || e) }, 500);
        if (u === "/town/flykeys" && req.method === "GET") { sendJson(keys.status()); return true; }
        if (u === "/town/flykeys/arm" && req.method === "POST") { req.resume(); keys.arm().then((a) => sendJson(a)).catch(broke); return true; }
        if (u === "/town/flykeys/press" && req.method === "POST") { readJson((d) => keys.press(d && d.keys).then((a) => sendJson(a)).catch(broke)); return true; }
        if (u === "/town/flykeys/go" && req.method === "POST") { readJson((d) => keys.go(d).then((a) => sendJson(a)).catch(broke)); return true; }
        if (u === "/town/flykeys/off" && req.method === "POST") { req.resume(); sendJson(keys.disarm()); return true; }
        sendJson({ ok: false, error: "no such thing" }, 404); return true;
    }
    if (scan && (u === "/town/scan" || u.startsWith("/town/scan/"))) {   // 2026-12-27 -- a picture of the inside of your house: reads are refused to other sites too, for this bridge lets any site read its answers
        const q = new URL(req.url, "http://x").searchParams, code = q.get("code") || "", refuse = (error) => { req.resume(); sendJson({ ok: false, error }, 403); return true; };
        if (!fromHere(req)) return refuse("only on a page of this bridge");
        const [id, name, more] = u.slice(11).split("/"), mine = scanOwner(req);
        // a phone with the owner's code, on the owner's own network: it may send one video and ask how that one is getting on, and nothing else
        if (!mine && code && owner(req) && scan.pairs.good(code)) {
            if (req.method === "GET" && id === "phone") { const j = scan.status().job; sendJson({ ok: true, state: j && j.id === scan.pairs.jobOf(code) ? j.state : "" }); return true; }
            if (!(req.method === "POST" && !id)) return refuse("this code sends a video, and no more");
        } else if (!mine) return refuse("only the owner, on a page of this bridge");
        if (req.method === "GET" && !id) { sendJson({ ...scan.status(), shared: scan.house.room, corners: corners && corners.room ? corners.room.id : 0 }); return true; }
        if (corners && id === "corners") {
            if (req.method === "GET" && !name) { const r = corners.room; sendJson({ ok: true, ...(r ? { id: r.id, at: r.at, rooms: r.rooms, from: r.from, size: r.bytes.length } : { id: 0 }) }); return true; }
            if (req.method === "GET" && name === "parcel" && !more) { const r = corners.room; if (!r) { sendJson({ ok: false, error: "nothing has come" }, 404); return true; } res.writeHead(200, { "Content-Type": "application/octet-stream", "Content-Length": r.bytes.length, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Room-Id": String(r.id) }); res.end(r.bytes); return true; }
            if (req.method === "POST" && name === "pair") { req.resume(); corners.pair().then((p) => sendJson(p)).catch((e) => sendJson({ ok: false, error: "the door for the phone did not open: " + e.message }, 500)); return true; }
        }
        if (req.method === "GET" && id === "phone" && !name) { const j = scan.status().job; sendJson({ ok: true, state: j ? j.state : "" }); return true; }
        if (req.method === "GET" && name && !more && id !== "corners") { const f = scan.file(id, name); if (!f) { sendJson({ ok: false, error: "no such file" }, 404); return true; } res.writeHead(200, { "Content-Type": "application/octet-stream", "Content-Length": fs.statSync(f).size, "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }); fs.createReadStream(f).on("error", () => res.destroy()).pipe(res); return true; }
        if (req.method === "POST" && id === "pair" && !name) { req.resume(); const p = scan.pairs.make(), near = (links ? links() : {}).near || ""; sendJson({ ok: true, ...p, url: near ? `${near}/room-scan.html#${p.code}` : "" }); return true; }
        if (req.method === "POST" && !id) { if (!mine && !scan.pairs.take(code)) return refuse("this code has sent its video"); scan.upload(req, q.get("name"), q.get("small") === "1", (o, status) => { if (!mine && !o.ok) scan.pairs.giveBack(); sendJson(mine ? o : { ok: o.ok, error: o.error }, status); }, (started) => { if (!mine) scan.pairs.started(started); }); return true; }
        if (req.method === "POST" && id === "stop" && !name) { req.resume(); sendJson(scan.stop()); return true; }
        if (req.method === "DELETE" && id && !name) { sendJson(scan.remove(id)); return true; }
        sendJson({ ok: false, error: "no such thing to do" }, 404); return true;
    }
    if (movie && (u === "/town/film" || u.startsWith("/town/film/"))) {   // 2026-12-27 -- a film of the owner, from their phone to their own page of the town, and off the disk when it is there: other sites are refused, reads too
        const q = new URL(req.url, "http://x").searchParams, code = q.get("code") || "", refuse = (error) => { req.resume(); sendJson({ ok: false, error }, 403); return true; }; if (!fromHere(req)) return refuse("only on a page of this bridge"); const [id, more] = u.slice(11).split("/"), mine = scanOwner(req);
        if (req.method === "POST" && !id) { if (!mine && !(code && owner(req) && movie.pairs.good(code))) return refuse("this needs the code your computer shows"); if (!mine && !movie.pairs.take(code)) return refuse("this code has sent its film"); movie.take(req, q.get("name"), (o, status) => { if (!mine && !o.ok) movie.pairs.giveBack(); sendJson(o, status); }); return true; }
        if (!mine) return refuse("only the owner, on a page of this bridge"); if (req.method === "GET" && !id) { sendJson(movie.status()); return true; }
        if (req.method === "POST" && id === "pair" && !more) { req.resume(); const p = movie.pairs.make(), near = (links ? links() : {}).near || ""; sendJson({ ok: true, ...p, url: near ? `${near}/move-film.html#${p.code}` : "" }); return true; }
        if (req.method === "GET" && id && !more) { const f = movie.file(id); if (!f) { sendJson({ ok: false, error: "no such film" }, 404); return true; } res.writeHead(200, { "Content-Type": "application/octet-stream", "Content-Length": fs.statSync(f).size, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }); fs.createReadStream(f).on("error", () => res.destroy()).pipe(res); return true; }
        if (req.method === "DELETE" && id && !more) { req.resume(); sendJson(movie.drop(id)); return true; } sendJson({ ok: false, error: "no such thing to do" }, 404); return true;
    }
    if (scan && (u === "/town/house" || u.startsWith("/town/house/"))) {   // the house a friend may see, if its owner said so: only to whoever is in that town
        const rest = u.slice(12), share = scan.house;
        if (req.method === "GET") {
            const h = req.headers || {}, who = memberOf(h["x-town-room"], h["x-town-key"]); if (!who || !fromHere(req)) { sendJson({ ok: false, error: "you are not in this town" }, 403); return true; }
            if (!rest) { sendJson(share.see(roomOf(h["x-town-room"]))); return true; }
            const [v, i] = rest.split("/"), f = share.file(roomOf(h["x-town-room"]), +v, +i); if (!f) { sendJson({ ok: false, error: "no such file" }, 404); return true; } res.writeHead(200, { "Content-Type": "application/octet-stream", "Content-Length": f.length, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }); res.end(f); return true;
        }
        if (!scanOwner(req) || !fromHere(req)) { req.resume(); sendJson({ ok: false, error: "only the owner, on a page of this bridge" }, 403); return true; }
        if (req.method === "DELETE" && !rest) { sendJson(share.drop()); return true; }
        if (req.method === "POST" && rest === "place") { readJson((d) => sendJson(...share.place(d))); return true; }
        if (req.method === "POST" && !rest) { const parts = []; let size = 0, over = false; req.on("data", (c) => { if (over) return; size += c.length; if (size > HOUSE_MOST) { over = true; parts.length = 0; sendJson({ ok: false, error: "a shared house has at most 150 MB" }, 413); } else parts.push(c); }); req.on("end", () => { if (!over) sendJson(...share.put(Buffer.concat(parts))); }); return true; }
        sendJson({ ok: false, error: "no such thing to do" }, 404); return true;
    }
    if (door && u === "/town/board" && (req.method === "GET" || req.method === "POST")) {   // 2026-12-30 -- reads too are for whoever is in the town, or its owner
        const h = req.headers || {}, mine = scanOwner(req), who = memberOf(h["x-town-room"], h["x-town-key"]), room = who ? roomOf(h["x-town-room"]) : "", as = { mine, room, name: who ? who.p.name : "", key: who ? markOf(h["x-town-key"]) : "" }; if (!fromHere(req) || (!mine && !door.knows(room))) { req.resume(); sendJson({ ok: false, error: who ? "this town has no board" : "you are not in this town" }, 403); return true; }
        if (req.method === "GET") sendJson(door.list(as)); else readJson((d) => { try { sendJson(...door.post(d && typeof d === "object" ? d : {}, as)); } catch (e) { sendJson({ ok: false, error: "it could not be kept: " + e.message }, 500); } }); return true;
    }
    if (door && (things && (u === "/town/things" || u.startsWith("/town/things/file")) || peers && u === "/town/row")) {   // 2026-12-31 -- to see: whoever is in the town, or its owner; to change: the owner alone
        const h = req.headers || {}, mine = scanOwner(req), who = memberOf(h["x-town-room"], h["x-town-key"]), q = new URL(req.url, "http://x").searchParams, no = (error, code) => { req.resume(); sendJson({ ok: false, error }, code); return true; }, broke = (e) => sendJson({ ok: false, error: "it could not be done: " + ((e && e.message) || e) }, 500), body = (f) => { readJson((d) => { Promise.resolve().then(() => f(d && typeof d === "object" ? d : {})).then((a) => sendJson(...a)).catch(broke); }); return true; };
        if (!fromHere(req)) return no("only on a page of this bridge", 403); if (req.method === "GET" ? !mine && !(who && door.knows(roomOf(h["x-town-room"]))) : !mine) return no(req.method === "GET" ? "you are not in this town" : "only the owner puts things in this town", 403);
        if (u === "/town/row") { if (req.method === "GET") { peers.list({ mine }).then((o) => sendJson(o)).catch(broke); return true; } if (req.method === "POST") return body(async (d) => [await peers.set(d), 200]); return no("no such thing to do", 404); }
        if (u === "/town/things" && req.method === "GET") { things.ready.then(() => sendJson(things.list({ mine, rev: q.has("rev") ? +q.get("rev") : undefined }))).catch(broke); return true; } if (u === "/town/things" && req.method === "POST") return body(async (d) => { await things.ready; return things.post(d); });
        if (u === "/town/things/file" && req.method === "POST") { const parts = []; let size = 0; req.on("data", (c) => { size += c.length; if (size <= THING_MOST) parts.push(c); else parts.length = 0; }); req.on("end", () => { if (size > THING_MOST) return sendJson({ ok: false, error: "a model may have 30 MB" }, 413); things.ready.then(() => sendJson(...things.put(q.get("kind"), Buffer.concat(parts)))).catch(broke); }); return true; }
        if (u.startsWith("/town/things/file/") && req.method === "GET") { things.ready.then(() => { const f = things.file(u.slice(18), { mine }); if (!f) return sendJson({ ok: false, error: "no such file" }, 404); res.writeHead(200, { "Content-Type": "application/octet-stream", "Content-Length": f.length, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }); res.end(f); }).catch(broke); return true; }
        return no("no such thing to do", 404);
    }
    if (mind && u === "/town/mind" && req.method === "POST") {   // 2026-12-31 -- the town for the brain to map: its owner only
        if (!scanOwner(req) || !fromHere(req)) { req.resume(); sendJson({ ok: false, error: "only the owner, on a page of this bridge" }, 403); return true; }
        readJson((d) => mind.ask(d).then(([o, code]) => sendJson(o, code)).catch((e) => sendJson({ ok: false, error: String((e && e.message) || e) }, 500))); return true;
    }
    if (door && mind && u === "/town/mind" && req.method === "GET") {   // 2026-12-31 -- whoever is in the town, or its owner
        const h = req.headers || {}, who = memberOf(h["x-town-room"], h["x-town-key"]), r = new URL(req.url, "http://x").searchParams.get("rev"); if (!fromHere(req) || (!scanOwner(req) && !(who && door.knows(roomOf(h["x-town-room"]))))) { sendJson({ ok: false, error: "you are not in this town" }, 403); return true; }
        mind.look({ rev: /^\d{1,16}$/.test(r || "") ? +r : undefined }).then((o) => sendJson(o)).catch((e) => sendJson({ ok: false, error: String((e && e.message) || e) }, 500)); return true;
    }
    if (door && u === "/town/bell" && (req.method === "GET" || req.method === "POST")) {
        const broke = (e) => sendJson({ ok: false, error: String((e && e.message) || e) }, 500); if (!scanOwner(req) || !fromHere(req)) { req.resume(); sendJson({ ok: false, error: "only the owner, on a page of this bridge" }, 403); return true; }
        if (req.method === "GET") door.bell().then((o) => sendJson(o)).catch(broke); else readJson((d) => door.setBell(d && typeof d === "object" ? d : {}).then(([o, code]) => sendJson(o, code)).catch(broke)); return true;
    }
    if (u === "/town/step" && req.method === "POST") { readJson((d) => { const o = d && typeof d === "object" ? d : {}, was = memberOf(o.room, text(o.key, 64)), a = step(o); sendJson(...a); if (!door || was || o.leave === true || !a[0].ok) return; try { const p = memberOf(o.room, text(o.key, 64)).p, r = door.came({ room: roomOf(o.room), name: p.name, doing: p.doing, mine: scanOwner(req), here: here(req) }); if (r) r.then((why) => { if (why) console.warn("[town] the doorbell: " + why); }); } catch (e) { console.warn("[town] the doorbell: " + e.message); } }); return true; }
    if (u === "/town/invite" && req.method === "GET") { if (_isRemoteReq(req) || !_isTrustedReq(req)) { // a tunnel's visitors arrive from this very computer, so being local is not enough
        sendJson({ ok: false, error: "local only" }, 403); return true; } sendJson({ ok: true, ...links() }); return true; }
    return false;
};
module.exports.step = step; module.exports.heard = heard; module.exports.rooms = rooms; module.exports.LIMITS = { GONE, MOST, ROOMS, KEEP, LAB, SCREEN, VOICE }; module.exports.lookOf = lookOf; module.exports.takePicture = takePicture; module.exports.nextPicture = nextPicture; module.exports.takeSound = takeSound; module.exports.nextSound = nextSound;
