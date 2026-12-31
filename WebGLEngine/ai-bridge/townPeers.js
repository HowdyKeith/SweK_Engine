"use strict";
// WebGLEngine/ai-bridge/townPeers.js -- UNNUMBERED (the version is chosen at ship time) -- 2026-12-31 -- WHICH SWEK COMPUTERS HAVE A HOUSE IN AVATAR TOWN (world/townRow.mjs, ui/townRow.mjs, routes/town.js).
//
//   GET /town/row   { ok, yours, air, friends, houses: [{ name, build, here, busy, doing, ago, me }] }      POST { friends, air }: the owner only
// WHERE THEY COME FROM: this computer; those on the network that this bridge knows, asked who they are (/fabric/whoami?probe=1) and what they run (/package/info); and those that can only be heard from, which check in at the
// lighthouse (tools/roundhouse/lighthouse.mjs). One that was here before keeps its house, dark, for a month. An address that never answered gets none. They are asked at most twice a minute, and only while somebody has the town open.
// WHAT A FRIEND IS TOLD, as the owner chooses: "bare" (as it is at first) the houses, lit or dark, their builds and whether they are at work, called SweK 1, SweK 2; "names" all of it; "none" no houses. Never an address.
// air: whether the names may be seen on Town TV and on a broadcast. Kept in ~/.swek/town/row.json (or SWEK_TOWN). Gate: tools/ship/townThings-selfcheck.mjs.
const fs = require("node:fs"), os = require("node:os"), path = require("node:path"), { pathToFileURL } = require("node:url"); let R = null; const rules = import(pathToFileURL(path.join(__dirname, "..", "world", "townRow.mjs")).href).then((m) => (R = m));
const EVERY = 30000, MONTH = 30 * 86400000, HEARD = 20 * 60000, low = (v) => String(v || "").trim().toLowerCase().replace(/\.local$/, ""), hostOf = (u) => { try { return new URL(u).hostname.toLowerCase(); } catch (e) { return ""; } }, own = (a) => String(a || "").replace(/^::ffff:/, "");
/** What it is doing, in a few words, from tools/roundhouse/activity.mjs's block; null when it does not say. */
const work = (d) => (!d || typeof d !== "object" ? { busy: null, doing: "" } : d.state !== "running" ? { busy: d.state === "idle" ? false : null, doing: "" } : { busy: true, doing: [String(d.device || "").slice(0, 26), Number.isFinite(d.round) ? `${d.unit || "round"} ${d.round}${Number.isFinite(d.maxRounds) ? " of " + d.maxRounds : ""}` : ""].filter(Boolean).join(", ").slice(0, 40) });
/** me(): { id, name, build, doing }. known(): [{ url, name }]. ask(url): { id, name, build, doing } or null. roster(): the lighthouse's rows. */
function createTownPeers({ me, known, ask, roster = () => [], dir = process.env.SWEK_TOWN || path.join(os.homedir(), ".swek", "town"), now = Date.now } = {}) {
    const file = path.join(dir, "row.json"); let s = null, last = -1e12, going = null, wrote = "";
    function load() { if (s) return s; let j = {}; try { j = JSON.parse(fs.readFileSync(file, "utf8")) || {}; } catch (e) {} return (s = { friends: ["none", "names"].includes(j.friends) ? j.friends : "bare", air: j.air === true, seen: (Array.isArray(j.seen) ? j.seen : []).filter((q) => q && typeof q.key === "string" && Number.isFinite(q.at)).slice(0, 40).map((q) => ({ key: q.key.slice(0, 120), name: String(q.name || "").slice(0, 60), build: String(q.build || "").slice(0, 20), at: q.at, here: false, busy: null, doing: "" })) }); }
    function keep() { const t = JSON.stringify({ friends: s.friends, air: s.air, seen: s.seen.map(({ key, name, build, at }) => ({ key, name, build, at })) }); if (t === wrote) return; fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(file + ".new", t); fs.renameSync(file + ".new", file); wrote = t; }
    async function look() {
        await rules; const l = load(), mine = await me(), t = now(), urls = new Map(); for (const p of await known()) { const u = String((p && p.url) || "").replace(/\/+$/, ""); if (/^https?:\/\//.test(u)) urls.set(u, p.name || ""); } const found = new Map(), hosts = new Set();
        const answers = await Promise.all([...urls].slice(0, 32).map(async ([u, name]) => { let a = null; try { a = await ask(u); } catch (e) {} return [u, name, a]; }));
        for (const [u, name, a] of answers) { if (!a || (a.id && a.id === mine.id)) continue; const key = a.id ? "id:" + a.id : "at:" + u; hosts.add(hostOf(u)); if (!found.has(key)) found.set(key, { key, name: a.name || name || "SweK", build: a.build || "", at: t, here: true, ...work(a.doing) }); }
        const names = new Set([low(mine.name), low(mine.host), ...[...found.values()].map((q) => low(q.name))]); for (const r of (await roster()) || []) { const at = Date.parse(r && r.lastSeen); if (!r || !r.key || !Number.isFinite(at) || t - at > MONTH || names.has(low(r.host)) || hosts.has(own(r.remoteHint))) continue; const here = t - at < HEARD; const was = l.seen.find((q) => low(q.name) === low(r.host)), key = was ? was.key : "lh:" + r.key; if (was && at < was.at && !here) continue; found.set(key, { key, name: was ? was.name : r.host || "SweK", build: r.engineVersion || "", at, here, ...(here ? work(r.roundhouse) : { busy: null, doing: "" }) }); }
        for (const q of l.seen) { const f = found.get(q.key); if (f) { Object.assign(q, f); found.delete(q.key); } else Object.assign(q, { here: false, busy: null, doing: "" }); } l.seen.push(...found.values()); const live = new Set([...names, ...l.seen.filter((q) => q.here).map((q) => low(q.name))]); l.seen = l.seen.filter((q) => t - q.at < MONTH && (q.here || !live.has(low(q.name)))).slice(0, 40); last = t; l.mine = mine; try { keep(); } catch (e) {}
    }
    const told = async () => { if (now() - last > EVERY) { going = going || look().finally(() => { going = null; }); if (!s || !s.mine) await going; else going.catch(() => {}); } };   // whoever asks again gets what is known, while it is looked up anew
    return {
        look: () => (going = going || look().finally(() => { going = null; })),
        async list({ mine } = {}) {
            await told(); const l = load(), t = now(), full = mine || l.friends === "names", all = [{ ...l.mine, at: t, here: true, me: true, ...work(l.mine.doing) }, ...l.seen.filter((q) => q.name)], shown = !mine && l.friends === "none" ? [] : [...all.slice(0, 1), ...all.slice(1).sort((a, b) => b.here - a.here).slice(0, R.MOST - 1).sort((a, b) => all.indexOf(a) - all.indexOf(b))];
            return { ok: true, yours: !!mine, air: l.air, ...(mine ? { friends: l.friends, more: all.length - shown.length } : {}), houses: shown.map((q, i) => R.houseOf({ name: full ? q.name : "SweK " + (i + 1), build: q.build, here: q.here, busy: q.busy, doing: full ? q.doing : "", ago: (t - q.at) / 60000, me: q.me })).filter(Boolean) };
        },
        async set(d) { const l = load(); if (["none", "bare", "names"].includes(d.friends)) l.friends = d.friends; if (typeof d.air === "boolean") l.air = d.air; keep(); return this.list({ mine: true }); },
    };
}
const heardRow = (j) => (R ? R.heardRow(j) : { ok: false, error: "just a moment" });
module.exports = { createTownPeers, heardRow, ready: rules, work };
