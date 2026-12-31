// WebGLEngine/ai-bridge/cityStore.js -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/cityStore-selfcheck.mjs.
//
// REAL PLACES, KEPT ON THIS COMPUTER (2026-12-30, the owner: "could we choose the local town by default? ... can i see my house?"), for bomber-city.html, so that a place seen once is there without the internet:
//   file   one of OpenCities' files (359 places, free, no key; vendor/opencities). Only its two hosts, only below /places/, also after a redirect.
//   town   the houses, roads, water and woods around a point, from OpenStreetMap's Overpass servers (ODbL): for a town that OpenCities does not have. They are busy and often refuse: each is asked in turn, twice round.
//   height a square of ground heights (Terrain Tiles on AWS, Mapzen's; free, no key), a kilometre or more wide, for the hills of my-town.html (render/townGround.mjs).
//   find   where an address is (OpenStreetMap's Nominatim), asked only when the owner types one.
// It lies in ~/.swek/cities (or SWEK_CITIES). What is kept is used first; when it is older than FRESH it is asked for again, and if that fails the kept one is served as it is.
// A town is asked for by a point rounded to about 100 m, so the servers are told the block and not the door; the door is found in the page. Every route is the owner's (the server asks that before it comes here).
"use strict";
const fs = require("node:fs"), path = require("node:path"), os = require("node:os"), crypto = require("node:crypto");
const HOSTS = Object.freeze(["opencities.dev", "maps.opencities.dev"]), OVERPASS = Object.freeze(["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass.private.coffee/api/interpreter"]);
const ASKED = 2, FRESH = 14 * 86400e3, BIGGEST = 150e6, HALVES = Object.freeze([600, 1000, 1500]), UA = "SweKEngine", M_LAT = 111320;

/** Whether an address is one of OpenCities' files. */
function mayFetch(url) { let u; try { u = new URL(url); } catch (e) { return false; } return u.protocol === "https:" && !u.port && !u.username && !u.password && HOSTS.includes(u.hostname) && (u.hostname === "maps.opencities.dev" || /^\/places\/[\w./-]+$/.test(u.pathname)) && !u.pathname.includes(".."); }
/** The address of a square of heights; "": there is none such. */
function heightTile(z, x, y) { const n = [z, x, y].map((v) => (/^\d{1,6}$/.test(String(v)) ? Number(v) : NaN)); return n.every(Number.isInteger) && n[0] >= 9 && n[0] <= 14 && n[1] < 2 ** n[0] && n[2] < 2 ** n[0] ? `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${n.join("/")}.png` : ""; }
/** The point a town is asked for by, and its box [south, west, north, east]. null: not a place, or not a size on offer. */
function townAsk(lat, lon, half) {
    lat = Number(lat); lon = Number(lon); half = Number(half); if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 80 || Math.abs(lon) > 180 || !HALVES.includes(half)) return null;
    const la = Math.round(lat * 1000) / 1000, lo = Math.round(lon * 1000) / 1000, dy = half / M_LAT, dx = half / (M_LAT * Math.cos(la * Math.PI / 180)), f = (x) => Number(x.toFixed(5));
    return { at: [la, lo], half, box: [f(la - dy), f(lo - dx), f(la + dy), f(lo + dx)] };
}
function townQuery(box) { const b = `(${box.join(",")})`; return `[out:json][timeout:60];(way["building"]${b};relation["building"]["type"="multipolygon"]${b};way["highway"]${b};way["natural"~"^(water|wood|beach|coastline)$"]${b};relation["natural"="water"]${b};node["natural"="tree"]${b};node["highway"="traffic_signals"]${b};way["waterway"~"^(river|stream|canal)$"]${b};way["landuse"~"^(forest|grass|recreation_ground|cemetery|meadow)$"]${b};way["leisure"~"^(park|pitch|golf_course|garden)$"]${b};);out geom;`; }

function createCityStore({ env = process.env, dir = env.SWEK_CITIES || path.join(os.homedir(), ".swek", "cities"), get = (...a) => fetch(...a), now = Date.now, wait = (ms) => new Promise((f) => setTimeout(f, ms)) } = {}) {
    const going = new Map(), nameOf = (key) => path.join(dir, crypto.createHash("sha256").update(key).digest("hex").slice(0, 40));
    const kept = (key) => { const at = nameOf(key); try { const age = now() - fs.statSync(at + ".bin").mtimeMs, about = JSON.parse(fs.readFileSync(at + ".json", "utf8")); return { body: fs.readFileSync(at + ".bin"), type: about.type, age }; } catch (e) { return null; } };
    const keep = (key, body, type, what) => { const at = nameOf(key), t = at + "." + process.pid + ".new"; try { fs.mkdirSync(dir, { recursive: true, mode: 0o700 }); fs.writeFileSync(at + ".json", JSON.stringify({ type, what, bytes: body.length, at: now() }), { mode: 0o600 }); fs.writeFileSync(t, body, { mode: 0o600 }); fs.renameSync(t, at + ".bin"); fs.utimesSync(at + ".bin", now() / 1000, now() / 1000); return true; } catch (e) { return false; } };
    /** What is kept, or else what bring() brings. Two who ask at once get one answer. */
    function have(key, what, bring, good = () => true) {
        const k = kept(key); if (k && k.age < FRESH && good(k.body)) return Promise.resolve({ ok: true, ...k, from: "kept" }); if (going.has(key)) return going.get(key);
        const p = bring().then((r) => { if (r.ok) keep(key, r.body, r.type, what); return r.ok ? { ...r, from: "new" } : k ? { ok: true, ...k, from: "kept" } : r; }, (e) => (k ? { ok: true, ...k, from: "kept" } : { ok: false, code: 502, error: String((e && e.message) || e).slice(0, 200) })).finally(() => going.delete(key));
        going.set(key, p); return p;
    }
    const body = async (r) => { if (Number(r.headers.get("content-length")) > BIGGEST) throw new Error("too big"); const b = Buffer.from(await r.arrayBuffer()); if (b.length > BIGGEST) throw new Error("too big"); return b; };
    const file = (url) => !mayFetch(url) ? Promise.resolve({ ok: false, code: 400, error: "not one of OpenCities' files" }) : have("file " + url, { kind: "file", url }, async () => {
        let u = url; for (let hop = 0; hop < 4; hop++) {
            const r = await get(u, { redirect: "manual", headers: { "User-Agent": UA }, signal: AbortSignal.timeout(120000) });
            if (r.status >= 300 && r.status < 400) { u = new URL(r.headers.get("location") || "", u).href; if (!mayFetch(u)) return { ok: false, code: 502, error: "sent on to another place" }; continue; }
            if (!r.ok) return { ok: false, code: r.status, error: `opencities.dev answered ${r.status}`, after: r.headers.get("retry-after") || "" };
            return { ok: true, body: await body(r), type: /json/.test(r.headers.get("content-type") || "") || u.endsWith(".json") ? "application/json" : "application/octet-stream" };
        }
        return { ok: false, code: 502, error: "sent on too often" };
    });
    function town(lat, lon, half) {
        const a = townAsk(lat, lon, half); if (!a) return Promise.resolve({ ok: false, code: 400, error: "not a place, or not a size on offer" });
        return have(`town ${a.at.join()} ${a.half}`, { kind: "town", at: a.at, half: a.half }, async () => {
            let why = ""; for (let round = 0; round < 2; round++) { if (round) await wait(8000); for (const o of OVERPASS) try {
                const r = await get(o, { method: "POST", headers: { "User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded" }, body: "data=" + encodeURIComponent(townQuery(a.box)), signal: AbortSignal.timeout(75000) });
                if (!r.ok) { why = `${new URL(o).hostname} answered ${r.status}`; continue; } const d = JSON.parse((await body(r)).toString("utf8"));
                if (!Array.isArray(d.elements) || /runtime error|timed out/i.test(d.remark || "")) { why = `${new URL(o).hostname} did not finish`; continue; }
                return { ok: true, type: "application/json", body: Buffer.from(JSON.stringify({ v: ASKED, at: a.at, half: a.half, box: a.box, elements: d.elements })) };
            } catch (e) { why = `${new URL(o).hostname}: ${String((e && e.message) || e).slice(0, 100)}`; } }
            return { ok: false, code: 503, error: "OpenStreetMap's servers are busy (" + why + ")" };
        }, (b) => b.subarray(0, 40).toString().startsWith(`{"v":${ASKED},`));   // a town kept before the traffic lights were asked for is asked for again; it still serves when the map does not answer
    }
    function height(z, x, y) {
        const url = heightTile(z, x, y); if (!url) return Promise.resolve({ ok: false, code: 400, error: "not a square of heights" });
        return have("file " + url, { kind: "height", url }, async () => { const r = await get(url, { redirect: "error", headers: { "User-Agent": UA }, signal: AbortSignal.timeout(30000) }); if (!r.ok) return { ok: false, code: 502, error: `the heights answered ${r.status}` }; const b = await body(r); return b.length > 8 && b.readUInt32BE(0) === 0x89504e47 ? { ok: true, type: "image/png", body: b } : { ok: false, code: 502, error: "the heights sent something else" }; });
    }
    /** Where an address is: [{ name, at }]. Not kept: it is an address. */
    async function find(q) {
        q = String(q || "").trim(); if (q.length < 3 || q.length > 200) return { ok: false, code: 400, error: "type a street and a town" };
        try { const r = await get("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=" + encodeURIComponent(q), { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(20000) }); if (!r.ok) return { ok: false, code: 502, error: `the address search answered ${r.status}` };
            const l = await r.json(); return { ok: true, found: (Array.isArray(l) ? l : []).map((x) => ({ name: String(x.display_name || "").slice(0, 300), at: [Number(x.lat), Number(x.lon)] })).filter((x) => x.at.every(Number.isFinite)) };
        } catch (e) { return { ok: false, code: 502, error: "the address search did not answer" }; }
    }
    /** What is kept: [{ kind, url | at, half, bytes }]. */
    const saved = () => { try { return fs.readdirSync(dir).filter((n) => /^[0-9a-f]{40}\.json$/.test(n)).map((n) => { try { const d = JSON.parse(fs.readFileSync(path.join(dir, n), "utf8")); return { ...d.what, bytes: d.bytes }; } catch (e) { return null; } }).filter(Boolean); } catch (e) { return []; } };
    /** GET /city/<what>. True when it was one of these. The caller has made sure that it is the owner. */
    function route(req, res) {
        const u = new URL(req.url, "http://x"), q = u.searchParams, say = (code, o) => { res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store" }); res.end(JSON.stringify(o)); };
        const give = (p) => { p.then((r) => { if (!r.ok) return say(r.code >= 400 ? r.code : 502, { ok: false, error: r.error, after: r.after || "" }); res.writeHead(200, { "Content-Type": r.type, "Content-Length": r.body.length, "Cache-Control": "no-store", "X-From": r.from }); res.end(r.body); }).catch((e) => say(500, { ok: false, error: String((e && e.message) || e) })); return true; };
        if (u.pathname === "/city/file") return give(file(q.get("u") || "")); if (u.pathname === "/city/town") return give(town(q.get("lat") ?? NaN, q.get("lon") ?? NaN, q.get("half")));
        if (u.pathname === "/city/height") return give(height(q.get("z"), q.get("x"), q.get("y")));
        if (u.pathname === "/city/saved") { say(200, { ok: true, dir, saved: saved() }); return true; } if (u.pathname === "/city/find") { find(q.get("q")).then((r) => say(r.ok ? 200 : r.code, r)); return true; }
        return false;
    }
    return { file, town, height, find, saved, route, dir };
}
module.exports = { createCityStore, mayFetch, heightTile, townAsk, townQuery, HOSTS, HALVES, FRESH };
