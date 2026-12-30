"use strict";
// WebGLEngine/ai-bridge/townDoor.js -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-30 -- THE DOORBELL AND THE NOTICE BOARD OF AVATAR TOWN (ui/townBoard.mjs, world/townBoard.mjs, routes/town.js).
//
// THE BELL: when a friend walks into the town, one real lamp of the owner's blinks twice and is put back as it was. The owner picks the lamp; until then nothing blinks. It rings from here and not from a page, so
// that it also works when the owner has no page open. It does not ring for anybody at this very computer, for a guest with a brain, for somebody who was here a moment ago (a page that is loaded again), more than once
// a minute, or, unless the owner says otherwise, at night by this computer's clock.
// THE BOARD: short notes that stay when everybody has gone, in ~/.swek/town/door.json (or SWEK_TOWN) and nowhere else.
//   GET  /town/board   { ok, yours, most, notes: [{ id, name, text, at, mine }] }     POST { text, name } puts one up, { down: id } takes one down; both answer the same
//   GET  /town/bell    { ok, lamp, night, lamps: [{ id, name, seen }] }                POST { lamp, night } keeps it, { ring: true } tries it: the owner only
// WHO MAY. A friend must be in a town (by the secret of their own page) whose word the owner has been in too: its link is what let them in. A room that somebody made up has no board and rings no bell. A friend may write, and
// take down what they wrote from the page they still have open; the owner may take down any. When the board is full nobody pushes another's note off it: the owner makes room.
// A LAMP THAT CANNOT BE ASKED what it is doing (Govee, OpenRGB) is left as SweK last set it, or off if SweK never did: the page says so beside its name. Never tried with a real lamp. Gate: tools/ship/townDoor-selfcheck.mjs.
const fs = require("node:fs"), os = require("node:os"), path = require("node:path"), crypto = require("node:crypto");
const NOTE = 160, MOST = 24, ROOMS = 40, EACH = 8000, MINUTE = 60000, ANY = 6, GAP = 60000, BACK = 600000, BLINK = 900, NIGHT = [22, 8], BRAIN = /^(fly|car|fish|crab)\//;
const words = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028\u2029\u202a-\u202e\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim().slice(0, n), isNight = (h) => h >= NIGHT[0] || h < NIGHT[1];
const noteOf = (q) => (q && typeof q === "object" && Number.isInteger(q.id) && q.id > 0 && words(q.text, NOTE) ? { id: q.id, name: words(q.name, 24) || "Friend", text: words(q.text, NOTE), at: Number.isFinite(q.at) ? q.at : 0 } : null);
const off = (a, b, by) => (a === null || a === undefined || b === null || b === undefined ? false : Array.isArray(a) ? a.some((x, i) => Math.abs(x - b[i]) > by) : Math.abs(a - b) > by);

/** home: ai-bridge/townHome.js's. now, wait: a check has its own clock. hour(): of this computer. */
function createTownDoor({ home, dir = process.env.SWEK_TOWN || path.join(os.homedir(), ".swek", "town"), now = Date.now, wait = (ms) => new Promise((r) => setTimeout(r, ms)), hour = () => new Date().getHours() } = {}) {
    const file = path.join(dir, "door.json"), by = new Map(), last = new Map(), lately = new Map(); let all = [], rang = -1e12, ringing = false, s = null;
    function load() {
        if (s) return s; let j = null, t = null; try { t = fs.readFileSync(file, "utf8"); } catch (e) {} if (t !== null) try { j = JSON.parse(t); } catch (e) { try { fs.renameSync(file, file + ".broken"); } catch (x) {} }   // somebody's notes may still be read out of it by hand
        j = j && typeof j === "object" ? j : {}; const notes = (Array.isArray(j.notes) ? j.notes : []).map(noteOf).filter(Boolean).slice(-MOST); return (s = { notes, next: Math.max(1, Number.isInteger(j.next) ? j.next : 1, ...notes.map((q) => q.id + 1)), rooms: (Array.isArray(j.rooms) ? j.rooms : []).filter((r) => /^[a-z0-9-]{3,24}$/.test(r)).slice(-ROOMS), lamp: typeof j.lamp === "string" ? j.lamp.slice(0, 200) : "", night: j.night === true });
    }
    function keep() { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(file + ".new", JSON.stringify(s)); fs.renameSync(file + ".new", file); }
    const knows = (room) => load().rooms.includes(room);
    const list = ({ mine, key = "" }) => ({ ok: true, yours: !!mine, most: MOST, notes: load().notes.map((q) => ({ ...q, mine: !!mine || (!!key && by.get(q.id) === key) })) });
    /** Two blinks of the lamp, and back to how it was. Resolves "" or why not. */
    async function blink() {
        const id = load().lamp, find = async () => (await home.list({ mine: true })).lamps.find((l) => l.id === id), act = async (what, value) => { const [r] = await home.act({ id, do: what, value }, { mine: true }); if (!r.ok) throw new Error(r.error); };
        if (!id) return "no lamp is chosen"; if (ringing) return "it is ringing already"; ringing = true; try {
            const was = await find(); if (!was || was.kind !== "light" || was.guard) return "that lamp is not there any more"; if (!was.here) return "that lamp cannot be reached just now"; let trouble = "";
            try { for (const on of [!was.on, was.on, !was.on]) { await act("power", on); await wait(BLINK); } } catch (e) { trouble = e.message; }
            for (let i = 0; ; i++) try { await act("power", was.on); break; } catch (e) { if (i === 2) return e.message; await wait(2000); }   // whatever went wrong on the way, it is not left like that
            if (was.on && was.seen) { await wait(1200); const is = await find(); if (is && is.on) { if (off(was.rgb, is.rgb, 6) && was.kelvin === null && was.can.includes("color")) await act("color", was.rgb); else if (off(was.kelvin, is.kelvin, 60) && was.can.includes("kelvin")) await act("kelvin", was.kelvin); if (was.level > 0 && off(was.level, is.level, 2) && was.can.includes("level")) await act("level", was.level); } }
            return trouble;
        } catch (e) { return String((e && e.message) || e); } finally { ringing = false; }
    }
    return {
        knows, list,
        /** Somebody has just walked in. here: at this very computer. Gives the blink, or null when it does not ring. */
        came({ room, name, doing = "", mine, here }) {
            if (mine) { const l = load(); if (!l.rooms.includes(room)) { l.rooms.push(room); if (l.rooms.length > ROOMS) l.rooms.shift(); keep(); } } if (here || !knows(room) || BRAIN.test(doing)) return null;
            const t = now(), who = room + "/" + words(name, 24).toLowerCase(), seen = lately.get(who); for (const [k, at] of lately) if (t - at > BACK) lately.delete(k); lately.set(who, t); if (seen !== undefined && t - seen < BACK) return null; if (!load().lamp || t - rang < GAP || (!s.night && isNight(hour()))) return null; rang = t; return blink();
        },
        /** mine: the owner. who: { room, p } of somebody in a town, or null; key: the secret of their page. */
        post(d, { mine, room = "", name = "", key = "" }) {
            const no = (error, code = 400) => [{ ok: false, error }, code], l = load(); if (!mine && !knows(room)) return no("this town has no board", 403);
            if (d.down !== undefined) { const i = l.notes.findIndex((q) => q.id === d.down); if (i < 0) return [list({ mine, key }), 200]; if (!mine && !(key && by.get(d.down) === key)) return no("only the owner, or whoever wrote it, can take a note down", 403); l.notes.splice(i, 1); by.delete(d.down); keep(); return [list({ mine, key }), 200]; }
            const text = words(d.text, NOTE), t = now(); if (!text) return no("there is nothing on that note"); if (l.notes.length >= MOST) return no(mine ? "the board is full: take a note down first" : "the board is full, until its owner takes a note down", 409);
            if (!mine) { all = all.filter((x) => t - x < MINUTE); if (all.length >= ANY || t - (last.get(key) ?? -1e12) < EACH) return no("one note at a time, please", 429); all.push(t); for (const [k, x] of last) if (t - x > MINUTE) last.delete(k); last.set(key, t); }
            const q = { id: l.next++, name: words(name || d.name, 24) || "Friend", text, at: t }; l.notes.push(q); if (key) by.set(q.id, key); keep(); return [list({ mine, key }), 200];
        },
        async bell() { const { lamp, night } = load(); let lamps = []; try { lamps = (await home.list({ mine: true })).lamps.filter((l) => l.kind === "light" && !l.guard && l.can.includes("power")).map(({ id, name, seen }) => ({ id, name, seen })); } catch (e) {} return { ok: true, lamp, night, lamps }; },
        async setBell(d) {
            load(); if (d.ring === true) { const error = await blink(); return [error ? { ok: false, error } : { ok: true }, error ? 409 : 200]; } if (typeof d.night === "boolean") s.night = d.night;
            if (typeof d.lamp === "string") { if (d.lamp && !(await this.bell()).lamps.some((l) => l.id === d.lamp)) return [{ ok: false, error: "there is no such lamp" }, 404]; s.lamp = d.lamp; } keep(); return [await this.bell(), 200];
        },
    };
}
/** What the board of a friend's town answers, copied word by word: our own page draws it. */
function heardBoard(j) { if (!j || typeof j !== "object" || j.ok !== true) return { ok: false, error: words(j && j.error, 200) || "that town has no board" }; return { ok: true, yours: false, most: MOST, notes: (Array.isArray(j.notes) ? j.notes : []).slice(-MOST).map((q) => { const n = noteOf(q); return n && { ...n, mine: q.mine === true }; }).filter(Boolean) }; }
/** A page's secret, as the board remembers it. */
const markOf = (key) => crypto.createHash("sha256").update(String(key)).digest("hex").slice(0, 24);
module.exports = { createTownDoor, heardBoard, markOf, BRAIN, LIMITS: { NOTE, MOST, ROOMS, EACH, ANY, GAP, BACK, BLINK } };
