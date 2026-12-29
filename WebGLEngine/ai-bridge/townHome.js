"use strict";
// WebGLEngine/ai-bridge/townHome.js -- 2026-12-24 -- THE REAL LAMPS BEHIND "MY HOME" IN AVATAR TOWN (world/townHomeScene.mjs, ui/townHome.mjs).
//
// Keith: "we could have a light switch, or all different kinds of smart home 3d controls that actually trigger lights etc in the real world". The engine already speaks to Home Assistant, Govee,
// WLED and OpenRGB (haBridge.js, goveeBridge.js, wledBridge.js, rgbBridge.js), each in words of its own. This puts what they have in one list of plain things, and takes one plain wish at a time:
//   GET  /town/home   { ok, yours, shared, lamps, more, left, from }
//   POST /town/home   { id, do, value, sure }  ->  { ok } or { ok: false, error }      do: power, level, color, kelvin, warmth, open, run, strip (2 to 24 colours side by side: WLED only)
//   POST /town/home   { share: true | false }   lets friends in the town use them too; kept in memory only, so it is off again after a restart
// A lamp is { id, kind, name, on, level, rgb, kelvin, warm, can, here, seen, guard, slow }: `seen` false means nobody can ask it what it is doing, and what is shown is what was last sent.
//
// WHAT IS NEVER IN THE LIST, so that no page can ask for it: locks, garage doors and gates, alarms, valves, scripts and automations. Whatever its name says could do harm when it goes on or off by
// a slip (a freezer, a heater, a pump, a garage) is there but `guard`ed: the wish must say `sure`, which the town sends only after its red cover has been lifted.
// WHO MAY: this computer and the home network. Whoever came through a tunnel is a friend: they see that there is a home and nothing in it, until the owner lets them use it; and then neither
// the guarded things nor the heating. A page on another site cannot send a wish either (its Origin is not this bridge's).
// `ok` MEANS THE WISH WAS TAKEN, NOT THAT THE LAMP CHANGED. The page goes on showing the lamp as it last answered, and says so when it did not. Never tried with real lamps in the box this was
// written in: Home Assistant is played by a stand-in with its own words. Gate: tools/ship/townHome-selfcheck.mjs.
const FRESH = 900, MOST = 200, SLOW_LIST = 60000, GOVEE_LIST = 600000, FRIEND = { wishes: 12, in: 10000 };
const RISKY = /\b(garage|gates?|doors?|locks?|alarms?|sirens?|ovens?|stoves?|hobs?|cookers?|heaters?|heating|boilers?|furnaces?|irons?|kettles?|fryers?|pumps?|sprinklers?|irrigation|valves?|water|gas|freezers?|fridges?|refrigerators?|servers?|nas|routers?|modems?|switchboard|mains?|ups|medical|cpap|oxygen|aquariums?|tanks?|chargers?|fireplaces?|sauna|tub|spa|pool|generators?|inverters?|battery|batteries)\b/i;
const HOME_AWAY = /\b(arriv\w*|welcome|leav\w*|away|vacation|holiday|unlock\w*|open\w*)\b/i;   // a scene can hold a lock; these are the ones that would
const BLIND = /\b(blinds?|shades?|curtains?|drapes?|shutters?|awnings?|rollers?)\b/i;   // a cover that does not say what it is, but is called one of these
const NEVER = new Set(["lock", "alarm_control_panel", "valve", "siren"]), SOFT = new Set(["blind", "shade", "curtain", "shutter", "awning"]), COLOURS = new Set(["hs", "rgb", "rgbw", "rgbww", "xy"]), GONE = new Set(["unavailable", "unknown"]);
const words = (v, n = 48) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim().slice(0, n), whole = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v))), rgbOf = (v) => (Array.isArray(v) && v.length >= 3 && v.slice(0, 3).every(Number.isFinite) ? v.slice(0, 3).map((x) => whole(x, 0, 255)) : null);
const spaced = (s) => String(s || "").replace(/[_.-]+/g, " "), risky = (name, id = "") => RISKY.test(spaced(name)) || RISKY.test(spaced(id));   // "switch.garage_freezer" is three words

/** One of Home Assistant's things in plain words, "never" for one that is left out on purpose, or null for one that is no control at all. */
function fromHa(s) {
    const id = String((s && s.entity_id) || ""), domain = id.split(".")[0], cls = String(s.device_class || ""), on = s.state === "on", lamp = (kind, more) => ({ id: "ha:" + id, kind, name: words(s.name) || id, on, level: null, rgb: null, kelvin: null, warm: null, here: !GONE.has(s.state), seen: true, guard: false, slow: false, ...more });
    if (NEVER.has(domain) || (domain === "cover" && !SOFT.has(cls) && !(cls === "" && BLIND.test(spaced(s.name)) && !risky(s.name, id)))) return "never";
    if (domain === "light") {
        const modes = Array.isArray(s.supported_color_modes) ? s.supported_color_modes : [], colour = modes.some((m) => COLOURS.has(m)), warm = modes.includes("color_temp") && s.min_color_temp_kelvin > 0 && s.max_color_temp_kelvin > s.min_color_temp_kelvin ? [s.min_color_temp_kelvin, s.max_color_temp_kelvin] : null, dims = colour || !!warm || modes.some((m) => m === "brightness" || m === "white" || m === "color_temp") || Number.isFinite(s.brightness);
        return lamp("light", { level: dims ? (on ? whole((Number.isFinite(s.brightness) ? s.brightness : 255) / 2.55, 1, 100) : 0) : null, rgb: on ? rgbOf(s.rgb_color) : null, kelvin: on && Number.isFinite(s.color_temp_kelvin) ? s.color_temp_kelvin : null, warm, can: ["power", ...(dims ? ["level"] : []), ...(colour ? ["color"] : []), ...(warm ? ["kelvin"] : [])] });
    }
    if (domain === "switch") return lamp(cls === "outlet" ? "plug" : "switch", { can: ["power"], guard: risky(s.name, id) });
    if (domain === "fan") return lamp("fan", { level: Number.isFinite(s.percentage) ? whole(s.percentage, 0, 100) : null, can: ["power", ...(Number.isFinite(s.percentage) ? ["level"] : [])], guard: risky(s.name, id) });
    if (domain === "cover") { const at = Number.isFinite(s.current_position) ? whole(s.current_position, 0, 100) : null; return lamp("blind", { on: s.state !== "closed", moving: s.state === "opening" || s.state === "closing", level: at, can: ["open", ...(at !== null ? ["level"] : [])] }); }
    if (domain === "climate") { const lo = +s.min_temp, hi = +s.max_temp, at = Number.isFinite(s.temperature) ? s.temperature : null; if (!(hi > lo) || at === null) return null; return lamp("heat", { on: s.state !== "off" && !GONE.has(s.state), level: at, range: [lo, hi, +s.target_temp_step > 0 ? +s.target_temp_step : hi > 45 ? 1 : 0.5], now: Number.isFinite(s.current_temperature) ? s.current_temperature : null, can: ["warmth"] }); }
    if (domain === "scene") return lamp("scene", { on: false, here: s.state !== "unavailable", can: ["run"], guard: risky(s.name, id) || HOME_AWAY.test(spaced(s.name)) || HOME_AWAY.test(spaced(id)) });
    return null;
}
const ORDER = ["light", "plug", "switch", "fan", "blind", "heat", "scene"];
const why = (e) => { const t = String((e && e.message) || e || ""); return /\b40[13]\b/.test(t) ? "it refused the token" : /timeout|ECONN|ENOTFOUND|EHOST|ENET|fetch failed|unreachable|aborted/i.test(t) ? "it did not answer" : words(t, 80) || "it did not answer"; };

/** ha, govee, wled and rgb are the engine's own bridges, or stand-ins with the same words. */
function createTownHome({ ha, govee, wled, rgb, now = Date.now }) {
    let got = null, at = -1e12, flying = null, shared = false, asked = {}; const said = new Map(), slow = {}, wishes = [];
    const once = async (key, every, read) => { const k = slow[key]; if (k && now() - k.at < every) return k.value; const value = await read(); slow[key] = { at: now(), value }; return value; }, remember = (id, more) => said.set(id, { ...said.get(id), ...more });
    const SOURCES = {
        ha: { name: "Home Assistant", on: () => !!(ha && ha.configured()), async read() { const list = (await ha.states()).map(fromHa), never = list.filter((l) => l === "never").length; asked.left = never; return list.filter((l) => l && l !== "never"); },
            act(l, what, v) {
                const entity_id = l.id.slice(3), domain = entity_id.split(".")[0], call = (service, data = {}) => ha.callService(domain, service, { entity_id, ...data });
                if (what === "power") return call(v ? "turn_on" : "turn_off"); if (what === "run") return call("turn_on"); if (what === "open") return call(v === "stop" ? "stop_cover" : v ? "open_cover" : "close_cover"); if (what === "warmth") return call("set_temperature", { temperature: v });
                if (what === "color") return call("turn_on", { rgb_color: v }); if (what === "kelvin") return call("turn_on", { color_temp_kelvin: v }); if (domain === "cover") return call("set_cover_position", { position: v }); if (domain === "fan") return call("set_percentage", { percentage: v }); return v > 0 ? call("turn_on", { brightness_pct: v }) : call("turn_off");
            } },
        govee: { name: "Govee", on: () => !!(govee && govee.getConfig().keySet), async read() {   // its list costs one of a day's allowance of questions, and it is not asked what a lamp is doing
            const r = await once("govee", GOVEE_LIST, () => govee.devices()); if (!r.ok) throw new Error(r.error); return r.devices.filter((d) => d.controllable !== false).map((d) => { const id = "govee:" + d.device, s = said.get(id) || {}, cmds = d.cmds && d.cmds.length ? d.cmds : ["turn", "brightness", "color", "colorTem"]; return { id, kind: "light", name: words(d.name), on: !!s.on, level: cmds.includes("brightness") ? s.level ?? 100 : null, rgb: s.rgb || null, kelvin: s.kelvin || null, warm: cmds.includes("colorTem") ? [2000, 9000] : null, here: true, seen: false, guard: false, slow: true, can: ["power", ...(cmds.includes("brightness") ? ["level"] : []), ...(cmds.includes("color") ? ["color"] : []), ...(cmds.includes("colorTem") ? ["kelvin"] : [])] }; }); },
            async act(l, what, v) { const d = l.id.slice(6), r = what === "power" ? await govee.power(d, v) : what === "level" ? (v > 0 ? await govee.brightness(d, v) : await govee.power(d, false)) : what === "color" ? await govee.color(d, { r: v[0], g: v[1], b: v[2] }) : await govee.colorTem(d, v); if (!r.ok) throw new Error(r.error); remember(l.id, what === "power" ? { on: v } : what === "level" ? (v > 0 ? { on: true, level: v } : { on: false }) : what === "color" ? { on: true, rgb: v, kelvin: null } : { on: true, kelvin: v, rgb: null }); } },
        wled: { name: "WLED", on: () => !!(wled && wled.getConfig().hasDevice), async read() { const s = await wled.state(); if (!s.ok) throw new Error(s.error); const i = await once("wled", SLOW_LIST, () => wled.info()); return [{ id: "wled:strip", kind: "light", name: words(i.ok && i.name) || "Light strip", on: !!s.on, level: s.on ? whole(s.bri / 2.55, 1, 100) : 0, rgb: s.on ? rgbOf(s.col) : null, kelvin: null, warm: null, here: true, seen: true, guard: false, slow: false, can: ["power", "level", "color", ...(wled.strip && s.len > 8 ? ["strip"] : [])] }]; },
            async act(l, what, v) { const r = what === "strip" ? await wled.strip(v) : what === "power" ? await wled.power(v) : what === "color" ? await wled.setColor(v) : v > 0 ? await wled.raw({ on: true, bri: whole(v * 2.55, 1, 255) }) : await wled.power(false); if (!r.ok) throw new Error(r.error); } },
        rgb: { name: "OpenRGB", quiet: true, on: () => !!rgb, async read() { const list = await once("rgb", SLOW_LIST, async () => { try { return await rgb.listDevices(); } catch (e) { return []; } }); return list.filter((d) => !/^light\./.test(String(d.id))).map((d) => { const id = "rgb:" + d.id, s = said.get(id) || {}; return { id, kind: "light", name: words(d.name), on: !!s.on, level: null, rgb: s.rgb || null, kelvin: null, warm: null, here: true, seen: false, guard: false, slow: false, can: ["power", "color"] }; }); },   // when it works through Home Assistant its lamps are on the list already
            async act(l, what, v) { const id = l.id.slice(4), rgbNow = what === "color" ? v : (said.get(l.id) || {}).rgb || [255, 255, 255]; if (what === "power" && !v) await rgb.off(id); else await rgb.setColor(id, "#" + rgbNow.map((x) => x.toString(16).padStart(2, "0")).join("")); remember(l.id, what === "power" ? { on: v, rgb: rgbNow } : { on: true, rgb: v }); } },
    };
    async function gather() {
        asked = {}; const all = await Promise.all(Object.entries(SOURCES).map(async ([key, s]) => { if (!s.on()) return { key, lamps: [], state: "off" }; try { return { key, lamps: await s.read(), state: "on" }; } catch (e) { return { key, lamps: [], state: "gone", why: why(e) }; } }));
        const lamps = all.flatMap((a) => a.lamps).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id)); got = { lamps: lamps.slice(0, MOST), more: Math.max(0, lamps.length - MOST), left: asked.left || 0, from: all.filter((a) => a.state !== "off" && !(SOURCES[a.key].quiet && !a.lamps.length)).map((a) => ({ name: SOURCES[a.key].name, state: a.state, ...(a.why ? { why: a.why } : {}), lamps: a.lamps.length })) }; at = now(); return got;
    }
    const read = () => { if (flying) return flying; if (got && now() - at < FRESH) return Promise.resolve(got); flying = gather().finally(() => { flying = null; }); return flying; }, forFriends = (l) => !l.guard && l.kind !== "heat";
    return {
        async list({ mine }) { if (!mine && !shared) return { ok: true, yours: false, shared: false, lamps: [], more: 0, left: 0, from: [] }; const g = await read(); return mine ? { ok: true, yours: true, shared, ...g } : { ok: true, yours: false, shared: true, lamps: g.lamps.filter(forFriends), more: 0, left: 0, from: [] }; },
        async act(d, { mine }) {
            const no = (error, code = 400) => [{ ok: false, error }, code]; if (typeof d.share === "boolean") { if (!mine) return no("only the owner of this home can do that", 403); shared = d.share; return [{ ok: true, shared }, 200]; } if (!mine && !shared) return no("this is a private home", 403);
            if (!mine) { const t = now(); while (wishes.length && t - wishes[0] > FRIEND.in) wishes.shift(); if (wishes.length >= FRIEND.wishes) return no("one thing at a time, please", 429); wishes.push(t); }
            const l = (got || (await read())).lamps.find((q) => q.id === d.id) || (await read()).lamps.find((q) => q.id === d.id); if (!l || (!mine && !forFriends(l))) return no("there is no such thing here", 404); if (!l.can.includes(d.do)) return no(`${l.name} cannot do that`); if (!l.here) return no("it cannot be reached just now", 409); if (l.guard && d.sure !== true) return no("lift its cover first", 409);
            let v = d.value; if (d.do === "power") { if (typeof v !== "boolean") return no("on or off?"); } else if (d.do === "open") { if (typeof v !== "boolean" && v !== "stop") return no("open, close or stop?"); } else if (d.do === "color") { v = rgbOf(v); if (!v) return no("which colour?"); } else if (d.do === "strip") { v = Array.isArray(v) && v.length >= 2 && v.length <= 24 ? v.map(rgbOf) : [null]; if (v.includes(null)) return no("which colours?"); } else if (d.do !== "run") { if (!Number.isFinite(v)) return no("how much?"); if (d.do === "warmth") { const [lo, hi, step] = l.range; v = +(Math.max(lo, Math.min(hi, lo + Math.round((v - lo) / step) * step))).toFixed(2); } else v = d.do === "kelvin" ? whole(v, l.warm[0], l.warm[1]) : whole(v, 0, 100); }
            try { await SOURCES[l.id.split(":")[0]].act(l, d.do, v); at = -1e12; return [{ ok: true }, 200]; } catch (e) { return no(why(e), 502); }
        },
        get shared() { return shared; },
    };
}
module.exports = { createTownHome, fromHa, risky };
