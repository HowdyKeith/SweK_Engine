// WebGLEngine/world/townHome.mjs -- 2026-12-24 -- "MY HOME" IN AVATAR TOWN: where the room stands, and what a page knows of the real lamps in it. No picture and no network in here.
//
// The room is open to the fountain; its back wall has a board for each of the owner's lamps, plugs, blinds and scenes (world/townHomeScene.mjs draws it, ui/townHome.mjs asks the bridge, and
// ai-bridge/townHome.js is the bridge's side: what is on the list at all, and who may use it).
//
// A SWITCH IS A WISH, A LAMP IS A FACT. The switch goes to where you put it at once. The lamp beside it goes on when the real one says that it is on. If that has not happened after a few seconds
// the switch goes back by itself and the board says that the lamp did not answer. The other way round would be a picture of a lamp that is lit in a room that is dark.
// Gate: tools/ship/townHome-selfcheck.mjs.
"use strict";

/** x, z: the middle of the floor. It opens to the west; deep and wide are half its sides. */
export const HOME = Object.freeze({ x: 15.7, z: 0, deep: 3.2, wide: 3.45, tall: 3.15, step: 0.05, side: 1.7, thick: 0.16, near: 6.4, wake: 24 });
export const inHome = (x, z) => Math.abs(x - HOME.x) <= HOME.deep && Math.abs(z - HOME.z) <= HOME.wide;
/** Its walls, as boxes on the ground: the back one, and two that come half way to the front. */
export const HOME_WALLS = Object.freeze([
    { x0: HOME.x + HOME.deep - HOME.thick, x1: HOME.x + HOME.deep, z0: HOME.z - HOME.wide, z1: HOME.z + HOME.wide },
    ...[-1, 1].map((s) => ({ x0: HOME.x + HOME.deep - 2 * HOME.side, x1: HOME.x + HOME.deep, z0: s < 0 ? HOME.z - HOME.wide : HOME.z + HOME.wide - HOME.thick, z1: s < 0 ? HOME.z - HOME.wide + HOME.thick : HOME.z + HOME.wide })),
].map(Object.freeze));
export const homeWall = (x, z, r = 0) => HOME_WALLS.some((w) => x > w.x0 - r && x < w.x1 + r && z > w.z0 - r && z < w.z1 + r);
/** Its two side walls are lower than anybody's eyes: the camera looks over them. */
export const lowWall = (x, z, r = 0) => !HOME_WALLS.slice(0, 1).some((w) => x > w.x0 - r && x < w.x1 + r && z > w.z0 - r && z < w.z1 + r) && homeWall(x, z, r);
export const fromHome = (p) => Math.hypot(p.x - HOME.x, p.z - HOME.z);

export const ANSWER = 4500, BLIND_ANSWER = 45000, PACE = 350, SLOW_PACE = 1300, NOTE = 6000;   // how long a lamp may take (ms), a blind too; and how often one thing may be asked of one lamp
const NOW = Object.freeze({ power: (l) => l.on, level: (l) => (l.on ? l.level : 0), color: (l) => l.rgb, kelvin: (l) => l.kelvin, warmth: (l) => l.level, open: (l) => l.on, run: () => null });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** Whether the lamp does what was wished. Lamps round: a colour or a warmth that has come close is there. */
export function granted(l, what, value) {
    if (what === "run" || value === "stop") return true; const at = NOW[what](l); if (at === null || at === undefined) return false;
    if (what === "power") return at === value; if (what === "open") return !!l.moving || at === value; if (what === "color") return Math.max(...at.map((x, i) => Math.abs(x - value[i]))) <= 24; return Math.abs(at - value) <= (what === "kelvin" ? 130 : what === "warmth" ? 0.26 : 2);
}
/**
 * What a page knows of the lamps, and what has been wished of them. send(wish) -> Promise of { ok, error }. Call step(now) many times a second and take(answer, now) whenever the bridge has said how
 * things are. view(now) is what to show: every lamp as it last said it was, with `want` holding what has been wished and not yet answered, and `note` for the reader when something went wrong.
 */
export function createHome({ send }) {
    let lamps = [], about = { yours: false, shared: false, from: [], more: 0, left: 0 }, heard = false; const wishes = new Map(), notes = new Map(), last = new Map(), by = (id) => lamps.find((l) => l.id === id);
    const note = (id, text, now) => notes.set(id, { text, until: now + NOTE });
    function push(w, now) {
        const l = by(w.id); if (w.busy || !l) return; const pace = l.slow ? SLOW_PACE : PACE, k = w.id + " " + w.what; if ((l.slow && w.hold) || now - (last.get(k) ?? -1e12) < pace) return; w.busy = true; w.asked = w.value; w.waiting = false; last.set(k, now);
        const done = (r) => { w.busy = false; if (wishes.get(k) !== w) return; if (r && r.ok) { if (same(w.asked, w.value)) w.told = true; else w.waiting = true; } else { wishes.delete(k); note(w.id, (r && r.error) || "the bridge did not answer", w.at); } }; Promise.resolve().then(() => send({ id: w.id, do: w.what, value: w.value, ...(w.sure ? { sure: true } : {}) })).then(done, (e) => done({ ok: false, error: String((e && e.message) || e) }));
    }
    return {
        get heard() { return heard; }, get about() { return about; }, get lamps() { return lamps; }, get waiting() { return wishes.size; },
        take(a, now) { heard = true; about = { yours: !!a.yours, shared: !!a.shared, from: a.from || [], more: a.more || 0, left: a.left || 0, pretend: !!a.pretend, trouble: a.trouble || "" }; lamps = a.lamps || []; for (const [k, w] of wishes) { const l = by(w.id); if (!l) wishes.delete(k); else if (w.told && !w.waiting && !w.hold && granted(l, w.what, w.value)) wishes.delete(k); } for (const [id, n] of notes) if (now > n.until) notes.delete(id); },
        /** hold: a finger is still on it, so that more is coming. sure: its red cover was lifted. */
        want(id, what, value, now, { hold = false, sure = false } = {}) {
            const l = by(id); if (!l || !l.can.includes(what)) return false; const k = id + " " + what, was = wishes.get(k), w = was || { id, what, was: NOW[what](l), busy: false }; if (was && same(was.value, value) && was.told && !hold) { was.hold = false; return true; }
            Object.assign(w, { value, at: now, until: now + (l.kind === "blind" ? BLIND_ANSWER : ANSWER), hold, sure: sure || (was && was.sure), told: false, waiting: w.busy }); wishes.set(k, w); notes.delete(id); if (what === "color") wishes.delete(id + " kelvin"); if (what === "kelvin") wishes.delete(id + " color"); push(w, now); if (!w.busy) w.waiting = true; return true;
        },
        /** The finger is off everything: what was held back is said now. */
        release(now) { for (const w of wishes.values()) if (w.hold) { w.hold = false; w.at = now; const l = by(w.id); w.until = now + (l && l.kind === "blind" ? BLIND_ANSWER : ANSWER); } },
        step(now) {
            for (const [k, w] of wishes) { w.at = now; const l = by(w.id); if (!l) { wishes.delete(k); continue; } if (w.waiting && !w.busy) push(w, now); if (w.hold || w.busy || w.waiting || !w.told) { if (w.hold || w.waiting) w.until = Math.max(w.until, now + ANSWER); continue; }
                if (w.what === "run") { wishes.delete(k); note(w.id, "started", now); continue; } if (now < w.until) continue; wishes.delete(k); if (!granted(l, w.what, w.value) && same(NOW[w.what](l), w.was)) note(w.id, "did not answer", now); }   // it moved, only not to where it was told to: that is an answer
        },
        view(now) { return lamps.map((l) => { const want = {}; for (const w of wishes.values()) if (w.id === l.id) want[w.what] = w.value; const n = notes.get(l.id); return { ...l, want, waiting: Object.keys(want).length > 0, note: n && now < n.until ? n.text : "" }; }); },
    };
}
/** The order on the wall: the ones you starred first, as you starred them. */
export const arrange = (lamps, stars = []) => [...stars.map((id) => lamps.find((l) => l.id === id)).filter(Boolean), ...lamps.filter((l) => !stars.includes(l.id))];

const CANDLE = [255, 180, 107], DAY = [255, 244, 229], NOON = [201, 226, 255];   // white light of 2700, 5000 and 6500 kelvin or so, near enough for a picture
export const kelvinRgb = (k) => { const [a, b, t] = k <= 5000 ? [CANDLE, DAY, (k - 2700) / 2300] : [DAY, NOON, (k - 5000) / 1500], q = Math.max(0, Math.min(1, t)); return a.map((x, i) => Math.round(x + (b[i] - x) * q)); };
/** The light a lamp gives, as red, green and blue from 0 to 1 and a strength from 0 to 1: what it last said, not what was wished. */
export function lightOf(l) { if (l.kind !== "light" || !l.on || !l.here) return { rgb: [0, 0, 0], much: 0 }; const c = l.kelvin ? kelvinRgb(l.kelvin) : l.rgb || kelvinRgb(2900); return { rgb: c.map((x) => x / 255), much: l.level === null ? 1 : 0.25 + 0.75 * Math.sqrt(Math.max(0, Math.min(100, l.level)) / 100) }; }
/** One line on what a thing is doing. */
export function sayLamp(l) {
    if (l.note) return l.note; if (!l.here) return "cannot be reached"; if (l.kind === "scene") return "a scene"; if (l.waiting) return "asking it\u2026";
    const s = l.kind === "blind" ? (l.moving ? "moving" : !l.on ? "shut" : l.level === null || l.level >= 99 ? "open" : l.level + "% open") : l.kind === "heat" ? (l.now === null ? "" : "it is " + +l.now.toFixed(1) + "\u00b0 there") + (l.on ? "" : (l.now === null ? "" : ", ") + "off") : !l.on ? "off" : l.level === null || l.kind === "plug" || l.kind === "switch" ? "on" : "on, " + l.level + "%"; return l.seen === false ? s + ", as last set here" : s;
}

/** The words over the wall: whose lamps these are and how many are lit, and what is wrong, if anything is. `small` is for the wall, `more` for the panel, which has room. */
export function titleOf(about, lamps, page = 0, pages = 1) { const t = words(about, lamps); return { ...t, small: (pages > 1 ? `Page ${page + 1} of ${pages}. ` : "") + t.small }; }
function words(about, lamps) {
    const lights = lamps.filter((l) => l.kind === "light"), lit = lights.filter((l) => l.on && l.here).length, gone = about.from.filter((f) => f.state === "gone");
    if (about.pretend) return { title: "My home: pretend lamps", small: about.trouble ? "These only pretend." : "Nothing real is connected yet.", more: about.trouble || "Nothing real is connected yet. These only pretend." }; if (!about.yours && !about.shared) return { title: "A private home", small: "Its owner can let friends use the switches." };
    const title = lights.length ? `My home: ${lit} of ${(lights.length === 1 ? "1 lamp" : lights.length + " lamps")} on` : "My home"; return { title, small: (gone.length ? gone.map((f) => `${f.name}: ${f.why}.`).join(" ") : about.yours ? "These work the real ones." : "The owner lets you use these. They are real.") };
}

/** Lamps that are not there, for a town whose owner has connected nothing yet: they answer as real ones do, after a moment. */
export function pretendHome() {
    const white = (id, name, more = {}) => ({ id: "play:" + id, kind: "light", name, on: false, level: 0, rgb: null, kelvin: null, warm: null, here: true, seen: true, guard: false, slow: false, can: ["power", "level"], ...more }), keepLevel = {};
    const lamps = [white("desk", "Desk lamp", { on: true, level: 70, kelvin: 2900, warm: [2200, 6500], can: ["power", "level", "kelvin"] }), white("sofa", "Colour lamp", { on: true, level: 85, rgb: [120, 70, 255], can: ["power", "level", "color"] }), white("hall", "Hall light", { level: null, can: ["power"] }), { ...white("radio", "Radio plug", { level: null, can: ["power"] }), kind: "plug" }, { ...white("blind", "Window blind", { on: true, level: 60, can: ["open", "level"] }), kind: "blind" }, { ...white("heat", "Heating", { on: true, level: 20, now: 18.5, range: [7, 30, 0.5], can: ["warmth"] }), kind: "heat" }, { ...white("fan", "Fan", { level: 0, can: ["power", "level"] }), kind: "fan" }, { ...white("freezer", "Freezer plug", { level: null, on: true, can: ["power"], guard: true }), kind: "plug" }, { ...white("film", "Film night", { level: null, can: ["run"] }), kind: "scene" }];
    return {
        list: async () => ({ ok: true, yours: true, shared: false, pretend: true, lamps: lamps.map((l) => ({ ...l })), more: 0, left: 0, from: [] }),
        async act({ id, do: what, value, sure }) {
            const l = lamps.find((q) => q.id === id); if (!l || !l.can.includes(what)) return { ok: false, error: "there is no such thing here" }; if (l.guard && !sure) return { ok: false, error: "lift its cover first" };
            const set = (q, x) => { if (x > 0) keepLevel[q.id] = x; q.on = x > 0; q.level = x; }; if (what === "power") { l.on = value; if (l.level !== null) { if (!value && l.level) keepLevel[l.id] = l.level; l.level = value ? keepLevel[l.id] || 100 : 0; } } else if (what === "level") set(l, value); else if (what === "color") { l.on = true; l.level = l.level || keepLevel[l.id] || 100; l.rgb = [...value]; } else if (what === "kelvin") { l.on = true; l.level = l.level || keepLevel[l.id] || 100; l.kelvin = value; } else if (what === "warmth") l.level = value; else if (what === "open") { if (value !== "stop") set(l, value ? 100 : 0); } else if (what === "run") { set(lamps[0], 15); set(lamps[1], 30); lamps[1].rgb = [255, 60, 20]; lamps[2].on = false; set(lamps[4], 0); }
            return { ok: true };
        },
    };
}
