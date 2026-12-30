// WebGLEngine/ui/townNews.mjs -- 2026-12-30 -- THE NEWS ON TOWN TV: now and then Ada and Bo meet by the big screen and read out the newest release, the last test run and the weather outside.
//
// No AI is asked and nothing is made up: every item is written round a fact that was read a moment ago, and an item whose fact could not be read is not in the news. With fewer than two there is none.
//   the release   tools/ship/releases.json, the engine's own record of what was put out: the newest one it knows of, and when. An old record is an old piece of news, and says its age.
//   the tests     what gates.html kept in this browser when its last run ended.
//   the pages     how many page-index.json has.
//   the weather   the engine's own /weather/forecast, where this computer is. The bridge guesses that place from the network, or answers for a town of its own choosing: then it says so, and it is left out.
// WHAT IS NOT FOR EVERYBODY: on YouTube or Twitch the place is not named and a failed test neither. {place} and {failing} are filled in when the line is spoken, not when the news is written, so going on the air in the
// middle of it is no slip. Pure but for gather(). Gate: tools/ship/townNews-selfcheck.mjs.
"use strict";

export const FIRST = 150, EVERY = 900, OLD = 40 * 60e3;   // seconds into the show, seconds from one to the next, and how long (ms) what was read holds
const SKY = { 0: "a clear sky", 1: "a mostly clear sky", 2: "some cloud", 3: "a grey sky", 45: "fog", 48: "freezing fog", 51: "a drizzle", 53: "a drizzle", 55: "a steady drizzle", 56: "freezing drizzle", 57: "freezing drizzle", 61: "a little rain", 63: "rain", 65: "heavy rain", 66: "freezing rain", 67: "freezing rain", 71: "a little snow", 73: "snow", 75: "heavy snow", 77: "grains of snow", 80: "showers", 81: "showers", 82: "heavy showers", 85: "snow showers", 86: "heavy snow showers", 95: "a thunderstorm", 96: "a thunderstorm with hail", 99: "a thunderstorm with hail" };
const num = Number.isFinite, clean = (s, n) => String(s || "").replace(/[^\p{L}\p{N} .,'-]/gu, "").trim().slice(0, n);
/** How long ago, in words. */
export function ago(ms) { const h = ms / 36e5, d = Math.floor(h / 24); return h < 1.5 ? "within the hour" : h < 24 ? `${Math.round(h)} hours ago` : d < 2 ? "a day ago" : d < 60 ? `${d} days ago` : `${Math.round(d / 30.4)} months ago`; }

/** What can be read now. get(path) -> the JSON there; last: what gates.html kept, or null. pin: the { lat, lon } its owner has set in the engine, or null. An answer that makes no sense counts as none. */
export async function gather({ get, last = null, pin = null, now = Date.now() }) {
    const [rel, idx, wx] = await Promise.all(["/tools/ship/releases.json", "/page-index.json", "/weather/forecast" + (pin ? `?lat=${pin.lat}&lon=${pin.lon}` : "")].map((p) => Promise.resolve().then(() => get(p)).catch(() => null))), f = { at: now };
    const out = ((rel && rel.releases) || []).filter((r) => /^v\d+$/.test(r.tag) && num(Date.parse(r.publishedAt)) && Date.parse(r.publishedAt) <= now).sort((a, b) => +b.tag.slice(1) - +a.tag.slice(1))[0]; if (out) f.release = { tag: out.tag, at: Date.parse(out.publishedAt) };
    if (last && num(last.passed) && num(last.failed) && num(last.at) && last.at <= now && now - last.at < 30 * 864e5) f.tests = { at: last.at, passed: last.passed, failed: last.failed, name: last.failed ? clean(String((last.names || [])[0] || "").replace(/^.*\//, "").replace(/-selfcheck.*$/, ""), 40) : "" };
    if (idx && Array.isArray(idx.pages) && idx.pages.length) f.pages = idx.pages.length;
    const c = wx && wx.ok && (wx.detected || pin) && wx.current, t = wx && wx.days && wx.days[1]; if (c && num(c.tempF) && SKY[c.code]) f.weather = { temp: c.tempF, sky: SKY[c.code], wind: num(c.windMph) ? c.windMph : 0, place: pin ? "" : clean(String(wx.place || "").split(",")[0], 30), ...(t && SKY[t.code] && num(t.tMax) && num(t.tMin) ? { next: { sky: SKY[t.code], max: t.tMax, min: t.tMin } } : {}) };
    return f;
}

/** The place, for a line: " in Warwick", or nothing when everybody may be watching. */
export const placeFor = (f, open) => (!open && f && f.weather && f.weather.place ? " in " + f.weather.place : "");
/** And what is said of a test that failed. */
export const failingFor = (f, open) => (!open && f && f.tests && f.tests.name ? `One of them is called ${f.tests.name}. Somebody will have a look.` : "Better a test that fails than one that nobody runs.");

/** The news as a talk like those of ui/townLines.mjs, or null when there is too little. n: how many there have been, so that they do not open alike. */
export function newsTalk(f, { n = 0, now = f ? f.at : 0 } = {}) {
    if (!f || now - f.at > OLD) return null; const a = n % 2, b = 1 - a, items = [], one = (l) => l[Math.floor(n / 2) % l.length];
    if (f.release) items.push([[a, "neutral", "", `The newest release that we know of is version ${f.release.tag.slice(1)}. It came out ${ago(now - f.release.at)}.`, "town"], [b, "curious", "", one(["What was wrong with the one before?", "Is it any better than we are?"])], [a, "calm", "", one(["Nothing that they told us.", "It is newer. That is all that a number says."])]]);
    if (f.tests) { const t = f.tests, when = ago(now - t.at); items.push([[b, t.failed ? "unsure" : "warm", t.failed ? "" : "clap", `The last test run ended ${when}. ${t.passed} passed, and ${t.failed ? t.failed + " failed" : "none failed"}.`, "town"], [a, t.failed ? "calm" : "delighted", "", t.failed ? "{failing}" : "Then we may well be standing where we think we are."]]); }
    else if (f.pages) items.push([[b, "neutral", "", `The engine has ${f.pages} pages by now. We are on one of them.`, "town"], [a, "curious", "", "And who reads the others?"]]);
    if (f.weather) { const w = f.weather; items.push([[a, "neutral", "", `Outside{place} there is ${w.sky}, and it is ${w.temp} degrees.${w.wind >= 15 ? ` The wind blows at ${Math.round(w.wind)} miles an hour.` : ""}`, "sky"], ...(w.next ? [[b, "calm", "", `Tomorrow it will be ${w.next.sky}, between ${w.next.min} and ${w.next.max}.`, "sky"]] : [[b, "calm", "", "In here we choose our own weather."]])]); }
    if (items.length < 2) return null;
    const lines = [[a, "warm", "", one(["Good evening, or whatever it is where you are. This is the news.", "The news, read by {" + a + "} and {" + b + "}."])], ...items.flat(), [b, "warm", "bow", one(["That was the news. We were reading it, as ever.", "That was all. If there is more, nobody wrote it down."])]];
    return Object.freeze({ id: "news-" + n, title: "The news", needs: Object.freeze([]), by: "screen", lines: Object.freeze(lines.map((l) => Object.freeze([l[0], l[1], l[2], l[3], l[4] || ""]))) });
}

/** The news desk of one show: reads when something is due, and hands a talk over once. due(dt) counts the show's seconds. */
export function createDesk({ get, last = () => null, pin = () => null, open = () => false, clock = () => Date.now() }) {
    let t = 0, next = FIRST, n = 0, f = null, busy = false, tried = -1e9;
    return { get facts() { return f; }, get count() { return n; }, place: () => placeFor(f, open()), failing: () => failingFor(f, open()),
        step(dt) { t += dt; if (t > next - 40 && !busy && t - tried > 60 && !(f && clock() - f.at < 6e4)) { busy = true; tried = t; gather({ get, last: last(), pin: pin(), now: clock() }).then((x) => { f = x; }, () => {}).finally(() => { busy = false; }); } },
        /** The news, if it is time and there is any. Asked when the two are about to meet. */
        take() { if (t < next || !f) return null; const talk = newsTalk(f, { n, now: clock() }); next = t + (talk ? EVERY : 120); if (talk) n++; return talk; } };
}
