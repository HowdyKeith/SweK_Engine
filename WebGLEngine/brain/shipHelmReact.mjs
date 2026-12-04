// WebGLEngine/brain/shipHelmReact.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE REACTING MATE (Keith, 2026-12-04: "build the reacting hard mate -- drops back abeam when a contact closes fast"). brain/subShipCoTrain-NOTES.md (WHY THE TRAINED
// SUB ...): a mate AHEAD drives a cautious sub back onto the lead's hedgehog, but a sub that CHARGES meets the mate first and, when it gets past, finds the lead with
// nothing between. The AI ship cannot know which sub it faces; it can hear how it behaves. This helm is the hedgehog helm (brain/shipHelm.mjs), unchanged inside,
// keeping station AHEAD of the ship it screens -- until it hears a contact CLOSING FAST: the loudest boat's level RISING `rate` dB a second, the straight-line fit
// over the last `win` s (at least 6 looks; the level is noisy look to look, a few dB either way). From then on it keeps station ABEAM. (A mate keeps station only
// while it has nothing to hunt: once it hears the sub it hunts it, wherever its station is -- and in the hard ship's fight it hears the sub from the first look,
// so the station is mostly where it STARTS from, and where it goes back to when it loses the sub.)
//   HOW: the helm is told the station ahead, always; the guide it is shown (the ship it screens) is moved so that "ahead of it" falls where "abeam" would. Nothing
//   else it is shown changes -- it hears, pings and attacks as before.
// TRIED AND DROPPED (exploration seeds 2301-2332, 4001-4016, 4101-4148; 2026-12-04): the level's rise between two looks 10 s apart (it almost never fired: once in
// 16 games); and keeping passive contacts from the mate while a contact closes (it would hold station instead of chasing) -- the cautious subs got away more, at
// every setting (the five subs' value -0.015 to -0.044 against the plain mate ahead).
// Pure: no DOM, no Math.random, no clock. One per duel (it has memory).
"use strict";
import { makeHelm } from "./shipHelm.mjs";

// WHAT IT CHANGES IN THE HARD SHIP'S FIGHT is measured, and the finding recorded, by tools/ship/shipHelmReactFight.mjs.
export const REACT_DEFAULTS = Object.freeze({ ahead: Object.freeze([250, 250]), abeam: Object.freeze([0, 300]), rate: 0.2, win: 30 });
/** The slope, dB a second, of the straight line through `hist` ([t, level] pairs); null with fewer than 6. Pure. */
export function slopeOf(hist) {
    if (hist.length < 6) return null;
    const n = hist.length, mt = hist.reduce((a, [t]) => a + t, 0) / n, mv = hist.reduce((a, [, v]) => a + v, 0) / n; let num = 0, den = 0;
    for (const [t, v] of hist) { num += (t - mt) * (v - mv); den += (t - mt) ** 2; }
    return den > 0 ? num / den : null;
}
/** The guide moved so that `from` [ahead, abeam] of the moved one is where `to` is of the real one. Pure. */
export function shiftedGuide(g, from, to) {
    const f = [Math.cos(g.heading), -Math.sin(g.heading)], r = [-Math.sin(g.heading), -Math.cos(g.heading)], da = to[0] - from[0], db = to[1] - from[1];   // stationOf's own axes
    return { ...g, x: g.x + f[0] * da + r[0] * db, y: g.y + f[1] * da + r[1] * db };
}
/** The reacting mate: makeHelm("hedgehog") options plus { ahead, abeam, rate, win, faint, agree }. The scenario's station's SIDE is kept (abeam to port stays to port).
 *  `reactedAt()` on it is when it moved abeam (null: not yet). */
export function makeReactingMate({ ahead, abeam, rate, win, faint, agree, station, ...opts } = {}) {
    const P = { ...REACT_DEFAULTS, ...(Number.isFinite(faint) ? { faint } : {}), ...(Number.isFinite(agree) ? { agree } : {}), ...(ahead ? { ahead } : {}), ...(abeam ? { abeam } : {}), ...(Number.isFinite(rate) ? { rate } : {}), ...(Number.isFinite(win) ? { win } : {}) };
    const side = station && station[1] < 0 ? -1 : 1, from = [P.ahead[0], side * Math.abs(P.ahead[1])], to = [P.abeam[0], side * Math.abs(P.abeam[1])];
    const inner = makeHelm("hedgehog", { ...opts, station: from });
    let hist = [], reacted = null, held = 0, lastBearing = null;
    const decide = (obs) => {
        const b = (obs.contacts || []).filter((c) => c.kind === "boat").sort((x, y) => y.snr - x.snr)[0];
        if (b) hist.push([obs.t, b.snr]); hist = hist.filter(([t]) => obs.t - t <= P.win);
        const old = hist[0], k = b && old && obs.t - old[0] >= P.win * 0.8 ? slopeOf(hist) : null;
        if (reacted === null && k !== null && k >= P.rate) reacted = obs.t;
        // HOLD ON A FAINT CONTACT (2026-12-04, opt-in: faint, dB): while it hears ONE boat and that one quieter than `faint`, the boat is kept from the helm, which
        // then keeps its station (it chases a heard boat's bearing otherwise). Its fixes (pings, echoes) still reach it: a datum is hunted wherever it is.
        const boats = (obs.contacts || []).filter((c) => c.kind === "boat"), faintHold = Number.isFinite(P.faint) && boats.length === 1 && boats[0].snr < P.faint;
        // HOLD UNTIL TWO LOOKS AGREE (2026-12-04, opt-in: agree, degrees): the loudest boat is kept from the helm unless the look before (0.5 s earlier) heard a boat
        // too, its loudest on a true bearing within `agree` degrees of this one's -- a boat heard once, or on a bearing that jumps, is not chased. Fixes still reach it.
        const bearing = b && obs.self ? obs.self.heading + b.bearing : null, agreeHold = Number.isFinite(P.agree) && bearing !== null && (lastBearing === null || Math.abs(Math.atan2(Math.sin(bearing - lastBearing), Math.cos(bearing - lastBearing))) > P.agree * Math.PI / 180);
        lastBearing = bearing; const hold = faintHold || agreeHold;
        if (hold) held++;
        const o = hold ? { ...obs, contacts: obs.contacts.filter((c) => c.kind !== "boat") } : obs;
        return inner(reacted !== null && o.guide ? { ...o, guide: shiftedGuide(o.guide, from, to) } : o);
    };
    decide.reactedAt = () => reacted; decide.heldLooks = () => held; decide.params = P;
    return decide;
}
