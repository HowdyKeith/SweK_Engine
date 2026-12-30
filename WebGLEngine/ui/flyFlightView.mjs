// WebGLEngine/ui/flyFlightView.mjs -- 2026-12-29 -- THE WORDS AND THE MAP OF rain-garden-flight.html, where the flying fly (brain/flySurge.mjs) can be watched. Keith: "Put the improved fly in the rain garden page".
//   FLOWN              the flies to choose from: [the name in NOSES, the name on the page]
//   saysOf(S, over)    what it is doing now, or how its flight ended
//   tallyOf(ends)      the flights so far
//   trainedOf(status)  YOURS: the settings you kept in server.html's Background Training (GET /idle-training/status), and what they change in words; null when nothing is kept or it is not from the menu (2026-12-30, "Use it")
//   toMap(x, y)        the wind's frame (cm down the wind of the flower, cm across) on the map, and toMap.back
// Pure. Gate: tools/ship/flyFlightPage-selfcheck.mjs.
"use strict";
export const FLOWN = Object.freeze([["HEED", "The newest"], ["SEEK", "The one before"], ["LAG", "The first"]]);
export const YOURS = Object.freeze(["YOURS", "Yours, from background training"]);
export function trainedOf(j) {
    const t = j && j.ok === true && Array.isArray(j.trainings) ? j.trainings.find((x) => x && x.id === "fly-search") : null; if (!t || !t.changed || !t.now || !t.menu || !t.standard) return null;
    const keys = Object.keys(t.menu); if (Object.keys(t.now).length !== keys.length || !keys.every((k) => Object.hasOwn(t.now, k) && Number.isFinite(t.now[k]) && t.menu[k].choices.includes(t.now[k]))) return null;
    const other = keys.filter((k) => t.now[k] !== t.standard[k]); return other.length ? { picks: Object.fromEntries(keys.map((k) => [k, t.now[k]])), says: other.map((k) => `${t.menu[k].label}: ${t.now[k]} ${t.menu[k].unit} instead of ${t.standard[k]}`).join("; ") } : null;
}
const DOES = { look: "It sets out, and looks for the scent.", surge: "It smells the flower, and flies up the wind.", cast: "It lost the scent, and searches from side to side.", see: "It sees the flower.", round: "Something is in its way: it goes round." };
export function saysOf(S, over = null) {
    if (over) return over.how === "found" ? `It found the flower, after ${over.t.toFixed(1)} seconds.` : over.how === "touched" ? `It flew into the birch, after ${over.t.toFixed(1)} seconds.` : "It did not find the flower in a minute.";
    return S.mode === "cast" && !S.met ? DOES.look : DOES[S.mode] || "";
}
export function tallyOf(ends) {
    if (!ends.length) return "No flight has ended yet."; return [...FLOWN, YOURS].map(([id, name]) => { const l = ends.filter((e) => e.fly === id), n = (h) => l.filter((e) => e.how === h).length; return l.length ? `${name}: ${l.length} ${l.length === 1 ? "flight" : "flights"}, found the flower in ${n("found")}, flew into the birch in ${n("touched")}${n("lost") ? `, lost its way in ${n("lost")}` : ""}.` : ""; }).filter(Boolean).join(" ");
}
const WIDE = 752, TOP = 90, K = 2.3;   // dots; dots above the flower; dots a cm
export const toMap = (x, y) => ({ x: WIDE / 2 + K * y, y: TOP + K * x });
toMap.back = (px, py) => ({ x: (py - TOP) / K, y: (px - WIDE / 2) / K });
