// WebGLEngine/tools/ship/shipHelmReactFight.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHAT THE REACTING MATE CHANGES IN THE HARD SHIP'S FIGHT (2026-12-04), measured and recorded. brain/shipHelmReact.mjs is the hedgehog helm keeping station
// ahead until a contact closes fast, then abeam. Here: the hard ship (the credited hedgehog with the K-gun) and its mate ahead, against the trained and the wary
// sub on exploration seeds 2301-2316, each game flown with the plain mate and with the reacting one.
//
//   node tools/ship/shipHelmReactFight.mjs     flies the 32 pairs and prints how many it reacted in and how many came out the same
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

export function fightOf(first = 2301, last = 2316) {
    const HARD = { ...HELM.HEDGEHOG_CREDITED, kgun: true }; let reacted = 0, games = 0, same = 0;
    for (const sub of [() => makeSub(TRAINED_THETA), () => makeWary(TA.makeTactician())]) for (let seed = first; seed <= last; seed++) {
        const sc = D.scenario(seed, { cls: "corvette", helm: "hedgehog", escorts: [{ cls: "corvette", helm: "hedgehog", station: [250, 250], opts: { kgun: true } }] }), e = sc.escorts[0], lead = () => HELM.makeHelm("hedgehog", { base: sc.ship.heading, ...HARD });
        const mate = R.makeReactingMate({ base: e.heading, station: e.station, ...(e.opts || {}) }), a = D.duel({ tactics: sub(), pilot: AS.pilot() }, sc, { helm: lead() }), b = D.duel({ tactics: sub(), pilot: AS.pilot() }, sc, { helm: lead(), escortHelm: mate });
        games++; reacted += mate.reactedAt() !== null; same += a.subFate === b.subFate && a.winner === b.winner && a.ticks === b.ticks; }
    return { games, reacted, same };
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
    const r = fightOf();
    console.log(`the reacting mate, the hard ship's fight (seeds 2301-2316, the trained and the wary sub): reacted in ${r.reacted} of ${r.games}; the same outcome in ${r.same}`);
}
