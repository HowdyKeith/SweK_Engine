// WebGLEngine/brain/shipHelm.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE SHIP'S SEAT: THE HELM (Keith, 2026-11-28: "Could the ships have ai brain seats like the subs do?" -- "then sub vs ship"). A surface ship (physics/mechanics/surfaceShip.mjs)
// is steered the way a sub's tactician steers a boat (brain/subTactics.mjs): at every look it is handed what its own hull sonar hears and answers { heading, speed }. This file
// is the seat and its first three occupants, HAND-WRITTEN like the subs' scripted drones; a learned or connectome helm takes the same seat later (the contract is the seat).
//
//   obs = { t (s), self: { x, y, heading, speed, hp, cls, maxSpeed, charges, ready, length (m: the charges roll off the stern, length / 2 abaft x, y) }, guide? (an escort's: the ship
//           it screens, { x, y, heading, speed }), contacts: [{ kind: "torpedo" | "boat", bearing (rad, relative to the bow, the subs'
//           convention), elevation, snr }], echoes: [{ bearing, elevation, range }] (from its own pings, delivered at the next look) }
//   decide(obs) -> { heading, speed, ping?, drop? }      drop: a depth (m) to set a charge to and roll it off the stern now (physics/mechanics/depthCharge.mjs), if `ready`
//
//   steady    holds its course at cruise (60% of its top speed): a target
//   zigzag    legs of `leg` seconds, alternately `angle` rad either side of its base course, at cruise: what a convoy did
//   evade     zigzag until it HEARS A TORPEDO, then for `evadeTime` s turns to put the torpedo astern (the bearing plus pi: "combing" the track, the smallest target and the
//             longest chase) at full speed; then back to zigzag on its base course
//   hedgehog  (2026-11-29: "a hunter that beats the knuckling sub") the hunter, and it THROWS physics/mechanics/hedgehog.mjs's salvo when the datum lies HEDGEHOG_RANGE
//             ahead (within hhWindow): the bombs land before the ship is over the boat. Tried first on seeds 301-316, and dropped (they did not beat the knuckle): a quiet
//             run-in (the fix went stale), a depth spread, leading the datum by a velocity from two fixes (too noisy at 6 s), a holder-and-attacker pair over a data link,
//             throwers to the beams, the far end of the depths. The hedgehog sank the knuckling boat on 18 of 32 (corvette) and 11 of 32 (destroyer), seeds 333-364
//             TEAMWORK, TRIED AND DROPPED (2026-11-29, seeds 1701-1724): two hedgehog escorts as a CREEPING ATTACK -- one holding contact from 200 or 400 m and pinging, the
//             other running in on its datum over a link, silent or pinging -- did WORSE than two independent hedgehog hunters against every sub: the trained sub's damage
//             to the freighter 218-255 hp against 99, the screen raider sunk 7-9 times of 16 against 15, the wary sub never against 5. The holder leaves a gap in the
//             screen and its fixes from far off are coarser; the code was removed
//             THE HIDER, TRIED (2026-11-29, exploration seeds 2301-2332, alone): the co-trained round-2 sub (brain/subShipCoTrained.json) is never sunk because it SHADOWS
//             the ship 70-200 m off, inside the hull's turning circle, at 4.5 m/s against a corvette's 5.2 -- not because it is unheard (about 60 echoes a game, fixes
//             good to ~5 m, never in the baffles). Two fixes made no difference to it and were removed: LEADING the datum by a velocity from fixes 6-20 s apart (the hider
//             0 sunk of 32 at every baseline; it cost the knuckle 20 -> 3-14 sinkings) and OPENING THE RANGE to the hedgehog's 200 m before running back in (0-1 sunk of 32)
//             Nor did a faster hull (the destroyer, 6 m/s: 0 of 32) or the second co-training's round-4 ship (brain/subShipCoTrained2.json: 1 of 32 alone and escorting,
//             though it sank the trained sub 12 and 30 times against the default's 7 and 16). The wary sub is the same (0-1 of 32). A boat that shadows a ship inside its
//             turning circle is, for every helm here, not sinkable. A ship that can hit it would need a weapon that reaches inside the circle (a charge thrown abeam, as
//             the K-gun did) -- a mechanics change, not a helm's.
//             THE K-GUN, TRIED (2026-11-30, physics/mechanics/kgun.mjs; exploration seeds 2301-2332, alone; opt-in here: kgun). Thrown where the datum lay abeam, 109
//             charges hit nothing: a charge sinks ~12 s to 30 m and the boat has moved on. Thrown where the boat WILL BE (its velocity from two fixes 6 s apart), the
//             charges went off a median 50 m from the hider (none within the 25 m blast) -- it turns too much in 12 s -- at every range tried (40-160 m). Against the boats
//             that attack it helps: at 60 m the trained sub 0.328 -> 0.416, the screen raider 0.469 -> 0.665 (sunk 10 -> 13 of 32); the knuckle unchanged. So it stays,
//             off by default (nothing measured before changes), and the player's ship has it (K)
//             REGISTERED (tools/ship/takeSubShipKgun.mjs, read 2026-11-30): on against off CREDITED on the credited numbers (z 2.43) and on the default ones (z 3.51).
//             The default here STAYS OFF (every record and study before flew without it); sub-vs-ship3d.html's AI hedgehog ships turn it on.
//             THE HIDER, ANSWERED (2026-11-30): under the credited numbers it is not inside the turning circle at all but 200-500 m off -- the K-gun never throws at it.
//             What sinks it is TWO hedgehog corvettes together: a freighter's screen of two sank it 30 times in 64, one corvette at either station never
//             (tools/ship/takeSubShipHider.mjs, registered, z 7.46). One ship cannot catch it; a pair can.
//             TEAMWORK ON PURPOSE, TRIED AGAIN AND DROPPED (2026-12-01, exploration seeds 2301-2316, two hedgehog corvettes with the K-gun and NO freighter -- the
//             mate 250 m astern and abeam): a data link (each helm publishing its datum, taking a fresher one) and a creeping attack over it (a holder circling the
//             datum at 300 m and pinging, a striker running in silent). Subs sunk out of 16 -- independent: the hider 3, the co3 sub 1, the trained sub 11, the screen
//             raider 13, the wary sub 2 (30 in all); linked 3, 3, 10, 11, 3 (30); creeping with the lead holding 0, 0, 5, 11, 0 (16); with the mate holding 0, 0, 1, 2, 0
//             (3, and the screen raider sank the lead 10 times). As on 11-29 with a freighter: the holder is a ship out of the fight, and its fixes from 300 m are coarser.
//             Two ships hunting on their own, each pinging, is the pair that works. The link code was removed.
//             REGISTERED (tools/ship/takeSubShipPair.mjs, 2026-12-01): the hard ship with such a mate over the hard ship alone, CREDITED (z 7.78; no sub trails).
//   hunter    (2026-11-28: "depth charges for the ship") evade's torpedo rule first; otherwise, a fresh ECHO gives a DATUM -- the sub's position and depth from the echo's
//             bearing, elevation and range -- and it runs over the datum at full speed, pinging every `pingEvery` s to refresh it, rolling a charge set to the datum's depth
//             whenever it is within `dropRadius` of it and a charge is ready (a pattern along its track); with only a passive contact it turns onto the bearing at cruise and
//             pings; with nothing, zigzag -- and it PINGS every `pingEvery` s throughout, evading or searching (an active search: a passive contact on a boat comes too
//             late, when the boat is already firing). A datum older than `datumLife` s is forgotten. Given `station` [ahead, abeam] and a guide (a convoy's escort), it keeps
//             that station instead of zigzagging when it has nothing to hunt (stationOf)
//             (2026-11-28, "why the hunting destroyer is weak"): THE CHARGES ROLL OFF THE STERN, so it drops when its STERN (half its `length` abaft) is within dropRadius;
//             within runIn + half a hull it LOCKS ITS HEADING and runs straight over the datum (chasing the bearing to the end turned the hull about as the centre passed, and
//             the stern never did); and it combs a torpedo for huntEvadeTime (30 s), not evade's 60 -- chosen on seeds 9-24, which no gate flies (the gate's 1-8 too: 60 s
//             against 30, the corvette sank the sub on 11 of 16 against 15, the destroyer on 6 against 8, neither ship lost)
// Pure: no DOM, no Math.random, no clock.
"use strict";
export const HELMS = Object.freeze(["steady", "zigzag", "evade", "hunter", "hedgehog"]);   // "hedgehog" (2026-11-29): the hunter that also throws physics/mechanics/hedgehog.mjs ahead
export const HELM_DEFAULTS = Object.freeze({ cruise: 0.6, leg: 60, angle: 0.6, evadeTime: 60, pingEvery: 6, dropRadius: 40, runIn: 60, datumLife: 40, commitRange: 0, huntEvadeTime: 30, hhWindow: 20, kgun: false, kgWindow: 20, kgAlong: 20, kgRange: 60, kgBase: 6, kgPredict: true });
/** THE CREDITED HEDGEHOG NUMBERS (2026-11-30): brain/subShipCoTrained2.json's round-4 ship, credited by tools/ship/takeSubShipArmsRace4.mjs A (round 4 less default +0.516,
 *  z 6.57; the trained sub z 4.50, the screen raider z 5.65, the wary sub 0). sub-vs-ship3d.html's hard difficulty (as the sub) faces them. Held equal to the record by
 *  brain/subShipCoTrain-selfcheck.mjs. */
export const HEDGEHOG_CREDITED = Object.freeze({"pingEvery": 2, "dropRadius": 41.16694986630872, "runIn": 95.65245667907641, "huntEvadeTime": 0, "datumLife": 83.17989361806148, "hhWindow": 22.06813712516887});
export const HEDGEHOG_RANGE = 200;
export const KGUN_RANGE = 60;   // physics/mechanics/kgun.mjs KGUN.range: how far abeam a K-gun's charge lands   // physics/mechanics/hedgehog.mjs HEDGEHOG.range: where a salvo lands, ahead of the ship's centre
export const SONAR_DEPTH = 3;   // the ship's hull sonar, as physics/mechanics/surfaceShip.mjs SCREW_DEPTH: an echo's depth is measured from here
/** The datum an echo gives a ship at (x, y) heading `heading`: { x, y, depth } of the echoing boat (pure). */
export function datumOf(self, e) {
    const abs = self.heading + e.bearing, h = e.range * Math.cos(e.elevation);
    return { x: self.x + Math.cos(abs) * h, y: self.y - Math.sin(abs) * h, depth: SONAR_DEPTH - e.range * Math.sin(e.elevation) };
}
const wrap = (a) => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };
/** STATION-KEEPING (2026-11-28, the convoy): the order that brings a ship at `self` to `station` [ahead, abeam to starboard] metres of its guide { x, y, heading, speed }:
 *  more than STATION_SLACK off, steer for the station point at the guide's speed plus what closes it (STATION_GAIN per metre, within 0.4 .. self.maxSpeed); within it, the
 *  guide's heading and speed, trimmed by how far ahead or astern of the point it is. Pure. */
export const STATION_SLACK = 40, STATION_GAIN = 0.02;
export function stationOf(self, guide, station) {
    const f = [Math.cos(guide.heading), -Math.sin(guide.heading)], r = [-Math.sin(guide.heading), -Math.cos(guide.heading)];
    const px = guide.x + f[0] * station[0] + r[0] * station[1], py = guide.y + f[1] * station[0] + r[1] * station[1], dx = px - self.x, dy = py - self.y, d = Math.hypot(dx, dy);
    const along = dx * f[0] + dy * f[1], speed = Math.min(self.maxSpeed, Math.max(0.4, guide.speed + STATION_GAIN * (d > STATION_SLACK ? d : along)));
    return { heading: d > STATION_SLACK ? Math.atan2(-dy, dx) : guide.heading, speed };
}

/** A helm of kind `kind` on base course `base` (rad). Returns decide(obs). */
/** THE STATION NOW (2026-12-05, opt-in: openWhen { within, station }): an escort's station is P.station, unless its mates' newest fix on the boat (obs.mateFixes,
 *  what the other ships heard in the last 30 s) lies within `within` m of the ship it screens -- then openWhen.station. For the hard mate that keeps close in
 *  and opens out when the boat is near the lead (brain/subShipCoTrain-NOTES.md: the trained sub closes under the pair). Without openWhen, P.station. Pure.
 *  (2026-12-05) openWhen.hold true: while the open station is the station now, the helm keeps it EVEN WHEN IT HAS A BOAT TO HUNT -- it steers for the open station,
 *  still pinging, and still throws a hedgehog salvo, a K-gun or a charge when the datum happens to lie where one would land; without hold, a mate with a boat hunts it. */
export function stationNow(P, obs) {
    if (!P.openWhen || !obs.guide || !obs.mateFixes || !obs.mateFixes.length) return P.station;
    const f = obs.mateFixes.reduce((a, b) => (b.t > a.t ? b : a));
    return Math.hypot(f.x - obs.guide.x, f.y - obs.guide.y) <= P.openWhen.within ? P.openWhen.station : P.station;
}
export function makeHelm(kind = "zigzag", { base = 0, ...opts } = {}) {
    if (!HELMS.includes(kind)) throw new Error(`shipHelm.makeHelm: unknown helm "${kind}" (${HELMS.join(", ")})`);
    const P = { ...HELM_DEFAULTS, ...opts };
    let evadeUntil = -1, evadeHeading = 0, datum = null, lastPing = -1e9, run = null, fixes = [];
    const hunts = kind === "hunter" || kind === "hedgehog";   // the hedgehog helm IS the hunter, and throws ahead besides
    return function decide(obs) {
        const s = obs.self, cruise = P.cruise * s.maxSpeed;
        if (kind === "steady") return { heading: base, speed: cruise };
        const ping = hunts && obs.t - lastPing >= P.pingEvery; if (ping) lastPing = obs.t;   // the hunter's sonar searches ACTIVELY: a ping every pingEvery s, whatever it hears
        if (hunts) { const e = (obs.echoes || [])[0]; if (e) { datum = { ...datumOf(s, e), t: obs.t }; if (P.kgun) { fixes.push(datum); fixes = fixes.filter((f) => obs.t - f.t <= 30); } } if (datum && obs.t - datum.t > P.datumLife) datum = null; if (!datum) { run = null; fixes = []; } }
        // the hunter COMMITS within commitRange of a fresh datum: it presses the attack run and lets the torpedoes be (0: it never commits)
        const committed = hunts && datum && P.commitRange > 0 && Math.hypot(datum.x - s.x, datum.y - s.y) <= P.commitRange;
        if ((kind === "evade" || hunts) && !committed) {
            const torp = (obs.contacts || []).filter((c) => c.kind === "torpedo").sort((a, b) => b.snr - a.snr)[0];
            if (torp) { evadeUntil = obs.t + (hunts ? P.huntEvadeTime : P.evadeTime); evadeHeading = wrap(s.heading + torp.bearing + Math.PI); }
            if (obs.t < evadeUntil) return hunts ? { heading: evadeHeading, speed: s.maxSpeed, ping } : { heading: evadeHeading, speed: s.maxSpeed };
        }
        if (hunts) {
            // (2026-12-05, opt-in openWhen.hold) holding the open station: steering from it whatever the boat does (the weapons below still fire when it lies right)
            const holdAt = P.openWhen && P.openWhen.hold && P.station && obs.guide && stationNow(P, obs) === P.openWhen.station ? P.openWhen.station : null;
            if (datum) {
                const dx = datum.x - s.x, dy = datum.y - s.y, half = (s.length || 0) / 2;
                // THE ATTACK RUN (2026-11-28): within runIn + half a hull of the datum the heading is LOCKED and the ship runs straight over it -- chasing the datum's bearing to
                // the end turned the hull about as its centre passed over, and the stern, where the charges roll off, never did. The run ends when the datum is dropRadius
                // abaft the stern (or forgotten); then the helm steers for it again
                // THE CHARGE ROLLS OFF THE STERN, so the STERN must be over the datum (measured from the centre, a destroyer's charges fell a median 48 m from the sub and a
                // corvette's 33 -- half a hull short; the hunting destroyer sank the sub on no seed). A helm told no length drops from the centre, as before
                const sx = s.x - Math.cos(s.heading) * half, sy = s.y + Math.sin(s.heading) * half, ax = datum.x - sx, ay = datum.y - sy;
                if (run !== null && ax * Math.cos(s.heading) - ay * Math.sin(s.heading) < -P.dropRadius) run = null;   // the run is over: the datum dropRadius abaft the stern
                else if (run === null && Math.hypot(dx, dy) <= P.runIn + half) run = Math.atan2(-dy, dx);
                const out = { heading: run === null ? Math.atan2(-dy, dx) : run, speed: s.maxSpeed, ping };
                // THE HEDGEHOG (2026-11-29): a salvo lands HEDGEHOG_RANGE ahead -- thrown when the datum lies within hhWindow of that point along the track (and 0.6 of it across),
                // BEFORE the ship is over the boat: a boat that knuckles when a pinging ship is overhead (brain/subChargeEvasion.mjs) has had no warning
                if (kind === "hedgehog" && s.salvoReady) { const bx = datum.x - s.x, by = datum.y - s.y, al = bx * Math.cos(s.heading) - by * Math.sin(s.heading), cr = -bx * Math.sin(s.heading) - by * Math.cos(s.heading);
                    if (Math.abs(al - HEDGEHOG_RANGE) <= P.hhWindow && Math.abs(cr) <= P.hhWindow * 0.6) out.hedgehog = true; }
                if (Math.hypot(ax, ay) <= P.dropRadius && s.ready && s.charges > 0) out.drop = datum.depth;
                // THE K-GUN (2026-11-30, opt-in: kgun true; physics/mechanics/kgun.mjs): a charge thrown to the side the datum lies on, when it lies abeam (within kgAlong
                // along the track) at about the throw's range (within kgWindow) -- for the boat that shadows inside the turning circle, never astern nor ahead
                // The charge stays where it lands and sinks ~depth / 2.5 s, so it is aimed at where the boat WILL BE then: the datum carried on by its velocity (from the newest
                // fix and one at least kgBase s older; none yet: where it is)
                if (P.kgun && s.kgunReady) { const old = fixes.filter((f) => datum.t - f.t >= P.kgBase).pop(), sinkT = Math.max(5, datum.depth) / 2.5, ahead = obs.t - datum.t + sinkT;
                    const vx = old ? (datum.x - old.x) / (datum.t - old.t) : 0, vy = old ? (datum.y - old.y) / (datum.t - old.t) : 0, px = datum.x + vx * ahead, py = datum.y + vy * ahead;
                    const bx = px - s.x, by = py - s.y, al = bx * Math.cos(s.heading) - by * Math.sin(s.heading), cr = -bx * Math.sin(s.heading) - by * Math.cos(s.heading);
                    if ((old || !P.kgPredict) && Math.abs(al) <= P.kgAlong && Math.abs(Math.abs(cr) - P.kgRange) <= P.kgWindow) out.kgun = { side: cr > 0 ? 1 : -1, depth: datum.depth }; }
                if (holdAt) Object.assign(out, stationOf(s, obs.guide, holdAt));
                return out;
            }
            const boat = (obs.contacts || []).filter((c) => c.kind === "boat").sort((a, b) => b.snr - a.snr)[0];
            if (boat) return holdAt ? { ...stationOf(s, obs.guide, holdAt), ping } : { heading: wrap(s.heading + boat.bearing), speed: cruise, ping };
            if (P.station && obs.guide) return { ...stationOf(s, obs.guide, stationNow(P, obs)), ping };   // an escort with nothing to hunt keeps its station on the ship it screens
            const legNo = Math.floor(obs.t / P.leg);
            return { heading: wrap(base + (legNo % 2 === 0 ? P.angle : -P.angle)), speed: cruise, ping };   // searching: the zigzag, pinging
        }
        const legNo = Math.floor(obs.t / P.leg);
        return { heading: wrap(base + (legNo % 2 === 0 ? P.angle : -P.angle)), speed: cruise };
    };
}
