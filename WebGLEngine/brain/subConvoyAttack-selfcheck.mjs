// WebGLEngine/brain/subConvoyAttack-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/subConvoyAttack-selfcheck.mjs      (some seconds; pure)
//
// THE CONVOY SCREEN AND THE RAIDER, HELD (brain/subConvoyAttack.mjs; Keith, 2026-11-29: "a smarter sub against convoys"). The arena, not a study.
//   1  THE SCREEN    no ping heard: everything passes; two contacts: the one farthest from the pinger's bearing; one contact on the pinger's bearing: hidden, off it: shown;
//                    the echo nearest the target; pings never shown
//   2  THE MEMORY    a ping's bearing is kept pingMemory s, as an ABSOLUTE bearing (the sub may turn meanwhile), then forgotten
//   3  ALONE         against a lone ship that never pings, the screened tactician flies the inner tactician's duel exactly
//   4  THE RAIDER    on seeds 1-8 against a freighter screened by a hunting corvette, it does more damage to the freighter than the plain tactician and is lost less often
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import * as CA from "./subConvoyAttack.mjs";
import * as D from "./subShipDuel.mjs";
import * as TA from "./subTactics.mjs";
import * as AS from "./autopilotSub.mjs";
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("subConvoyAttack-selfcheck -- the sub that goes for the ship, not its escort\n");
const self = { depth: 30, heading: 0.5, speed: 2, x: 0, y: 0, hp: 100, ammo: 4, ready: true };

console.log("1. THE SCREEN");
{
    const boats = [{ kind: "boat", bearing: 0.1, elevation: 0.05, snr: 20 }, { kind: "boat", bearing: -0.9, elevation: 0.05, snr: 25 }], echoes = [{ bearing: 0.12, elevation: -0.1, range: 300 }, { bearing: -0.88, elevation: -0.1, range: 200 }];
    const obs = { t: 0, self, contacts: [...boats, { kind: "torpedo", bearing: 1, snr: 30 }], echoes, pings: [{ bearing: 0.1 }] };
    ok("!! NO PING HEARD: everything passes, unchanged", CA.screen(obs, null) === obs);
    const two = CA.screen(obs, 0.5 + 0.1);   // the escort on the first contact's bearing (absolute: heading + 0.1)
    ok("!! TWO CONTACTS: the one FARTHEST from the pinger's bearing is the target, with the echo nearest it; the torpedo kept; pings never shown", two.contacts.filter((c) => c.kind === "boat").length === 1 && two.contacts.find((c) => c.kind === "boat").bearing === -0.9 && two.echoes.length === 1 && two.echoes[0].bearing === -0.88 && two.contacts.some((c) => c.kind === "torpedo") && two.pings.length === 0);
    const lone = CA.screen({ ...obs, contacts: [boats[0]], echoes: [echoes[0]] }, 0.6), off = CA.screen({ ...obs, contacts: [boats[1]], echoes: [echoes[1]] }, 0.6);
    ok("!! A LONE CONTACT ON THE PINGER'S BEARING IS THE ESCORT, hidden with its echo; one well off it is shown", lone.contacts.length === 0 && lone.echoes.length === 0 && off.contacts.length === 1 && off.echoes.length === 1);
}

console.log("2. THE MEMORY");
{
    const seen = [], inner = (o) => { seen.push(o.contacts.filter((c) => c.kind === "boat").map((c) => c.bearing)); return {}; }, k = CA.withConvoyAttack(inner);
    const c2 = (b0, b1) => [{ kind: "boat", bearing: b0, snr: 20 }, { kind: "boat", bearing: b1, snr: 20 }];
    k({ t: 0, self: { ...self, heading: 0 }, contacts: [], echoes: [], pings: [{ bearing: 0.3 }] });   // the escort at absolute 0.3
    k({ t: 5, self: { ...self, heading: 1.0 }, contacts: c2(-0.7, 0.4), echoes: [] });   // turned to 1.0: the escort now at relative -0.7
    k({ t: 40, self: { ...self, heading: 1.0 }, contacts: c2(-0.7, 0.4), echoes: [] });   // 40 s on: forgotten, both shown
    ok("!! THE PINGER'S BEARING IS KEPT ABSOLUTE (the sub turned 1 rad and still knew it), FOR pingMemory s, THEN FORGOTTEN", JSON.stringify(seen[1]) === "[0.4]" && seen[2].length === 2, JSON.stringify(seen));
}

console.log("3. ALONE");
{
    const sc = D.scenario(3, { cls: "freighter", helm: "zigzag" }), a = D.duel({ tactics: TA.makeTactician(), pilot: AS.pilot() }, sc), b = D.duel({ tactics: CA.withConvoyAttack(TA.makeTactician()), pilot: AS.pilot() }, sc);
    ok("!! AGAINST A LONE SHIP THAT NEVER PINGS, THE SCREENED TACTICIAN FLIES THE INNER ONE'S DUEL EXACTLY", JSON.stringify(a.events) === JSON.stringify(b.events) && a.score === b.score, `${a.events.length} events`);
}

console.log("4. THE RAIDER");
{
    const run = (mk) => [1, 2, 3, 4, 5, 6, 7, 8].map((s) => D.duel({ tactics: mk(), pilot: AS.pilot() }, D.scenario(s, { cls: "freighter", helm: "zigzag", escort: { cls: "corvette", helm: "hunter" } })));
    const plain = run(() => TA.makeTactician()), raider = run(CA.makeRaider), dmg = (rs) => rs.reduce((a, r) => a + (400 - r.shipHp), 0) / rs.length, lost = (rs) => rs.filter((r) => r.subFate === "sunk").length;
    ok("!! AGAINST A FREIGHTER SCREENED BY A HUNTING CORVETTE (seeds 1-8): the raider does more damage to the freighter than the plain tactician, and is lost on fewer seeds", dmg(raider) > dmg(plain) && lost(raider) < lost(plain), `freighter damage ${dmg(plain).toFixed(0)} -> ${dmg(raider).toFixed(0)} hp a duel; lost ${lost(plain)} -> ${lost(raider)} of 8`);
}
{   // (2026-11-29, added when two mutants came back green) what the raider IS: it fires from within 220 m, and it knuckles
    let knuckled = 0; const fires = [];
    for (let sd = 1; sd <= 8; sd++) { const r0 = CA.makeRaider(), tr = [], tac = (o) => { const c = r0(o); if (c.evading) knuckled++; if (c.fire && o.self.ready) fires.push({ t: o.t, x: o.self.x, y: o.self.y, sd }); return c; };
        D.duel({ tactics: tac, pilot: AS.pilot() }, D.scenario(sd, { cls: "freighter", helm: "zigzag", escort: { cls: "corvette", helm: "hunter" } }), { trace: tr }); for (const f of fires.filter((q) => q.sd === sd)) { const row = tr[Math.round(f.t * 30 / 6)]; f.near = Math.min(...row.ships.filter((q) => q.alive).map((q) => Math.hypot(q.x - f.x, q.y - f.y))); } }
    const worst = Math.max(...fires.map((f) => f.near));
    ok("!! THE RAIDER FIRES ONLY FROM WITHIN RAIDER_FIRE_RANGE (220 m, and the echo's error) of a ship, and it KNUCKLES when a hunter is on top of it", fires.length > 8 && worst < CA.RAIDER_FIRE_RANGE + 40 && knuckled > 0, `${fires.length} torpedoes, the farthest from ${worst.toFixed(0)} m; knuckling on ${knuckled} looks`);
}
console.log("5. EACH PINGER (pingers \"each\": the screen raider)");
{
    const boats = [{ kind: "boat", bearing: -0.6, elevation: 0.05, snr: 20 }, { kind: "boat", bearing: 0.0, elevation: 0.05, snr: 25 }, { kind: "boat", bearing: 0.6, elevation: 0.05, snr: 22 }];
    const two = CA.screen({ t: 0, self, contacts: boats, echoes: [], pings: [] }, [0.5 - 0.6, 0.5 + 0.6]);   // the escorts on the outer two (absolute: heading 0.5 +- 0.6)
    ok("!! WITH TWO PINGERS KNOWN, THE TARGET IS THE CONTACT AWAY FROM BOTH (the middle one), not merely the one farthest from the last", two.contacts.length === 1 && two.contacts[0].bearing === 0.0);
    const seen = [], inner = (o) => { seen.push(o.contacts.map((c) => c.bearing)); return {}; }, k = CA.withConvoyAttack(inner, { pingers: "each" });
    k({ t: 0, self: { ...self, heading: 0 }, contacts: [], echoes: [], pings: [{ bearing: -0.6 }] }); k({ t: 3, self: { ...self, heading: 0 }, contacts: [], echoes: [], pings: [{ bearing: 0.6 }] });
    k({ t: 6, self: { ...self, heading: 0 }, contacts: boats, echoes: [], pings: [{ bearing: -0.55 }] });
    ok("!! PINGS ARE KEPT PER PINGER: two escorts heard in turn (and one heard again 0.05 rad on) leave the middle contact the target", JSON.stringify(seen[2]) === "[0]", JSON.stringify(seen));
    const one = (mk, s0) => D.duel({ tactics: mk(), pilot: AS.pilot() }, D.scenario(s0, { cls: "freighter", helm: "zigzag", escort: { cls: "corvette", helm: "hunter" } })).events;
    ok("!! WITH ONE ESCORT THE SCREEN RAIDER IS THE RAIDER, event for event (seeds 1-3)", [1, 2, 3].every((s0) => JSON.stringify(one(CA.makeRaider, s0)) === JSON.stringify(one(CA.makeScreenRaider, s0))));
    const scr = (s0) => D.scenario(s0, { cls: "freighter", helm: "zigzag", escorts: D.ESCORT_SCREEN.map((st) => ({ cls: "corvette", helm: "hunter", station: st })) });
    const dmg = (mk) => [1, 2, 3, 4, 5, 6, 7, 8].reduce((a, s0) => a + (400 - D.duel({ tactics: mk(), pilot: AS.pilot() }, scr(s0)).shipHp), 0) / 8, a0 = dmg(CA.makeRaider), a1 = dmg(CA.makeScreenRaider);
    ok("!! AGAINST A SCREEN OF TWO HUNTING CORVETTES (seeds 1-8) THE SCREEN RAIDER DOES MORE THAN TWICE THE RAIDER'S DAMAGE TO THE FREIGHTER", a1 > 2 * a0 && a1 > 50, `${a0.toFixed(0)} -> ${a1.toFixed(0)} hp a duel`);
}
// 2026-12-02 (definitionGates, the v4937 publish merge): exports the duel, the page and the studies read, each named by a row that holds it.
{
    const J = JSON.stringify;
    const P = CA.CONVOY_DEFAULTS, L = CA.reportLines();
    ok("CONVOY_DEFAULTS: the pinger's bearing kept 30 s, a contact within 0.15 rad of it the escort's, the last pinger only (each: every escort's, spread 0.3)", J(P) === J({ pingMemory: 30, sameBearing: 0.15, pingers: "last", pingerSpread: 0.3 }));
    ok("reportLines: one line, CONVOY_DEFAULTS' numbers", L.length === 1 && L[0].includes(`kept ${P.pingMemory} s`) && L[0].includes(`within ${P.sameBearing} rad`) && L[0].startsWith("[subConvoyAttack] "), L[0]);
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-11-29): 8 mutants. 6 RED at first -- the target nearest the pinger, a lone escort shown, every echo shown, pings shown, the pinger's bearing kept
// relative, never forgotten; 2 GREEN -- the raider firing from 320 m, the raider without the knuckle -- now red by the row that reads what the raider does: the range it
// fires from and whether it knuckles.
// SABOTAGE LOG (2026-11-29, each pinger): 5 mutants. ALL 5 RED -- the nearest pinger taken as the farthest, pingers never merged, never forgotten, the screen raider built as
// the old raider, only the newest pinger used.
