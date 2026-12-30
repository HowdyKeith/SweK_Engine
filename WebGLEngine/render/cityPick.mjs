// WebGLEngine/render/cityPick.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/townFromMap-selfcheck.mjs.
//
// WHERE YOU LIVE, AND WHICH CITIES THERE ARE (2026-12-30, the owner: "could we choose the local town by default?"), for my-town.html and bomber-city.html.
//   home      the point you chose in my-town.html, or else the one pinned in SweK's settings (engineLocation), or the last your browser gave SweK. It stays in this browser: it is never put into a link or a title.
//   cached    a fetch for OpenCities' loader that goes through this computer's bridge, which keeps what it brings (ai-bridge/cityStore.js). A bridge that may not or cannot: straight to opencities.dev, as before.
//   ownTown   the town around a point, from the open map, through the same bridge.
"use strict";
export const HOME_KEY = "voxelengine.myHouse", PLACES = "https://opencities.dev/places/index.json", HALF = 1500;
const isAt = (p) => !!p && Number.isFinite(p.lat) && Number.isFinite(p.lon) && Math.abs(p.lat) <= 80 && Math.abs(p.lon) <= 180;
/** { lat, lon, address, chosen } or null. chosen: picked in my-town.html, so it is the house; otherwise it is only thereabouts. */
export function home(store = globalThis.localStorage) {
    for (const k of [HOME_KEY, "voxelengine.manualLocation", "voxelengine.lastLocation"]) { try { const p = JSON.parse(store.getItem(k) || "null"); if (isAt(p)) return { lat: p.lat, lon: p.lon, address: k === HOME_KEY ? String(p.address || "") : "", chosen: k === HOME_KEY }; } catch (e) { /* the next one */ } } return null;
}
export function setHome(p, store = globalThis.localStorage) { if (!p) { store.removeItem(HOME_KEY); return null; } if (!isAt(p)) throw new Error("not a place"); store.setItem(HOME_KEY, JSON.stringify({ lat: p.lat, lon: p.lon, address: String(p.address || "").slice(0, 200) })); return home(store); }
const ours = (u) => /^https:\/\/(maps\.)?opencities\.dev\//.test(u);
/** get, but OpenCities' files come through the bridge. */
export const cached = (get) => async (u, o) => { const url = String((u && u.url) || u); if (!ours(url)) return get(u, o); let r = null; try { r = await get("/city/file?u=" + encodeURIComponent(url)); } catch (e) { /* no bridge */ } if (r && (r.ok || (r.status === 404 && (await r.clone().text()).includes("opencities.dev answered 404")))) return r; return get(u, o); };
/** Every place of OpenCities: [{ id, name, region, country, at }]. */
export async function places(get = fetch) { const r = await cached(get)(PLACES); if (!r.ok) throw new Error(`the list of cities did not come (${r.status})`); return (await r.json()).filter((p) => /^[a-z]{2}\/[a-z0-9-]+$/.test(p.id) && Array.isArray(p.center)).map((p) => ({ id: p.id, name: String(p.name), region: String(p.region || ""), country: String(p.country || ""), at: [Number(p.center[0]), Number(p.center[1])] })); }
/** A place as it is written in the search box, and back: what was typed, whole or the only one it can be. */
export const written = (p) => [p.name, p.region === p.name ? "" : p.region, p.country].filter(Boolean).join(", ");
export function chosen(list, typed) { const t = String(typed).trim().toLowerCase(); if (!t) return null; const whole = list.find((p) => written(p).toLowerCase() === t || p.id === t); if (whole) return whole; const named = list.filter((p) => p.name.toLowerCase() === t); if (named.length) return named[0]; const some = list.filter((p) => written(p).toLowerCase().includes(t)); return some.length === 1 ? some[0] : null; }
/** The town's raw map data around a point. */
export async function ownTown(at, half = HALF, get = fetch) { const r = await get(`/city/town?lat=${at[0]}&lon=${at[1]}&half=${half}`), d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || `the map did not come (${r.status})`); return d; }
export async function findAddress(q, get = fetch) { const r = await get("/city/find?q=" + encodeURIComponent(q)), d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || `the address search did not answer (${r.status})`); return d.found; }
