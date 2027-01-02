// WebGLEngine/ui/townShow.mjs -- 2026-12-25 -- TOWN TV'S SHOW: what goes on in Avatar Town while it is on the air, so that the camera that picks its own shots (world/townDirector.mjs) has something to pick.
//
// Keith's fourth round: "The camera picks its own shots, such as Ada and Bo talking, the fly jumping or the lab running, and sends a nonstop show to your TV."
//
//   Ada and Bo      walk about (world/townPaths.mjs, world/townStroll.mjs), meet, talk, now and then do something together, and part again: createCast.
//   the guests      a fly, a car, a fish and a crab. Their brains are the ones town-brain.html runs (ui/townBrains.mjs), here on this page, unless somebody has brought one of the kind already. What they do
//                   about Ada and Bo is up to them: nobody tells the fly when to jump.
//   the rest        another experiment in the yard every few minutes, a brain at pinball on the big screen, and the weather: createProgramme. None of it while somebody else is using that thing.
// WHOEVER IS IN THE TOWN COMES FIRST. Walk up to Ada and she stops for you; turn a knob of the lab and it is yours until you go. When the show ends they walk home, and what it switched on goes off.
//   the news        two and a half minutes in, and every quarter of an hour: ui/townNews.mjs, from what the engine itself has on record. Handed in as `desk`.
// No AI is asked (ui/townLines.mjs has their words). The picture, its titles and the way to a TV are ui/townFilm.mjs's. Gate: tools/ship/townTv-selfcheck.mjs.
"use strict";
import { move, HOMES } from "../world/avatarTown.mjs"; import { MEET, LOOKS, wayTo, straight, lane, kerb } from "../world/townPaths.mjs"; import { TALKS, pickTalk, fill, LAB_WORDS } from "./townLines.mjs"; import { KINDS } from "../world/townWeather.mjs"; import { GUESTS, kindOf, sizeOf, aside } from "../world/townGuests.mjs"; import { FITS, YARD, seenFrom } from "../world/labYard.mjs"; import { SCREEN } from "../world/townScreen.mjs"; import { createDirector } from "../world/townDirector.mjs";

export const APART = 1.5, PACE = 1.25, TURNS = 3.4, ROOM = 1.15;   // metres between two who talk, metres a second on foot, radians a second when they turn, metres they leave to whoever they pass
/** What the two can do together, and how far apart they have to stand for it (vendor/emotes/pack/catalog.json). */
export const TOGETHER = Object.freeze({ HighFlyers: 1.45, LeftHanging: 1.382, QuickDraw: 1.806, Shockwave: 1.412, StringTheory: 1.85, NearMiss: 1.096 });
const SOLO = ["pose", "listen", "dance", "guitar", "drums", "lift", "flex"], IDS = Object.freeze(["ada", "bo"]), clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), near = (a) => Math.atan2(Math.sin(a), Math.cos(a)), far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/**
 * Ada and Bo, on foot. two: their bodies, { x, z, head }, which this moves. say(who, text, done): has a line said and calls done() after it; hush(): cuts it short. look(who, feeling, move). together(name): the two do that, and
 * how many seconds it takes. fly(): where a fly sits, or null: now and then one of them runs at it, and what comes of that is the fly's affair. now(): what is in the town (ui/townLines.mjs's hasOf). crowd(): everybody else on foot, { x, z }. car(): { x, z, head, speed, box } or null. things(): what stands about for now, a parked car for one, { x, z, r }. Pure: rand is the only chance in it.
 */
export function createCast({ rand, two, names = ["Ada", "Bo"], say, hush = () => {}, look = () => {}, together = null, news = () => null, now = () => ({}), crowd = () => [], car = () => null, things = () => [], fly = () => null, least = 9, most = 24 }) {
    const all = two.map((b, i) => ({ i, b, way: [], face: null, spot: null, speed: 0, pace: PACE * (0.94 + 0.14 * rand()), stuck: 0, tries: 0, ghost: 0, waits: 0, runs: 0, chase: false, idle: 8 + 12 * rand() })), said = [], pick = (l) => l[Math.min(l.length - 1, Math.floor(rand() * l.length))];
    let state = "apart", clock = 0, until = 2 + 3 * rand(), T = null, M = null, line = -1, turn = 0, speaking = -1, about = "", pause = 0, n = 0, told = false, act = "", events = [], tease = 40 + 40 * rand();
    const send = (m, x, z, face) => { m.spot = { x, z }; m.face = face; m.way = far(m.b, m.spot) < 0.08 ? [] : wayTo(m.b, m.spot, things()); m.at = null; m.stuck = m.tries = 0; m.waits = 0; m.runs = 0; m.chase = false; }, there = (m) => !m.way.length && (m.face === null || Math.abs(near(m.face - m.b.head)) < 0.12), left = (m) => { let at = [m.b.x, m.b.z], d = 0; for (const c of m.way) { d += Math.hypot(c[0] - at[0], c[1] - at[1]); at = c; } return d; };
    function walk(m, dt) {
        const b = m.b; m.ghost = Math.max(0, m.ghost - dt); if (!m.way.length) { m.speed = Math.max(0, m.speed - 5 * dt); if (m.face !== null) b.head += clamp(near(m.face - b.head), -TURNS * dt, TURNS * dt); return; }
        const last = m.way.length === 1, [x, z] = m.way[0], d = Math.hypot(x - b.x, z - b.z); if (d < (last ? 0.05 : 0.07) || (!last && d < 0.35 && straight([b.x, b.z], m.way[1]))) { m.way.shift(); return walk(m, dt); }   // a corner is rounded only where there is nothing to walk into
        const mate = two[1 - m.i], other = all[1 - m.i], people = m.ghost > 0 ? [] : [...crowd(), mate], c = car(); let wait = false, a = Math.atan2(x - b.x, z - b.z), v = m.runs || m.pace; if (last && d < 1.6 && people.some((o) => (o !== mate || !other.way.length) && far(o, m.spot) < 0.95)) { m.way = []; return; }   // somebody stands there already: near enough
        for (const o of people) {   // round whoever is in the way, along a circle about them
            const f = far(o, b), off = near(Math.atan2(o.x - b.x, o.z - b.z) - a), need = Math.asin(Math.min(1, ROOM / f)); if (f > 3.2 || f > d + 0.3 || Math.abs(off) >= need) continue; let side = off >= 0 ? 1 : -1;
            if (o === mate && other.speed > 0.3) { const w = Math.atan2(m.speed * Math.sin(b.head) - other.speed * Math.sin(o.head), m.speed * Math.cos(b.head) - other.speed * Math.cos(o.head)), by = near(Math.atan2(o.x - b.x, o.z - b.z) - w); side = by < -0.06 ? -1 : 1; }   // two who walk: on the side they would pass on anyhow, which is the same for both of them, or else each keeps to the right
            a += off - side * need;
        }
        if (c && c.speed > 0.6 && m.waits < 4.5 && !lane(b.x, b.z) && lane(b.x + (1.1 + 0.11 * m.speed ** 2) * Math.sin(a), b.z + (1.1 + 0.11 * m.speed ** 2) * Math.cos(a))) { const s = Math.sin(c.head), k = Math.cos(c.head), on = (b.x - c.x) * s + (b.z - c.z) * k, by = (b.x - c.x) * k - (b.z - c.z) * s; if (on > -1 && on < 3.4 * c.speed && Math.abs(by) < 4.5) { v = 0; m.waits += dt; wait = true; } }   // looks before crossing: that takes them some three seconds, and whoever runs needs room to stop
        const off = near(a - b.head); b.head += clamp(off, -TURNS * dt, TURNS * dt); v *= clamp(1.35 - Math.abs(off), 0, 1); if (last) v = Math.min(v, Math.max(0.3, (m.runs ? 3.2 : 1.7) * d)); m.speed += clamp(v - m.speed, -5 * dt, (m.runs ? 6 : 2.2) * dt);
        const go = Math.min(d, m.speed * dt), h = last && d < 0.5 ? a : b.head, to = move(b, Math.sin(h) * go, Math.cos(h) * go, people), was = { x: b.x, z: b.z }; b.x = to.x; b.z = to.z; const push = c && c.box && aside(b, c, c.box); if (push) { const p = move(b, push.x, push.z, []); b.x = p.x; b.z = p.z; } const went = Math.min(far(b, was), m.at ? far(was, m.at) : 1); m.at = was;   /* 2026-12-30: and from one step to the next, for the page may have put them back: it did, beside the parked car, and they walked on the spot for good */
        m.stuck = !wait && went < 0.3 * Math.max(go, 0.3 * dt) + 1e-4 ? m.stuck + dt : Math.max(0, m.stuck - 2 * dt);   // turning to and fro before somebody gets nobody anywhere either
        if (m.stuck > (m.i ? 0.8 : 2.2)) { m.stuck = 0; m.tries++; const round = [...things(), ...people.filter((o) => far(o, b) < 4)]; const way = wayTo(b, m.spot, round); if (way.length && m.tries < 4) m.way = way; else if (state === "home") { m.ghost = 1.6; m.way = wayTo(b, m.spot, things()); } else if (state === "gather") return apart(); else m.way = []; }   // another way, round whoever will not move; Bo looks for one first, so that they do not both step aside. Where there is none they let it be; only on the way home it is past them all the same
    }
    /** One of them runs at the fly. It has the last word: it may be up and away long before, or never. */
    function chase() { const f = fly(); if (!f) return; const m = [...all].sort((p, q) => far(p.b, f) - far(q.b, f))[0], d = far(m.b, f); if (d < 4 || d > 26) return; send(m, f.x, f.z, null); if (!m.way.length || far({ x: m.way[m.way.length - 1][0], z: m.way[m.way.length - 1][1] }, f) > 1.5) return send(m, m.b.x, m.b.z, m.b.head); m.runs = 3.9; m.chase = true; m.since = clock; }
    function chased(m) { const f = fly(), d = f ? far(m.b, f) : 99; if (f && d > 1.15 && m.way.length && !m.tries && clock - m.since < 12) { if (d < 9) m.way = m.way.length > 1 ? m.way : [[f.x, f.z]]; return; } m.chase = false; m.runs = 0; m.way = []; m.face = m.b.head; look(m.i, f ? "unsure" : "delighted", f ? "shrug" : null); m.idle = clock + 9; tease = clock + 70 + 70 * rand(); until = Math.max(until, clock + 6); }
    /** Two places to talk at, face to face, which nobody stands on. */
    const placesOf = (s) => { const x = Math.sin(s.turn) * APART / 2, z = Math.cos(s.turn) * APART / 2; return [{ x: s.x - x, z: s.z - z, face: s.turn }, { x: s.x + x, z: s.z + z, face: s.turn + Math.PI }]; }, open = (p, r = 1.2) => crowd().every((o) => far(o, p) > r);
    function gather() {
        T = news() || pickTalk(now(), said, rand); const fit = MEET.filter((s) => placesOf(s).every((p) => open(p))), by = fit.filter((s) => s.by === T.by); if (!fit.length) return apart(); M = pick(by.length ? by : fit); let p = placesOf(M); if (far(two[0], p[0]) + far(two[1], p[1]) > far(two[0], p[1]) + far(two[1], p[0])) p = [p[1], p[0]];
        all.forEach((m, i) => send(m, p[i].x, p[i].z, p[i].face)); state = "gather"; until = clock + 80; told = false;
    }
    function apart(more = 0) { act = about = ""; speaking = -1; T = null; state = "apart"; until = clock + more + least + (most - least) * rand(); const free = LOOKS.filter((s) => open(s)); let first = null; for (const m of rand() < 0.5 ? all : [all[1], all[0]]) { const l = free.filter((s) => s !== first && (!first || far(s, first) > 5) && far(s, m.b) > 3); if (!l.length) continue; const s = pick(l); first = s; send(m, s.x, s.z, Math.atan2(s.to.x - s.x, s.to.z - s.z)); } }
    function next() {
        const l = T.lines[++line]; if (!l) { said.push(T.id); if (said.length > 80) said.shift(); look(0, null, null); look(1, null, null); about = ""; if (together && rand() < 0.4) { act = pick(Object.keys(TOGETHER)); const d = (APART - TOGETHER[act]) / 2; for (const m of all) m.slide = { x: m.spot.x + Math.sin(m.face) * d, z: m.spot.z + Math.cos(m.face) * d }; pause = 0.5; state = "act"; return; } return apart(); }
        const [who, feeling, move9, text, what] = l, mine = ++turn; speaking = who; about = what; look(who, feeling, move9 || null); say(who, fill(text, names, now()), () => { if (mine !== turn) return; speaking = -1; pause = 0.3 + 0.45 * rand(); });
    }
    return {
        all, said, get state() { return state; }, get speaking() { return speaking; }, get place() { return M; }, get subject() { return T; }, events: () => events, speed: (i) => all[i].speed,
        /** What the camera is told of the conversation, or null while there is none. */
        talk: () => (state === "talk" || state === "act" ? { a: IDS[0], b: IDS[1], speaks: speaking < 0 ? "" : IDS[speaking], about, back: M.back, n, act: state === "act" } : null),
        step(dt) {
            clock += dt; events = []; if (state === "off") return; if (state !== "held") for (const m of all) walk(m, dt);
            if (state === "apart") { for (const m of all) if (there(m) && lane(m.b.x, m.b.z)) { const k = kerb(m.b); if (k) send(m, k.x, k.z, m.face); }   /* a fly may have led one of them there: nobody stays in the street */
                for (const m of all) if (there(m) && clock > m.idle) { m.idle = clock + 13 + 17 * rand(); if (rand() < 0.45) look(m.i, null, pick(SOLO)); } for (const m of all) if (m.chase) chased(m); if (clock > tease && all.every((m) => !m.chase)) { tease = clock + 25; chase(); } if (clock > until && all.every(there)) gather(); }
            else if (state === "gather") { const [a, b] = all.map(left); if (!told && Math.max(a, b) < 6 && Math.max(a, b) > 1) { told = true; events.push({ kind: "meet", id: IDS[a > b ? 0 : 1] }); } if (all.some((m) => !open(m.spot, 0.95))) apart(); else if (all.every(there)) { state = "talk"; n++; line = -1; pause = 0.6; } else if (clock > until) apart(); }
            else if (state === "talk") { if (speaking < 0 && (pause -= dt) <= 0) next(); }
            else if (state === "act") { for (const m of all) if (m.slide) { m.b.x += (m.slide.x - m.b.x) * (1 - Math.exp(-9 * dt)); m.b.z += (m.slide.z - m.b.z) * (1 - Math.exp(-9 * dt)); } if (pause > 0 && (pause -= dt) <= 0) until = clock + together(act) + 0.4; else if (pause <= 0 && clock > until) { for (const m of all) m.slide = null; apart(); } }
            else if (state === "home" && all.every(there)) state = "off";
        },
        /** Somebody wants one of them: they stop where they are, and go on with something else afterwards. */
        hold(on) { if (on && !/held|off|home/.test(state)) { turn++; if (speaking >= 0) hush(); speaking = -1; about = act = ""; for (const m of all) { m.way = []; m.face = null; m.speed = 0; m.slide = null; } state = "held"; } else if (!on && state === "held") apart(3); },
        /** The show is over, and they go home. */
        home() { turn++; if (speaking >= 0) hush(); speaking = -1; about = act = ""; if (state === "act" || state === "talk") for (const i of [0, 1]) look(i, null, null); state = "home"; all.forEach((m, i) => { m.slide = null; send(m, HOMES[i].x, HOMES[i].z, Math.atan2(-HOMES[i].x, -HOMES[i].z)); }); },
    };
}

/** How many cells each of the brains has, as its title says; the gate counts them. */
export const CELLS = Object.freeze({ fly: 42, car: 46, fish: 99, crab: 16, pinball: 42 });
const PLACES = { roofs: "From over the roofs", fountain: "The fountain", harbour: "The harbour", street: "The west side", beach: "The beach", square: "The square" };
/** What is written at the top of the picture when something new begins: { big, small }, or null. title: the director's; now: as for a talk, with `subject`, `name` of the lab's experiment, and `names`. */
export function titleOf(title, now) {
    const { kind, view } = title; if (kind === "talk") return { big: now.names.join(" and "), small: now.subject ? now.subject.title : "" }; if (kind === "fly") return { big: "The fly", small: `${CELLS.fly} cells, traced in a real one` }; if (kind === "car") return { big: "The car", small: `Nobody in it but ${CELLS.car} cells, wired like a fly\u2019s compass` };
    if (kind === "fish") return { big: "The fish", small: `${CELLS.fish} cells, traced in a real zebrafish` }; if (kind === "crab") return { big: "The crab", small: "Sixteen cells that watch the whole horizon" }; if (kind === "lab") return { big: "The physics lab", small: now.name ? now.name[0].toUpperCase() + now.name.slice(1) : "" }; if (kind === "screen") return now.pinball ? { big: "The big screen", small: `${CELLS.pinball} cells play pinball on a table of this town` } : { big: "The big screen", small: "" };
    if (kind === "person") return title.id === IDS[0] || title.id === IDS[1] ? { big: now.names[IDS.indexOf(title.id)], small: "" } : { big: "A visitor", small: "" }; if (kind === "sky") return { big: "The weather", small: (KINDS[now.weather] || KINDS.fine).label }; return { big: "Avatar Town", small: PLACES[view] || "" };
}

/**
 * What changes in the town by itself. lab, screen and sky are each { free(), set(...) }: free() is whether nobody else is using it. sky.set(kind), lab.set(id), screen.set(on); lab.id() is the experiment that is there now. Pure.
 */
export function createProgramme({ rand, lab, screen, sky, labs = Object.keys(LAB_WORDS) }) {
    const some = (a, b) => a + (b - a) * rand(), SKY = [["fine", 230, 400], ["cloudy", 90, 150], ["rain", 130, 190], ["storm", 90, 140], ["cloudy", 80, 130]], was = []; let day = 0, dry = some(150, 260), sheet = some(110, 170), show = some(25, 50), on = false, spoilt = false;
    return {
        get playing() { return on; }, /** The person chose the weather: it is left alone from then on. */ leaveSky() { spoilt = true; },
        step(dt) {
            if (!spoilt && (dry -= dt) <= 0) { day = (day + 1) % SKY.length; const [kind, a, b] = SKY[day]; dry = some(a, b); sky.set(kind); }
            if ((sheet -= dt) <= 0) { if (!lab.free()) sheet = 20; else { const there = lab.id ? lab.id() : "", l = labs.filter((id) => id !== there && !was.includes(id)), id = l[Math.min(l.length - 1, Math.floor(rand() * l.length))]; if (lab.set(id) === false) sheet = 5; else { was.push(id); if (was.length > Math.floor(labs.length * 0.7)) was.shift(); sheet = some(140, 210); } } }
            if ((show -= dt) <= 0) { if (on) { on = false; if (screen.free()) screen.set(false); show = some(100, 180); } else if (screen.free()) { on = true; screen.set(true); show = some(260, 380); } else show = 20; }
        },
        /** The show is over: what it switched on goes off, and the weather is as it was. */
        end(weather) { if (on && screen.free()) screen.set(false); on = false; if (!spoilt) sky.set(weather); },
    };
}

export const STEP = 0.05, TITLE = 4.6;   // seconds: how often a brain is asked, and how long a title stays
const SHOWN = Object.freeze({ fly: { tall: 0.7 }, car: { tall: 1.5 }, fish: { tall: 0.25 }, crab: { tall: 0.45 } }), NEWS = Object.freeze({ fly: { takeoff: "jump" }, car: { honk: "honk" }, fish: { dart: "dart" }, crab: { run: "run" } }), SKIES = Object.freeze({ storm: 2.4, rain: 1.4, cloudy: 0.9, fine: 0.6 }), STILL = 40;

/**
 * The whole of it, for the page. two: Ada's and Bo's bodies, { x, z, head, want }; names() -> what they are called. me() -> { x, y, z, head, speed, aboard }. friends() -> everybody else in the room, their guests with them, { n, x, y, z, head, speed, doing }.
 * make[kind]({ n }) -> a guest's body (world/townFlyBody.mjs and the others), or a promise of one; brains() -> ui/townBrains.mjs. ground(x, z). say(who, text, done), hush(), look(who, feeling, move), together(name) -> seconds: as createCast has them.
 * lab: { free(), set(id), id(), run(), things(), keep(), back(kept) }, the last two for what was going on there before; screen: { free(), set(on), on(), picture() }; sky: { kind(), set(kind) }. busy(): somebody wants Ada or Bo.
 */
export function createTownShow({ rand = Math.random, two, names, me, friends = () => [], make, brains = () => import("./townBrains.mjs"), ground, say, hush, look, together, lab, screen, sky, street = () => ({}), things = () => [], desk = null, busy = () => false, data = {} }) {
    let cast = null, prog = null, dir = null, on = false, turn = 0, was = "fine", kept = null, labWas = "", owed = 0, out = null, told = null, title = null, age = 0, trip = 60, moved = { x: 0, z: 0, t: 0 }, clock = 0; const own = new Map(), coming = new Set(), failed = new Map(), before = new Map(), theirs = (kind) => friends().some((p) => kindOf(p) === kind);
    /** Lets a guest of ours in, unless a friend has brought one of its kind. */
    async function bring(kind) {
        const mine = turn; coming.add(kind); try { const [{ BRAINS }, body] = await Promise.all([brains(), make[kind]({ n: kind === "car" ? 1 : 0 })]), brain = await BRAINS[kind].make(rand); brain.live([], STEP); const now = brain.tells(kind);   /* a car knows where it is once it has been asked to move */ if (mine !== turn || !on || theirs(kind)) return body.leave(); own.set(kind, { n: "tv-" + kind, kind, brain, body: Object.assign(body, { name: "the " + kind, n: "tv-" + kind }), a: now, b: now, doing: now.doing, x: now.x, y: now.y, z: now.z, head: now.head, speed: 0 }); } catch (e) { failed.set(kind, String((e && e.message) || e).slice(0, 160)); data.showMissed = [...failed].map(([k, why]) => `${k}: ${why}`).join("; "); } finally { coming.delete(kind); }
    }
    const home = (kind) => { const g = own.get(kind); if (g) g.body.leave(); own.delete(kind); }, person = (n, p, y = 0) => ({ n, x: p.x, y, z: p.z, head: p.head, speed: p.speed || 0, doing: "" });
    /** Everybody as a guest's brain is told of them, and what moves in the lab's yard. */
    const folk = () => { const m = me(); return [person("me", m, m.y || 0), ...two.map((b, i) => person("tv" + i, { ...b, speed: cast ? cast.speed(i) : 0 })), ...friends(), ...own.values()].map((p) => { const s = sizeOf(p); return { n: p.n, x: p.x, y: p.y || 0, z: p.z, head: p.head, speed: p.speed, half: s.half, wide: s.wide, doing: p.doing }; }); };
    function think() { const all = folk(), things = seenFrom(lab.things(), lab.run()); for (const g of own.values()) { g.brain.live([...all.filter((p) => p.n !== g.n), ...things], STEP, street()); g.a = g.b; g.b = g.brain.tells(g.kind); g.doing = g.b.doing; g.speed += 0.4 * (Math.hypot(g.b.x - g.a.x, g.b.z - g.a.z) / STEP - g.speed); } }
    const now = () => { const id = lab.id(), fly = own.get("fly"), car = own.get("car"); return { guests: Object.keys(SHOWN).filter((k) => own.has(k) || theirs(k)), lab: LAB_WORDS[id] || "", touch: !!(FITS[id] && FITS[id].touch), pinball: screen.on(), weather: sky.kind(), jumps: fly ? fly.brain.count().jumps : 0, rounds: car ? car.brain.count().rounds : 0, place: desk ? desk.place() : "", failing: desk ? desk.failing() : "" }; };
    const guestOf = (kind) => own.get(kind) || friends().find((p) => kindOf(p) === kind) || null, stands = (p) => !p.y || p.y < 0.2;
    /** What the director is told: { subjects, talk, happened }. */
    function seen() {
        const subjects = [], happened = [...cast.events()], m = me(), add = (id, kind, p, more = {}) => subjects.push({ id, kind, x: p.x, y: p.y, z: p.z, head: p.head, speed: p.speed || 0, state: "", tall: 1.7, ...more }); two.forEach((b, i) => add(IDS[i], "person", { ...b, y: ground(b.x, b.z), speed: cast.speed(i) }));
        if (far(m, moved) > 0.5) moved = { x: m.x, z: m.z, t: clock }; if (!m.aboard) add("me", "person", { ...m, y: ground(m.x, m.z) }, { worth: clock - moved.t < STILL ? 0.5 : 0.08 });   // you, but not for minutes on end while you only watch
        const taken = new Set(); for (const p of [...own.values(), ...friends()]) { const kind = kindOf(p); if (!kind) { if (!p.aboard) add("friend" + p.n, "person", { ...p, y: ground(p.x, p.z) }, { worth: 0.5 }); continue; } const id = taken.has(kind) ? kind + p.n : kind, state = p.doing.split("/")[1]; taken.add(kind); const news = NEWS[kind][state]; if (news && before.get(id) !== state) happened.push({ kind: news, id }); before.set(id, state);
            const fly = kind === "fly" && own.get("fly") === p ? p.brain.where().to : null; add(id, kind, { ...p, y: kind === "fly" ? ground(p.x, p.z) + p.y : kind === "car" ? 0 : p.y }, { state, to: fly || (kind === "fly" && !stands(p) ? p : null), ...SHOWN[kind] }); }
        if (lab.id() && lab.run()) add("lab", "lab", { x: YARD.x, y: YARD.ground, z: YARD.z, head: 0 }, { tall: 2.4 });   // an empty yard is not worth a look, nor one whose experiment is still on its way
        add("sky", "sky", { x: 0, y: 0, z: 0, head: 0 }, { tall: 1, worth: SKIES[sky.kind()] ?? 0.6 }); if (screen.on()) add("screen", "screen", { x: SCREEN.x, y: SCREEN.foot, z: SCREEN.z, head: Math.PI }, { tall: SCREEN.high, full: true });
        const talk = cast.talk(), about = talk && subjects.some((s) => s.id === talk.about) ? talk.about : ""; return { subjects, talk: talk && { ...talk, about }, happened };
    }
    return {
        get on() { return on; }, get cast() { return cast; }, get shot() { return out; }, get title() { return title; }, /** What the director was told last. */ get told() { return told; }, own,
        /** Its guests as the page has friends' ones: { n, kind, doing, body }. */ guests: () => [...own.values()], speed: (i) => (cast ? cast.speed(i) : 0),
        begin() { if (on) return; on = true; turn++; owed = 0; clock = 0; trip = 50 + 40 * rand(); title = out = null; moved = { x: me().x, z: me().z, t: 0 }; failed.clear(); before.clear(); was = sky.kind(); kept = lab.keep ? lab.keep() : null; labWas = lab.id(); for (const b of two) b.want = null; dir = createDirector({ rand });
            cast = createCast({ things, rand, two, names: names(), say, hush, look, together, news: () => (desk ? desk.take() : null), now, crowd: () => [...(me().aboard ? [] : [me()]), ...friends().filter((p) => !kindOf(p) && !p.aboard)], car() { const c = guestOf("car"); return c ? { x: c.x, z: c.z, head: c.head, speed: c.speed, box: GUESTS.car.box } : null; }, fly() { const f = guestOf("fly"); return f && stands(f) && f.doing !== "fly/takeoff" ? { x: f.x, z: f.z } : null; } }); prog = createProgramme({ rand, lab, screen, sky }); },
        end() { if (!on) return; on = false; turn++; prog.end(was); prog = null; if (kept && lab.free() && lab.id() !== labWas) lab.back(kept); for (const kind of [...own.keys()]) home(kind); cast.home(); dir = title = out = null; },
        /** Another shot, please. */ skip() { if (dir) dir.skip(); }, /** The person has chosen the weather. */ mySky() { if (prog) prog.leaveSky(); },
        /** One frame of it. Gives where the camera is, or null when nothing is on the air. */
        step(dt) {
            if (!cast) return null; clock += dt; cast.hold(on && busy()); cast.step(dt); for (const b of two) if (!/held|off/.test(cast.state)) b.want = null; data.show = cast.state; if (!on) { if (cast.state === "off") cast = null; return null; }
            if (desk) desk.step(dt); prog.step(dt); for (const kind of Object.keys(SHOWN)) if (theirs(kind)) home(kind); else if (!own.has(kind) && !coming.has(kind) && !failed.has(kind)) bring(kind);
            for (owed = Math.min(owed + dt, 3 * STEP); owed >= STEP; owed -= STEP) think(); const k = owed / STEP; for (const g of own.values()) { const { a, b } = g; g.x = a.x + (b.x - a.x) * k; g.y = a.y + (b.y - a.y) * k; g.z = a.z + (b.z - a.z) * k; g.head = a.head + near(b.head - a.head) * k; Object.assign(g.body, { x: g.x, y: g.y, z: g.z, want: g.head, doing: g.doing }); g.body.step(dt, g.speed); }
            if ((trip -= dt) < 0) { trip = 25; const f = own.get("fly"); if (f && FITS[lab.id()] && f.brain.visit()) trip = 110 + 90 * rand(); }   // now and then the fly goes to see what the lab is doing
            told = seen(); out = dir.step(dt, told); age += dt; if (out.title) { title = titleOf(out.title, { ...now(), names: names(), subject: cast.subject, name: LAB_WORDS[lab.id()] || "" }); age = 0; } if (out.cut) { data.shot = out.id + "/" + out.shot; data.shots = String(+(data.shots || 0) + 1); } return out;
        },
        /** What is written over the picture: what has just begun, at the top left, and the name of the channel. */
        paint(g, W, H) {
            if (out && out.full) return; const px = H / 720, x = 0.045 * W, y = 0.06 * H, a = title && title.big ? clamp(Math.min(age / 0.35, (TITLE - age) / 0.5), 0, 1) : 0; g.save(); g.textBaseline = "alphabetic"; g.textAlign = "right"; g.font = `700 ${Math.round(19 * px)}px system-ui, sans-serif`; g.fillStyle = "rgba(8,14,24,.5)"; const wide = g.measureText(CHANNEL).width; g.beginPath(); g.roundRect(W - x - wide - 24 * px, y, wide + 24 * px, 34 * px, 6 * px); g.fill(); g.fillStyle = "#ffd479"; g.fillText(CHANNEL, W - x - 12 * px, y + 24 * px);
            if (a > 0) { g.globalAlpha = a; g.textAlign = "left"; const big = `700 ${Math.round(40 * px)}px system-ui, sans-serif`, small = `500 ${Math.round(25 * px)}px system-ui, sans-serif`, s = title.small; g.font = big; let w = g.measureText(title.big).width; g.font = small; w = Math.max(w, s ? g.measureText(s).width : 0); const h = (s ? 100 : 66) * px, X = x - (1 - a) * 26 * px; g.fillStyle = "rgba(8,14,24,.66)"; g.beginPath(); g.roundRect(X, y, w + 50 * px, h, 8 * px); g.fill(); g.fillStyle = "#ffd479"; g.fillRect(X, y + 12 * px, 6 * px, h - 24 * px); g.font = big; g.fillStyle = "#fff"; g.fillText(title.big, X + 26 * px, y + 47 * px); g.font = small; g.fillStyle = "#d5e2f2"; if (s) g.fillText(s, X + 26 * px, y + 82 * px); } g.restore();
        },
    };
}
const CHANNEL = "TOWN TV";
