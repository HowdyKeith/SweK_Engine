// WebGLEngine/brain/subChargeEvasion-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/subChargeEvasion-selfcheck.mjs      (some seconds; pure)
//
// THE KNUCKLE, HELD (brain/subChargeEvasion.mjs; Keith, 2026-11-28: "a smarter sub against depth charges"). The arena, not a study: nothing here is a registered result.
//   1  THE ORDER     to the far end of its depths; beam-on to the ship, turning away from the side it is on; at the sprint
//   2  THE TRIGGER   a ping heard AND the ship overhead: neither alone; held evadeTime s; no torpedo, no ping while it runs; pings kept from the inner tactician while the ship
//                    is overhead; otherwise the inner tactician's command, exactly
//   3  IN THE DUEL   on seeds 1-8 the hunting corvette sinks the plain hand tactician on 3 or more and the knuckling one on at most 1, which takes less damage; the knuckling
//                    sub still sinks a steady freighter on 6 or more (the knuckle costs it nothing against a ship that does not hunt)
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import * as EV from "./subChargeEvasion.mjs";
import * as D from "./subShipDuel.mjs";
import * as TA from "./subTactics.mjs";
import * as AS from "./autopilotSub.mjs";
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const near = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) < 1e-9;
console.log("subChargeEvasion-selfcheck -- the sub that gets out from under the charges\n");

console.log("1. THE ORDER");
{
    const P = EV.EVASION_DEFAULTS, a = EV.knuckleOf({ depth: 30, heading: 0.2 }, 0.4), b = EV.knuckleOf({ depth: 20, heading: 0.2 }, -0.4), c = EV.knuckleOf({ depth: 40, heading: 0 }, 0.1);
    ok("!! TO THE FAR END OF ITS DEPTHS: from 30 m (midway: the deeper end) to 45, from 20 to 45, from 40 to 15", a.depth === P.depthMax && b.depth === P.depthMax && c.depth === P.depthMin, `${a.depth} ${b.depth} ${c.depth}`);
    ok("!! BEAM-ON, AWAY FROM THE SHIP'S SIDE: the ship to starboard (bearing +0.4) -> the ship's bearing turned to port by a right angle; to port -> to starboard; at the sprint", near(a.heading, 0.2 + 0.4 - Math.PI / 2) && near(b.heading, 0.2 - 0.4 + Math.PI / 2) && a.speed === P.sprint, `${a.heading.toFixed(3)} ${b.heading.toFixed(3)}`);
}

console.log("2. THE TRIGGER");
{
    const seen = [], inner = (o) => { seen.push(o.pings.length); return { depth: 30, heading: 1, speed: 2, fire: true, ping: true }; };
    const self = { depth: 30, heading: 0, speed: 2, x: 0, y: 0, hp: 100, ammo: 4, ready: true };
    const k = EV.withChargeEvasion(inner), ship = (el) => [{ kind: "boat", bearing: 0.5, elevation: el, snr: 30 }];
    const far = k({ t: 0, self, contacts: ship(0.1), pings: [{ bearing: 0.5 }], echoes: [] });
    const k2 = EV.withChargeEvasion(inner), quiet = k2({ t: 0, self, contacts: ship(0.6), pings: [], echoes: [] });
    ok("!! NEITHER ALONE: a ping from a ship far off (elevation 0.1) and a ship overhead that has not pinged are both the inner tactician's command, exactly", far.heading === 1 && far.fire === true && !far.evading && quiet.heading === 1 && quiet.fire === true);
    const k3 = EV.withChargeEvasion(inner); k3({ t: 0, self, contacts: [], pings: [{ bearing: 0.5 }], echoes: [] });
    const on = k3({ t: 5, self, contacts: ship(0.6), pings: [], echoes: [] }), held = k3({ t: 24, self, contacts: [], pings: [], echoes: [] }), off = k3({ t: 26, self, contacts: [], pings: [], echoes: [] });
    ok("!! A PING IN THE LAST 10 s AND THE SHIP OVERHEAD: the knuckle, no torpedo, no ping -- held 20 s, then the inner tactician again", on.evading && on.fire === false && on.ping === false && on.depth === 45 && on.speed === 4.5 && held.evading && !off.evading && off.heading === 1, `${on.depth} m ${on.heading.toFixed(3)} rad, held at 24 s: ${!!held.evading}, at 26 s: ${!!off.evading}`);
    seen.length = 0; const k4 = EV.withChargeEvasion(inner); k4({ t: 0, self, contacts: ship(0.6), pings: [{ bearing: 0.5 }], echoes: [] }); k4({ t: 1, self, contacts: ship(0.1), pings: [{ bearing: 0.5 }], echoes: [] });
    ok("!! THE INNER TACTICIAN IS NOT SHOWN THE PINGS WHILE THE SHIP IS OVERHEAD (they would draw it toward the ship), and is shown them otherwise", seen[0] === 0 && seen[1] === 1, JSON.stringify(seen));
}

console.log("3. IN THE DUEL");
{
    const run = (smart, cls, helm) => [1, 2, 3, 4, 5, 6, 7, 8].map((s) => { const t = TA.makeTactician(); return D.duel({ tactics: smart ? EV.withChargeEvasion(t) : t, pilot: AS.pilot() }, D.scenario(s, { cls, helm })); });
    const plain = run(false, "corvette", "hunter"), knuckle = run(true, "corvette", "hunter"), lost = (rs) => rs.filter((r) => r.subFate === "sunk").length, taken = (rs) => rs.reduce((a, r) => a + r.taken, 0);
    ok("!! AGAINST THE HUNTING CORVETTE: the plain sub is sunk on 3 of 8 or more, the knuckling one on at most 1, and takes less damage", lost(plain) >= 3 && lost(knuckle) <= 1 && taken(knuckle) < taken(plain), `plain ${lost(plain)} of 8 (${taken(plain).toFixed(0)} hp), knuckle ${lost(knuckle)} of 8 (${taken(knuckle).toFixed(0)} hp)`);
    const steady = run(true, "freighter", "steady");
    ok("!! IT COSTS NOTHING AGAINST A SHIP THAT DOES NOT HUNT: the knuckling sub sinks a steady freighter on 6 of 8 or more", steady.filter((r) => r.winner === "sub").length >= 6, `${steady.filter((r) => r.winner === "sub").length} of 8`);
}
console.log("4. THE WARY SUB (the knuckle from 0.07 rad: against the hedgehog)");
{
    const seen = [], inner = () => ({ depth: 30, heading: 1, speed: 2, fire: true, ping: false }), self = { depth: 30, heading: 0, speed: 2, x: 0, y: 0, hp: 100, ammo: 4, ready: true };
    const w = EV.makeWary(inner), n = EV.withChargeEvasion(inner); w({ t: 0, self, contacts: [], pings: [{ bearing: 0.4 }], echoes: [] }); n({ t: 0, self, contacts: [], pings: [{ bearing: 0.4 }], echoes: [] });
    const c = [{ kind: "boat", bearing: 0.4, elevation: 0.1, snr: 30 }], wo = w({ t: 1, self, contacts: c, pings: [], echoes: [] }), no = n({ t: 1, self, contacts: c, pings: [], echoes: [] });
    ok("!! THE WARY SUB KNUCKLES AT 0.1 rad (a pinging ship some 270 m off), where the knuckle waits for 0.25", wo.evading === true && !no.evading && EV.WARY_OVERHEAD === 0.07);
    const fly = (mk, helm, s0) => [s0, s0 + 1, s0 + 2, s0 + 3, s0 + 4, s0 + 5, s0 + 6, s0 + 7].map((s) => D.duel({ tactics: mk(TA.makeTactician()), pilot: AS.pilot() }, D.scenario(s, { cls: "corvette", helm })));
    const lost = (rs) => rs.filter((r) => r.subFate === "sunk").length, wary = fly(EV.makeWary, "hedgehog", 1), knuckle = fly((t) => EV.withChargeEvasion(t), "hedgehog", 1);
    ok("!! AGAINST THE HEDGEHOG CORVETTE (seeds 1-8): the knuckling sub is sunk on 4 or more, the wary one on at most 1", lost(knuckle) >= 4 && lost(wary) <= 1, `knuckle ${lost(knuckle)} of 8, wary ${lost(wary)} of 8`);
    const freighter = fly(EV.makeWary, "steady", 1).map((r) => r.winner === "sub").filter(Boolean).length;
    ok("!! AND STILL SINKS A SHIP THAT DOES NOT PING (a steady corvette: no pings, no knuckle) as often as the hand tactician does", freighter === fly((t) => t, "steady", 1).filter((r) => r.winner === "sub").length, `${freighter} of 8`);
}
// 2026-12-02 (definitionGates, the v4937 publish merge): exports the duel, the page and the studies read, each named by a row that holds it.
{
    const J = JSON.stringify;
    const P = EV.EVASION_DEFAULTS, L = EV.reportLines();
    ok("reportLines: one line, EVASION_DEFAULTS' numbers -- a ping in 10 s, 0.25 rad overhead, 20 s to 15-45 m, 90 deg off at 4.5 m/s", L.length === 1 &&
        L[0] === `[subChargeEvasion] with a ping heard in ${P.pingMemory} s and the ship ${P.overhead} rad or more overhead: for ${P.evadeTime} s to the far end of ${P.depthMin}-${P.depthMax} m, beam-on (90 deg off its bearing) at ${P.sprint} m/s, holding fire`, L[0]);
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-11-28): 8 mutants. ALL 8 RED -- the near end of the depths, turning toward the ship's side, no ping needed, no overhead needed, firing while knuckling,
// pings shown to the inner tactician overhead, held one look, creeping instead of sprinting.
// SABOTAGE LOG (2026-11-29, the wary sub): 3 mutants. ALL 3 RED -- the wary angle set back to the knuckle's, makeWary dropping its option, the wary sub knuckling with no ping.
