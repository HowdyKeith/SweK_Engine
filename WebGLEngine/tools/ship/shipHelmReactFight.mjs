// WebGLEngine/tools/ship/shipHelmReactFight.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHAT THE REACTING MATE CHANGES IN THE HARD SHIP'S FIGHT (2026-12-04), measured and recorded. brain/shipHelmReact.mjs is the hedgehog helm keeping station
// ahead until a contact closes fast, then abeam. Here: the hard ship (the credited hedgehog with the K-gun) and its mate ahead, against the trained and the wary
// sub on exploration seeds 2301-2316, each game flown with the plain mate and with the reacting one.
//
//   node tools/ship/shipHelmReactFight.mjs                  flies the 32 pairs and prints how many it reacted in and how many came out the same
//   node tools/ship/shipHelmReactFight.mjs 2317-2364 9      other seeds, the mate holding on a contact quieter than 9 dB
//   node tools/ship/shipHelmReactFight.mjs 2317-2364 - 10   the mate holding until two looks agree on a boat's bearing within 10 degrees
//
// THE FINDING: it reacts in 17 of the 32 games and changes the outcome (who won, how the sub fared, how long it took) of NONE -- the mate hears the sub from the
// first look and hunts it, so its station is only where it starts. That is why it is not in the game and no study was registered (brain/subShipCoTrain-NOTES.md,
// THE REACTING MATE). brain/shipHelmReact-selfcheck.mjs section 3 re-derives it.
// Exploration seeds, not a registered study: this is a reason not to study it, not a credit.
"use strict";
import { pathToFileURL } from "node:url";
import * as R from "../../brain/shipHelmReact.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as D from "../../brain/subShipDuel.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import { makeSub, TRAINED_THETA } from "../../brain/subShipTrainedSub.mjs";
import { makeWary } from "../../brain/subChargeEvasion.mjs";
import * as TA from "../../brain/subTactics.mjs";

export const MEASURED_REACT_FIGHT = Object.freeze({ seeds: Object.freeze([2301, 2316]), subs: Object.freeze(["trained", "wary"]), games: 32, reacted: 17, sameOutcome: 32 });
// HOLDING ON A FAINT CONTACT (2026-12-04; brain/shipHelmReact.mjs `faint`): the mate keeps the boat it hears from its helm while that boat is quieter than 9 dB, so
// it keeps station instead of chasing a far, faint bearing. NOW ITS STATION MATTERS: on 2301-2316 the outcome changes in 22 of 32 games (12 against the trained
// sub, 10 against the wary one), reacting 20 times. The sub's score, reacting less plain: trained +0.031, wary -0.288 (lower is better for your ship). On the
// next seeds (2317-2364, exploration, `node tools/ship/shipHelmReactFight.mjs 2317-2364 9`): trained -0.057 (z -0.66), wary -0.058 (z -0.70), sunk 41 against
// 42 and 21 against 18. 10.5 dB: +0.013 and +0.017. Small, and the right way at 9 dB on both subs; not enough to register a study on.
export const MEASURED_FAINT_FIGHT = Object.freeze({ faint: 9, seeds: Object.freeze([2301, 2316]), games: 32, reacted: 20, sameOutcome: 10, trained: Object.freeze({ differ: 12, subScore: 0.0308 }), wary: Object.freeze({ differ: 10, subScore: -0.2881 }) });

// HOLDING UNTIL TWO LOOKS AGREE (2026-12-04; brain/shipHelmReact.mjs `agree`): the mate keeps a boat from its helm unless the look before heard one too, within
// 10 degrees of the same true bearing. On 2301-2316 the outcome changes in 21 of 32 games (11 trained, 10 wary); the sub's score, agree less plain: trained
// +0.035, wary -0.266 -- the faint hold's pattern. 5 degrees: +0.061, -0.065; 20: +0.032, -0.106. The registered design's forecast (exploration seeds 2301-2332,
// the five subs) is in tools/ship/takeSubShipAgreeMate.mjs.
export const MEASURED_AGREE_FIGHT = Object.freeze({ agree: 10, seeds: Object.freeze([2301, 2316]), games: 32, reacted: 19, sameOutcome: 11, trained: Object.freeze({ differ: 11, subScore: 0.035 }), wary: Object.freeze({ differ: 10, subScore: -0.2656 }) });

/** The fight on seeds first..last, the reacting mate (holding on a contact quieter than `faint` dB, when given) against the plain one. Returns the counts, and by
 *  sub the games that came out differently and the sub's score, reacting less plain (lower is better for your ship). */
export function fightOf(first = 2301, last = 2316, faint = undefined, agree = undefined) {
    const HARD = { ...HELM.HEDGEHOG_CREDITED, kgun: true }; let reacted = 0, games = 0, same = 0; const bySub = { trained: { differ: 0, d: [] }, wary: { differ: 0, d: [] } };
    for (const [name, sub] of [["trained", () => makeSub(TRAINED_THETA)], ["wary", () => makeWary(TA.makeTactician())]]) for (let seed = first; seed <= last; seed++) {
        const sc = D.scenario(seed, { cls: "corvette", helm: "hedgehog", escorts: [{ cls: "corvette", helm: "hedgehog", station: [250, 250], opts: { kgun: true } }] }), e = sc.escorts[0], lead = () => HELM.makeHelm("hedgehog", { base: sc.ship.heading, ...HARD });
        const mate = R.makeReactingMate({ base: e.heading, station: e.station, faint, agree, ...(e.opts || {}) }), a = D.duel({ tactics: sub(), pilot: AS.pilot() }, sc, { helm: lead() }), b = D.duel({ tactics: sub(), pilot: AS.pilot() }, sc, { helm: lead(), escortHelm: mate });
        const one = a.subFate === b.subFate && a.winner === b.winner && a.ticks === b.ticks;
        games++; reacted += mate.reactedAt() !== null; same += one; bySub[name].differ += !one; bySub[name].d.push(b.score - a.score); }
    const mean = (d) => d.reduce((x, y) => x + y, 0) / d.length;
    return { games, reacted, same, bySub: Object.fromEntries(Object.entries(bySub).map(([k, v]) => [k, { differ: v.differ, subScore: mean(v.d) }])) };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    const [first, last] = (process.argv[2] || "2301-2316").split("-").map(Number), faint = process.argv[3] === undefined || process.argv[3] === "-" ? undefined : Number(process.argv[3]), agree = process.argv[4] === undefined ? undefined : Number(process.argv[4]), r = fightOf(first, last, faint, agree);
    console.log(JSON.stringify(r.bySub));
    console.log(`the reacting mate${faint === undefined ? "" : `, holding below ${faint} dB`}${agree === undefined ? "" : `, holding until two looks agree within ${agree} deg`}, the hard ship's fight (seeds ${first}-${last}, the trained and the wary sub): reacted in ${r.reacted} of ${r.games}; the same outcome in ${r.same}`);
}
