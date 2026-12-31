// WebGLEngine/ai-bridge/townMachines.js -- 2026-12-31 -- THE OWNER'S OTHER SWEK COMPUTERS, FOR THE LITTLE HOUSES IN AVATAR TOWN (world/townMachines.mjs).
//
// One list out of three that are kept already: who is heard on this network just now, whose address was saved, and who has ever checked in (tools/roundhouse/lighthouse.mjs). Each that has an address is asked
// who it is and what it is doing (/fabric/whoami?probe=1), which answers at once and asks nobody else. Nothing is started, changed or sent anywhere.
// What goes to the page is a name, whether it answered, its version, what it is running and how long ago it was heard. No address and no id: `key` only tells one house from another.
// For the owner alone: ai-bridge/routes/town.js asks who wants to know. Gate: tools/ship/townMachines-selfcheck.mjs.
"use strict";
const crypto = require("crypto");
const FRESH = 8000, HEARD = 60000, KEEP = 60 * 86400000, MOST = 40;
const word = (x, n) => (typeof x === "string" ? x.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202f\u2066-\u2069]/g, " ").trim().slice(0, n) : "");
const version = (x) => (/^v\d{1,6}$/.test(x || "") ? x : null), count = (x) => (Number.isInteger(x) && x >= 0 && x < 1e6 ? x : null);
const keyOf = (s) => crypto.createHash("sha256").update("town-house|" + s).digest("hex").slice(0, 12);
const doingOf = (b) => (!b || typeof b !== "object" || !["idle", "running"].includes(b.state) ? null : b.state === "idle" ? { state: "idle" } : { state: "running", device: word(b.device, 60), round: count(b.round), rounds: count(b.maxRounds), unit: word(b.unit, 16) || "round", at: word(b.at, 40) });

/** self() -> { id, name, version, doing }; heard() -> [{ url, name, lastSeen }]; saved() -> [url]; known(url) -> { name, lastSeen } or null; roster() -> the lighthouse's rows; ask(url) -> what whoami answers, or nothing. */
module.exports = function createTownMachines({ self, heard = () => [], saved = () => [], known = () => null, roster = () => [], ask, now = Date.now }) {
    let kept = null, at = -1e15, going = null; const met = new Map();   // url -> what it last said of itself
    const quiet = (f, none) => { try { return f() || none; } catch (e) { return none; } };
    async function read() {
        const t = now(), me = await self(), urls = new Map(); for (const h of quiet(heard, [])) if (h && h.url) urls.set(String(h.url).replace(/\/+$/, ""), h); for (const u of quiet(saved, [])) { const k = String(u || "").replace(/\/+$/, ""); if (k && !urls.has(k)) urls.set(k, null); }
        const rows = [{ key: keyOf(me.id || "me"), name: word(me.name, 40) || "This computer", here: true, online: true, version: version(me.version), doing: doingOf(me.doing), ago: 0 }], ids = new Set([me.id]), names = new Set([rows[0].name.toLowerCase()]);
        const said = await Promise.all([...urls].slice(0, MOST).map(async ([url, h]) => { let a = null; try { a = await ask(url); } catch (e) {} return { url, h, a: a && a.ok && typeof a.name === "string" ? a : null }; }));
        for (const { url, h, a } of said) {
            if (a) met.set(url, { id: word(a.id, 80), name: word(a.name, 40), version: version(a.version), doing: doingOf(a.doing), t }); const m = met.get(url), k = quiet(() => known(url), null), id = (m && m.id) || (k && k.id) || "", name = (m && m.name) || word(h && h.name, 40) || word(k && k.name, 40);
            if (!name || (id && ids.has(id))) continue; if (id) ids.add(id); names.add(name.toLowerCase());
            const last = Math.max((m && m.t) || 0, (h && h.lastSeen) || 0, (k && k.lastSeen) || 0), online = !!a || !!(h && t - (h.lastSeen || 0) < HEARD); rows.push({ key: keyOf(id || url), name, here: false, online, version: (m && m.version) || null, doing: a ? doingOf(a.doing) : null, ago: online ? 0 : last ? Math.round((t - last) / 1000) : null });
        }
        for (const r of quiet(roster, [])) {   // who only ever checked in, and what the others did not say of their version
            const name = word(r && r.host, 40), last = Date.parse((r && r.lastSeen) || ""); if (!name || !Number.isFinite(last)) continue; const row = rows.find((q) => q.name.toLowerCase() === name.toLowerCase()); if (row) { if (!row.version && !row.here) row.version = version(r.engineVersion); continue; }
            if (t - last > KEEP || rows.length >= MOST) continue; const said9 = t - last < 15 * 60000; names.add(name.toLowerCase()); rows.push({ key: keyOf("host|" + name.toLowerCase()), name, here: false, online: false, version: version(r.engineVersion), doing: said9 ? doingOf(r.roundhouse) : null, ago: Math.max(0, Math.round((t - last) / 1000)) });
        }
        return rows;
    }
    return { /** Everybody who asks within a few seconds gets the one answer. */ list() { if (kept && now() - at < FRESH) return Promise.resolve(kept); if (!going) going = read().then((r) => { kept = r; at = now(); return r; }).finally(() => { going = null; }); return going; } };
};
module.exports.FRESH = FRESH;
