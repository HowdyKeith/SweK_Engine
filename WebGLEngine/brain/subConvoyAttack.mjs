// WebGLEngine/brain/subConvoyAttack.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A SUB THAT GOES FOR THE CONVOY'S SHIP, NOT ITS ESCORT (Keith, 2026-11-29: "a smarter sub against convoys"). The hand tactician (brain/subTactics.mjs) tracks the LAST boat
// contact it is shown and aims at the LAST echo -- in a convoy (brain/subShipDuel.mjs scenario({ escort })) both are the escort's, the second ship: it attacked the warship
// and let the freighter go (found 2026-11-29). Loudness does not tell them apart (the freighter was the louder on 4,788 looks of 10,073). THE PINGS DO: the escort pings,
// the freighter never does. This is a layer over any tactician, the same contract, that chooses what the inner one is shown:
//
//   THE ESCORT'S BEARING  the absolute bearing of the last ping heard, for `pingMemory` s
//   THE TARGET            of two or more boat contacts, the one farthest in bearing from the escort's; with one, it is shown only if it is more than `sameBearing` rad off
//                         the escort's (a lone contact on the pinger's bearing IS the escort: the sub is not drawn onto it)
//   THE ECHO              only the echo nearest the target's bearing; with no target, none near the escort's
//   THE PINGS             never shown to the inner tactician (a heard ping is a contact to it, and would draw it onto the escort)
// With no ping heard yet, it passes everything through: against a lone ship it is the inner tactician exactly.
// Pure: no DOM, no Math.random, no clock. One per duel (it has memory).
"use strict";
import { makeTactician, THETA_DEFAULT } from "./subTactics.mjs";
import { withChargeEvasion } from "./subChargeEvasion.mjs";
export const CONVOY_DEFAULTS = Object.freeze({ pingMemory: 30, sameBearing: 0.15, pingers: "last", pingerSpread: 0.3 });   // pingers "each" (2026-11-29): every escort's bearing kept
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** What the inner tactician is shown, given the escort's absolute bearing (null: none known). Pure. */
export function screen(obs, escortAbs, P = CONVOY_DEFAULTS) {
    const pingers = escortAbs === null ? [] : Array.isArray(escortAbs) ? escortAbs : [escortAbs];
    if (!pingers.length) return obs;
    // off(b): how far a contact's bearing is from the NEAREST known pinger (2026-11-29: with two escorts, from either -- the freighter is the contact away from them all)
    const h = obs.self.heading, abs = (b) => wrap(h + b), off = (b) => Math.min(...pingers.map((e) => Math.abs(wrap(abs(b) - e))));
    const boats = (obs.contacts || []).filter((c) => c.kind === "boat"), others = (obs.contacts || []).filter((c) => c.kind !== "boat");
    let target = null;
    if (boats.length >= 2) target = boats.reduce((a, b) => (off(b.bearing) > off(a.bearing) ? b : a));
    else if (boats.length === 1 && off(boats[0].bearing) > P.sameBearing) target = boats[0];
    const echoes = obs.echoes || [];
    const echo = target ? echoes.reduce((a, e) => (!a || Math.abs(wrap(e.bearing - target.bearing)) < Math.abs(wrap(a.bearing - target.bearing)) ? e : a), null)
        : echoes.filter((e) => off(e.bearing) > P.sameBearing).sort((a, b) => a.range - b.range)[0] || null;
    return { ...obs, contacts: [...others, ...(target ? [target] : [])], echoes: echo ? [echo] : [], pings: [] };
}

/** Wrap a tactician with the convoy screen. */
export function withConvoyAttack(inner, opts = {}) {
    const P = { ...CONVOY_DEFAULTS, ...opts };
    let escortAbs = null, heardAt = -1e9; const pingers = [];
    const decide = (obs) => {
        if (P.pingers === "each") {   // EACH PINGER (2026-11-29): a heard ping moves the known pinger nearest its bearing (within pingerSpread), or is a new one; each forgotten pingMemory s on
            for (const p of obs.pings || []) { const b = wrap(obs.self.heading + p.bearing), near = pingers.filter((q) => Math.abs(wrap(q.b - b)) <= P.pingerSpread).sort((x, y) => Math.abs(wrap(x.b - b)) - Math.abs(wrap(y.b - b)))[0];
                if (near) { near.b = b; near.t = obs.t; } else pingers.push({ b, t: obs.t }); }
            for (let i = pingers.length - 1; i >= 0; i--) if (obs.t - pingers[i].t > P.pingMemory) pingers.splice(i, 1);
            return inner(screen(obs, pingers.length ? pingers.map((q) => q.b) : null, P));
        }
        for (const p of obs.pings || []) { escortAbs = wrap(obs.self.heading + p.bearing); heardAt = obs.t; }
        const known = escortAbs !== null && obs.t - heardAt <= P.pingMemory ? escortAbs : null;
        return inner(screen(obs, known, P));
    };
    decide.params = P;
    return decide;
}
/** THE RAIDER (2026-11-29): the hand tactician firing from RAIDER_FIRE_RANGE m (closer than its 320: an escort racing at full speed is a loud hull in a torpedo's cone),
 *  under the convoy screen, under brain/subChargeEvasion.mjs's knuckle. Chosen on seeds 401-416 against a freighter and a hunting corvette or destroyer (220 m did the most
 *  damage of 100, 150, 220 and 320); on seeds 433-464 it did 163 and 184 hp a duel to the freighter against the plain tactician's 66 and 43, and was never lost (the plain
 *  one was lost 27 and 23 times of 32). AGAINST A HEDGEHOG ESCORT IT IS LOST 25 TIMES OF 32: the knuckle does not save it from bombs thrown ahead. */
export const RAIDER_FIRE_RANGE = 220;
export const makeRaider = (opts = {}) => withChargeEvasion(withConvoyAttack(makeTactician({ ...THETA_DEFAULT, fireRange: RAIDER_FIRE_RANGE }), opts));
/** THE SCREEN RAIDER (2026-11-29): the raider keeping EACH escort's bearing (pingers "each"), for a convoy screened by two. */
export const makeScreenRaider = () => makeRaider({ pingers: "each" });
export function reportLines() {
    const P = CONVOY_DEFAULTS;
    return [`[subConvoyAttack] the pinger's bearing (kept ${P.pingMemory} s) marks the escort; the target is the contact farthest from it; a lone contact within ${P.sameBearing} rad of it is not shown; pings never shown`];
}
