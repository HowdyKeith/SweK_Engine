// WebGLEngine/brain/shipHelmReact-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/shipHelmReact-selfcheck.mjs      (seconds)
//
// THE REACTING MATE, HELD (brain/shipHelmReact.mjs).
//   1 THE PIECES (the moved guide, the slope)  2 THE REACTION (when it fires, and what it moves)  3 IN THE HARD SHIP'S FIGHT (what it changes there: nothing)
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import * as R from "./shipHelmReact.mjs";
import * as FIGHT from "../tools/ship/shipHelmReactFight.mjs";
import * as HELM from "./shipHelm.mjs";

let fails = 0;
const ok = (name, cond, detail) => { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; };
console.log("shipHelmReact-selfcheck -- the reacting mate\n");
console.log("1. THE PIECES");
{
    const g = { x: 100, y: -50, heading: 0.7, speed: 5 }, from = [250, 250], to = [0, 300], m = R.shiftedGuide(g, from, to);
    // measured with the helm's own station-keeping (brain/shipHelm.mjs stationOf), from a ship far off: the same order means the same station point
    const far = { x: -900, y: 700, heading: 0, speed: 3, maxSpeed: 10 }, oa = HELM.stationOf(far, m, from), ob = HELM.stationOf(far, g, to), oc = HELM.stationOf(far, g, from);
    ok("!! THE MOVED GUIDE: the helm's station-keeping steers for \"ahead\" of the moved guide exactly as for \"abeam\" of the real one (and not as for \"ahead\" of it); heading and speed unchanged",
        Math.abs(oa.heading - ob.heading) < 1e-12 && Math.abs(oa.speed - ob.speed) < 1e-12 && Math.abs(oa.heading - oc.heading) > 0.05 && m.heading === g.heading && m.speed === g.speed, JSON.stringify([oa, ob, oc]));
    const line = Array.from({ length: 10 }, (_, i) => [i * 3, 5 + 0.4 * i * 3]), noisy = Array.from({ length: 10 }, (_, i) => [i * 3, 10 + (i % 2 ? 3 : -3)]);
    ok("!! THE SLOPE: the straight-line fit's, dB a second (0.4 on a clean rise; near 0 on a level that jumps 6 dB look to look); none on fewer than 6 looks",
        Math.abs(R.slopeOf(line) - 0.4) < 1e-12 && Math.abs(R.slopeOf(noisy)) < 0.1 && R.slopeOf(line.slice(0, 5)) === null, `${R.slopeOf(line)} ${R.slopeOf(noisy).toFixed(3)}`);
}
console.log("2. THE REACTION");
{
    // a mate with nothing to hunt (no echoes; a contact it hears is hunted, so the station shows only when it hears none): the guide steady ahead of it
    const self = { x: -300, y: 0, heading: 0, speed: 4, maxSpeed: 10, length: 70 }, guide = { x: 0, y: 400, heading: 0, speed: 5 };
    const run = (levelAt, station = [250, 250]) => { const h = R.makeReactingMate({ base: 0, station }), plain = HELM.makeHelm("hedgehog", { base: 0, station: [250, Math.sign(station[1]) * 250] }), out = [];
        for (let i = 0; i < 120; i++) { const t = i * 0.5, lv = levelAt(t), contacts = lv === null ? [] : [{ kind: "boat", bearing: 0.3, elevation: 0.01, snr: lv }], obs = { t, self, guide, contacts, pings: [], echoes: [] };
            out.push({ t, react: h(obs), plain: plain(obs), quiet: { ...obs, contacts: [] } }); }
        return { h, out }; };
    const rising = run((t) => (t >= 10 && t < 40 ? 6 + 0.5 * (t - 10) : null)), level = run((t) => (t >= 10 && t < 40 ? 12 + (Math.floor(t) % 2 ? 3 : -3) : null));
    const after = rising.out.filter((o) => o.t >= 45), before = rising.out.filter((o) => o.t < 10), abeamNow = HELM.makeHelm("hedgehog", { base: 0, station: [0, 300] });
    ok("!! IT REACTS TO A CONTACT CLOSING FAST (the level up 0.5 dB a second): once, within the first 30 s of hearing it; NOT to a loud contact that does not close", rising.h.reactedAt() !== null && rising.h.reactedAt() <= 40 && level.h.reactedAt() === null, `${rising.h.reactedAt()} ${level.h.reactedAt()}`);
    ok("!! BEFORE IT REACTS IT IS THE HEDGEHOG HELM keeping station AHEAD, order for order (nothing heard yet: the station shows), not abeam",
        before.length >= 20 && before.every((o) => JSON.stringify(o.react) === JSON.stringify(o.plain)) && before.some((o) => Math.abs(abeamNow(o.quiet).heading - o.react.heading) > 0.05), String(before.length));
    // after: with nothing heard, it steers for the station ABEAM -- the order the plain helm gives when its station is abeam
    const abeam = HELM.makeHelm("hedgehog", { base: 0, station: [0, 300] }), sameAsAbeam = after.every((o) => { const a = abeam({ ...o.quiet }); return Math.abs(a.heading - o.react.heading) < 1e-9 && Math.abs(a.speed - o.react.speed) < 1e-9; });
    ok("!! AFTER, WITH NOTHING TO HUNT, IT STEERS FOR THE STATION ABEAM (the plain helm's order with its station abeam), not ahead", after.length > 20 && sameAsAbeam && after.some((o) => Math.abs(o.react.heading - o.plain.heading) > 0.05), JSON.stringify({ n: after.length, sameAsAbeam, r: after[0].react, p: after[0].plain, a: HELM.makeHelm("hedgehog", { base: 0, station: [0, 300] })(after[0].quiet) }));
    const port = run((t) => (t >= 10 && t < 40 ? 6 + 0.5 * (t - 10) : null), [250, -250]), pa = port.out.filter((o) => o.t >= 45), pb = port.out.filter((o) => o.t < 10), abeamPort = HELM.makeHelm("hedgehog", { base: 0, station: [0, -300] }), aheadPort = HELM.makeHelm("hedgehog", { base: 0, station: [250, -250] });
    ok("!! THE SIDE IS KEPT: a mate stationed to port keeps station ahead to port, then moves abeam to port (not to starboard)",
        pa.length >= 20 && pb.length >= 20 && pa.every((o) => Math.abs(abeamPort(o.quiet).heading - o.react.heading) < 1e-9) && pb.every((o) => Math.abs(aheadPort(o.quiet).heading - o.react.heading) < 1e-9) && pa.some((o) => Math.abs(abeamNow(o.quiet).heading - o.react.heading) > 0.05), `${pa.length} ${pb.length}`);
}
console.log("2b. HOLDING ON A FAINT CONTACT");
{
    const self = { x: -300, y: 0, heading: 0, speed: 4, maxSpeed: 10, length: 70 }, guide = { x: 0, y: 400, heading: 0, speed: 5 }, boat = (snr) => ({ kind: "boat", bearing: 0.3, elevation: 0.01, snr });
    const obsOf = (contacts, t = 5) => ({ t, self, guide, contacts, pings: [], echoes: [] }), plain = () => HELM.makeHelm("hedgehog", { base: 0, station: [250, 250] });
    const h = R.makeReactingMate({ base: 0, station: [250, 250], faint: 9 }), faintOrder = h(obsOf([boat(8)])), quietOrder = plain()(obsOf([])), chaseOrder = plain()(obsOf([boat(8)]));
    ok("!! ONE BOAT QUIETER THAN `faint`: kept from the helm -- the order is the station's (as with nothing heard), not the chase", JSON.stringify(faintOrder) === JSON.stringify(quietOrder) && Math.abs(chaseOrder.heading - quietOrder.heading) > 0.05 && h.heldLooks() === 1, JSON.stringify({ faintOrder, quietOrder, chaseOrder }));
    const loud = R.makeReactingMate({ base: 0, station: [250, 250], faint: 9 }), two = R.makeReactingMate({ base: 0, station: [250, 250], faint: 9 }), none = R.makeReactingMate({ base: 0, station: [250, 250] });
    const lo = loud(obsOf([boat(9.5)])), tw = two(obsOf([boat(8), boat(7)])), no = none(obsOf([boat(8)]));
    ok("!! A LOUDER ONE (9.5 dB), OR TWO HEARD, OR NO `faint` GIVEN: chased as before, order for order", JSON.stringify(lo) === JSON.stringify(plain()(obsOf([boat(9.5)]))) && JSON.stringify(tw) === JSON.stringify(plain()(obsOf([boat(8), boat(7)])))
        && JSON.stringify(no) === JSON.stringify(chaseOrder) && loud.heldLooks() === 0 && two.heldLooks() === 0 && none.heldLooks() === 0, JSON.stringify({ lo, tw, no }));
}
console.log("3. IN THE HARD SHIP'S FIGHT");
{
    // the hard ship (the credited numbers with the K-gun) and its mate ahead, the trained and wary subs, exploration seeds 2301-2316: the reacting mate against the plain one
    const { reacted, games, same } = FIGHT.fightOf();
    ok("!! WHAT IT CHANGES THERE, SAID PLAINLY: it reacts in many games and changes the outcome of none -- the mate hears the sub from the first look and hunts it, so its station is only where it starts (brain/subShipCoTrain-NOTES.md)",
        reacted >= 8 && same === games, `reacted in ${reacted} of ${games}; the same outcome in ${same}`);
    const M = FIGHT.MEASURED_REACT_FIGHT;
    ok("!! AND THE RECORDED FINDING REPRODUCES EXACTLY (tools/ship/shipHelmReactFight.mjs MEASURED_REACT_FIGHT: the games, how many it reacted in, how many came out the same)",
        M.games === games && M.reacted === reacted && M.sameOutcome === same && M.seeds[0] === 2301 && M.seeds[1] === 2316, JSON.stringify({ M, games, reacted, same }));
    const F = FIGHT.MEASURED_FAINT_FIGHT, f = FIGHT.fightOf(F.seeds[0], F.seeds[1], F.faint), r4 = (x) => Math.round(x * 1e4) / 1e4;
    ok("!! HOLDING BELOW 9 dB, ITS STATION MATTERS: the outcome changes in many games now (MEASURED_FAINT_FIGHT reproduces: reacted, the same, by sub the games changed and the sub's score)",
        f.games === F.games && f.reacted === F.reacted && f.same === F.sameOutcome && F.sameOutcome < F.games / 2 && ["trained", "wary"].every((k) => f.bySub[k].differ === F[k].differ && r4(f.bySub[k].subScore) === F[k].subScore), JSON.stringify(f));
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);



// SABOTAGE LOG (2026-12-04): 7 mutants, all RED -- the sideways axis reversed; never reacting; reacting to any loud contact; the slope from two looks; the side
// not kept; moving before reacting; moving ahead, not abeam. At first "the side not kept" and "moving before reacting" were red only in section 3 (a slow game
// row): the before and side rows looked while the mate heard a contact -- when it hunts, and its station cannot show -- and the port and starboard abeam points
// lay on one bearing from where the mate stood. The rows now look before anything is heard, and from off that line.
// FOUND BY THIS CHECK, not by sabotage: the first moved guide used the opposite sideways axis to brain/shipHelm.mjs stationOf, so "abeam" fell on the far side;
// the first row measured it with the same wrong axis and passed. It now measures with stationOf itself.
// SABOTAGE (2026-12-04, the faint hold, section 2b and the fight's new row): 7 mutants, 6 RED -- the hold ignored (2 red); held at any level (2); held with two
// heard; held up to 10 dB (2); the torpedoes withheld too (red in the fight); the held looks not counted. HELD WITHOUT `faint` GIVEN was GREEN, and is the same
// helm: with no `faint`, `snr < undefined` is false, so the Number.isFinite guard only says in words what the comparison already does.
