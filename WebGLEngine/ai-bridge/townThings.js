"use strict";
// WebGLEngine/ai-bridge/townThings.js -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- WHAT THE OWNER HAS PUT IN AVATAR TOWN, KEPT (world/townThings.mjs, ui/townThings.mjs, routes/town.js).
//
//   GET  /town/things[?rev=n]        { ok, yours, rev, things }, or { ok, rev, same: true } when nothing has changed since n
//   GET  /town/things/file/<id>      a model or a picture that stands there. No other file can be had
//   POST /town/things/file?kind=     the bytes of one: { ok, file }                                             } the owner only,
//   POST /town/things                { add: thing } or { change: thing } or { remove: id }: the list again      } on a page of this bridge
// Kept in ~/.swek/town/things (or SWEK_TOWN): things.json, and a copy of every file, so that a thing stays when the model it came from is moved or deleted. A copy that nothing uses any more is thrown away.
// WHO SEES THEM: whoever is in a town the owner has been in, as with the notice board. NOBODY BUT THE OWNER puts anything here: a friend can send no model. Gate: tools/ship/townThings-selfcheck.mjs.
const fs = require("node:fs"), os = require("node:os"), path = require("node:path"), crypto = require("node:crypto"), { pathToFileURL } = require("node:url");
let R = null; const rules = import(pathToFileURL(path.join(__dirname, "..", "world", "townThings.mjs")).href).then((m) => (R = m));   // the same rules as the page's
const ALL = 300e6, FRESH = 3600000;
function createTownThings({ dir = process.env.SWEK_TOWN || path.join(os.homedir(), ".swek", "town"), now = Date.now } = {}) {
    const at = path.join(dir, "things"), file = path.join(at, "things.json"), where = (f) => path.join(at, f + ".bin"), fresh = new Map(); let s = null;
    function load() {
        if (s) return s; let j = null, t = null; try { t = fs.readFileSync(file, "utf8"); } catch (e) {} if (t !== null) try { j = JSON.parse(t); } catch (e) { try { fs.renameSync(file, file + ".broken"); } catch (x) {} } j = j && typeof j === "object" ? j : {};
        const things = (Array.isArray(j.things) ? j.things : []).map(R.thingOf).filter(Boolean).slice(0, R.MOST); return (s = { things, next: Math.max(1, Number.isInteger(j.next) ? j.next : 1, ...things.map((q) => q.id + 1)), rev: now() });
    }
    function keep() { s.rev = Math.max(s.rev + 1, now()); fs.mkdirSync(at, { recursive: true }); fs.writeFileSync(file + ".new", JSON.stringify({ things: s.things, next: s.next })); fs.renameSync(file + ".new", file); }
    /** Copies that no thing uses and that were not handed in just now. Not after a list that could not be read: they may still be wanted then. */
    function sweep() { if (fs.existsSync(file + ".broken")) return; const used = new Set(load().things.map((t) => t.file)), t = now(); let l = []; try { l = fs.readdirSync(at); } catch (e) {} for (const f of l) { const id = f.slice(0, -4); if (!/^[0-9a-f]{32}\.bin$/.test(f) || used.has(id) || t - (fresh.get(id) ?? -1e12) < FRESH) continue; fresh.delete(id); try { fs.rmSync(path.join(at, f)); } catch (e) {} } }
    const held = () => { let n = 0; try { for (const f of fs.readdirSync(at)) n += fs.statSync(path.join(at, f)).size; } catch (e) {} return n; };
    const no = (error, code = 400) => [{ ok: false, error }, code];
    return {
        ready: rules,
        list({ mine, rev } = {}) { const l = load(); return rev === l.rev ? { ok: true, yours: !!mine, rev, same: true } : { ok: true, yours: !!mine, rev: l.rev, things: mine ? l.things.slice() : l.things.map((t) => ({ ...t, name: "" })) }; },
        /** The bytes of a file that stands in the town, or null. */
        file(id, { mine } = {}) { if (!R.isFile(id) || !(load().things.some((t) => t.file === id) || (mine && fresh.has(id)))) return null; try { return fs.readFileSync(where(id)); } catch (e) { return null; } },
        put(kind, bytes) {
            if (kind !== "model" && kind !== "picture") return no("there is no such kind of thing"); const why = kind === "model" ? R.glbWhy(bytes) : R.pictureWhy(bytes); if (why) return no(why); sweep(); const id = crypto.createHash("sha256").update(bytes).digest("hex").slice(0, 32);
            if (!fs.existsSync(where(id))) { if (held() + bytes.length > ALL) return no("there is no room for more files: take something away first", 409); fs.mkdirSync(at, { recursive: true }); fs.writeFileSync(where(id) + ".new", bytes); fs.renameSync(where(id) + ".new", where(id)); } fresh.set(id, now()); return [{ ok: true, file: id }, 200];
        },
        post(d) {
            const l = load(), done = () => { keep(); sweep(); return [this.list({ mine: true }), 200]; }; if (d.remove !== undefined) { const i = l.things.findIndex((t) => t.id === d.remove); if (i < 0) return [this.list({ mine: true }), 200]; l.things.splice(i, 1); return done(); }
            const add = d.add !== undefined, was = add ? null : l.things.find((t) => t.id === (d.change && d.change.id)); if (!add && !was) return no("that is not there any more", 404); if (add && l.things.length >= R.MOST) return no(`there are ${R.MOST} things here, which is as many as fit: take one away first`, 409);
            const t = R.thingOf(add ? { ...d.add, id: 0 } : { ...was, ...d.change, id: was.id, kind: was.kind, file: was.file, shape: was.shape }); if (!t) return no("that is nothing that can stand in the town"); if (t.file && !fs.existsSync(where(t.file))) return no("its file is not here", 404); const why = R.whyNot(add ? { ...t, id: -1 } : t, l.things); if (why) return no(why, 409);
            if (add) { t.id = l.next++; l.things.push(t); } else l.things[l.things.indexOf(was)] = t; return done();
        },
    };
}
const heardThings = (j) => (R ? R.heardThings(j) : { ok: false, error: "just a moment" });
module.exports = { createTownThings, heardThings, ALL };
