// WebGLEngine/world/townRealWeather.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/townRealWeather-selfcheck.mjs.
//
// THE WEATHER WHERE YOU LIVE, IN AVATAR TOWN (2026-12-30, the owner: "yes, start on the real weather in avatar town"). The bridge asks Open-Meteo (free, no key; /weather/forecast) and this says what that is in the town: which of world/townWeather.mjs's
// kinds, how much falls, how it blows and whether snow lies. Where you live is render/cityPick.mjs's home(): the house of my-town.html, or the place in SweK's settings. It leaves the browser rounded to a hundredth of a degree, about a kilometre, and the
// town never says or draws the name of the place, since what is drawn may go on the air.
"use strict";
export const EVERY = 15 * 60, AGAIN = 2 * 60, STORE = "swek.town.sky";   // seconds
const inside = (v, a, b) => Math.max(a, Math.min(b, v)), num = (v) => (v !== null && v !== undefined && Number.isFinite(Number(v)) ? Number(v) : null);
/** Which kind a WMO weather code is. */
export function kindOf(code) { const c = Number(code); return c >= 95 ? "storm" : (c >= 71 && c <= 77) || c === 85 || c === 86 ? "snow" : c >= 51 ? "rain" : c === 45 || c === 48 ? "fog" : c === 3 ? "cloudy" : "fine"; }
const HARD = { 51: 0.15, 53: 0.25, 55: 0.35, 56: 0.2, 57: 0.35, 61: 0.35, 63: 0.6, 65: 0.95, 66: 0.35, 67: 0.8, 80: 0.4, 81: 0.65, 82: 1, 71: 0.35, 73: 0.65, 75: 1, 77: 0.3, 85: 0.45, 86: 0.95 };
/** { kind, like } for weather.set(), from the forecast's `current`: { code, cloud (%), windMph, tempF, snowM }. */
export function skyOf(now) {
    const kind = kindOf(now.code), like = {}, cloud = num(now.cloud), mph = num(now.windMph), hard = HARD[Number(now.code)], deep = num(now.snowM), cold = num(now.tempF);
    if (cloud !== null && (kind === "fine" || kind === "cloudy")) like.cover = kind === "fine" ? 0.08 + 0.5 * inside(cloud / 100, 0, 1) : 0.6 + 0.25 * inside(cloud / 100, 0, 1);
    if (mph !== null) { like.wind = inside(mph / 24, 0.08, 1.6); like.swell = 0.9 + 0.45 * like.wind; } if (hard !== undefined) like[kind === "snow" ? "snow" : "rain"] = hard; if (kind === "rain" && hard < 0.3) like.dark = 0.38;
    like.white = deep !== null ? inside((deep - 0.004) / 0.05, 0, 1) : kind === "snow" ? 1 : 0; if (kind === "snow" && (cold === null || cold < 34)) like.white = Math.max(like.white, 0.55); return { kind, like };
}
/** One line for whoever asked. metric: degrees C. */
export function wordsOf(now, metric = false) { const f = num(now.tempF), kind = kindOf(now.code), it = { fine: Number(now.code) >= 2 ? "there are some clouds" : now.isDay === false ? "the night is clear" : "the sky is clear", cloudy: "it is cloudy", rain: Number(now.code) < 58 ? "it is drizzling" : "it is raining", storm: "there is a thunderstorm", snow: "it is snowing", fog: "there is fog" }[kind]; return `Where you live ${it}${f === null ? "" : `, ${metric ? Math.round((f - 32) / 1.8) + " \u00b0C" : Math.round(f) + " \u00b0F"}`}.`; }
/** What is asked of the bridge for a place. */
export const askFor = (at) => `/weather/forecast?lat=${Number(at.lat).toFixed(2)}&lon=${Number(at.lon).toFixed(2)}`;

/** Keeps the town at the real weather while it is on. home() -> { lat, lon } or null; set(kind, like, atOnce); tell(state, now): "home" (no place is known), "failed" or "ok". step(dt) by the page's own clock, so that a hidden page asks nothing. */
export function createReal({ home, set, tell = () => {}, get = fetch }) {
    let on = false, wait = 0, turn = 0, last = null, busy = false;
    async function ask() {
        const at = home(), mine = turn; if (!at) { on = false; tell("home"); return; } busy = true; wait = EVERY;
        try { const r = await get(askFor(at)), d = await r.json(); if (mine !== turn) return; if (!r.ok || !d.ok || !d.current || num(d.current.code) === null) throw new Error(d.error || "no weather came"); const first = !last, s = skyOf(d.current), same = last && JSON.stringify(last.sky) === JSON.stringify(s); last = { now: d.current, sky: s }; if (!same) set(s.kind, s.like); if (first) tell("ok", d.current); }
        catch (e) { if (mine !== turn) return; wait = AGAIN; if (!last) tell("failed"); } finally { if (mine === turn) busy = false; }
    }
    return { get on() { return on; }, get last() { return last; }, start() { turn++; on = true; last = null; busy = false; return ask(); }, stop() { turn++; on = busy = false; last = null; }, step(dt) { if (on && !busy && (wait -= dt) <= 0) ask(); } };
}
