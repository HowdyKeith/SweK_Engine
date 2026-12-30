// WebGLEngine/ui/flyFlightView.mjs -- 2026-12-29 -- THE WORDS AND THE MAP OF rain-garden-flight.html, where the flying fly (brain/flySurge.mjs) can be watched. Keith: "Put the improved fly in the rain garden page".
//   FLOWN              the flies to choose from: [the name in NOSES, the name on the page]
//   saysOf(S, over)    what it is doing now, or how its flight ended
//   tallyOf(ends)      the flights so far
//   toMap(x, y)        the wind's frame (cm down the wind of the flower, cm across) on the map, and toMap.back
// Pure. Gate: tools/ship/flyFlightPage-selfcheck.mjs.
"use strict";
export const FLOWN = Object.freeze([["HEED", "The newest"], ["SEEK", "The one before"], ["LAG", "The first"]]);
const DOES = { look: "It sets out, and looks for the scent.", surge: "It smells the flower, and flies up the wind.", cast: "It lost the scent, and searches from side to side.", see: "It sees the flower.", round: "Something is in its way: it goes round." };
export function saysOf(S, over = null) {
    if (over) return over.how === "found" ? `It found the flower, after ${over.t.toFixed(1)} seconds.` : over.how === "touched" ? `It flew into the birch, after ${over.t.toFixed(1)} seconds.` : "It did not find the flower in a minute.";
    return S.mode === "cast" && !S.met ? DOES.look : DOES[S.mode] || "";
}
export function tallyOf(ends) {
    if (!ends.length) return "No flight has ended yet."; return FLOWN.map(([id, name]) => { const l = ends.filter((e) => e.fly === id), n = (h) => l.filter((e) => e.how === h).length; return l.length ? `${name}: ${l.length} ${l.length === 1 ? "flight" : "flights"}, found the flower in ${n("found")}, flew into the birch in ${n("touched")}${n("lost") ? `, lost its way in ${n("lost")}` : ""}.` : ""; }).filter(Boolean).join(" ");
}
const WIDE = 752, TOP = 90, K = 2.3;   // dots; dots above the flower; dots a cm
export const toMap = (x, y) => ({ x: WIDE / 2 + K * y, y: TOP + K * x });
toMap.back = (px, py) => ({ x: (py - TOP) / K, y: (px - WIDE / 2) / K });
