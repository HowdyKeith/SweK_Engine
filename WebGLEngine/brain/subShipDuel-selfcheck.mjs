// WebGLEngine/brain/subShipDuel-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/subShipDuel-selfcheck.mjs      (about a minute; pure)
//
// SUB AGAINST SHIP, HELD (brain/subShipDuel.mjs; Keith, 2026-11-28: "then sub vs ship"). The arena, not a study: nothing here is a registered result.
//   1  THE SCENARIO   a ship starts 500 to 900 m back along a lane that passes 100 to 300 m from the sub, its speed the helm's cruise; the same seed, the same scenario
//   2  THE DUEL       deterministic; the hand tactician of brain/subTactics.mjs, unchanged, hunts a ship as it hunts a boat -- it sinks a steady freighter on most seeds;
//                     NO TORPEDO IS EVER LOST AT ITS CEILING against any class (the surface rule)
//   3  THE HELM MATTERS  on the same seeds the evading destroyer (it turns on hearing a torpedo) is sunk less often than the zigzagging one, at most 2 of 8; the score is the duel formula (damage / hp, +0.5 for a kill)
//   4  THE DEPTH CHARGES  the hunting corvette sinks the armed sub on 3 of 8 or more and a sub that never fires on 6 of 8 or more; every blast does depthCharge's damage at its
//                     distance; at most CHARGES a duel, spaced by the reload; the score loses what the sub takes. Only the hunter drops
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import * as D from "./subShipDuel.mjs";
import * as SH from "../physics/mechanics/surfaceShip.mjs";
import * as TA from "./subTactics.mjs";
import * as AS from "./autopilotSub.mjs";
import * as DC from "../physics/mechanics/depthCharge.mjs";
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("subShipDuel-selfcheck -- a sub against a surface ship\n");
const side = () => ({ tactics: TA.makeTactician(), pilot: AS.pilot() }), SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];

console.log("1. THE SCENARIO");
{
    const geo = SEEDS.map((s) => { const sc = D.scenario(s, { cls: "destroyer", helm: "steady" }), f = SH.forwardOf(sc.ship.heading), p = sc.ship.pos, along = -(p[0] * f[0] + p[1] * f[1]), cpa = Math.abs(p[0] * -f[1] + p[1] * f[0]); return { along, cpa, sc }; });
    ok("!! THE SHIP STARTS 500 TO 900 m BACK ALONG A LANE THAT PASSES 100 TO 300 m FROM THE SUB, at the helm's cruise", geo.every((g) => g.along >= 500 && g.along <= 900 && Math.abs(g.cpa - g.sc.cpa) < 1e-6 && g.cpa >= 100 && g.cpa <= 300 && Math.abs(g.sc.ship.speed - 3.6) < 1e-9), geo.map((g) => `${g.along.toFixed(0)}/${g.cpa.toFixed(0)}`).join(" "));
    ok("!! the same seed, the same scenario; unknown classes and helms refused", JSON.stringify(D.scenario(3)) === JSON.stringify(D.scenario(3)) && (() => { try { D.scenario(1, { cls: "x" }); return false; } catch { return true; } })() && (() => { try { D.scenario(1, { helm: "x" }); return false; } catch { return true; } })());
}

console.log("2. THE DUEL, 3. THE HELM MATTERS");
{
    const a = D.duel(side(), D.scenario(4, { cls: "corvette", helm: "zigzag" })), b = D.duel(side(), D.scenario(4, { cls: "corvette", helm: "zigzag" }));
    ok("!! DETERMINISTIC: the same seed, the same duel, event for event", JSON.stringify(a.events) === JSON.stringify(b.events) && a.score === b.score);
    const res = {}; let ceiling = 0, torps = 0;
    for (const cls of Object.keys(SH.SHIP_CLASSES)) for (const helm of ["steady", "zigzag", "evade"]) {
        res[`${cls}.${helm}`] = SEEDS.map((s) => { const r = D.duel(side(), D.scenario(s, { cls, helm })); for (const t of r.torpedoes) { torps++; if (t.status === "lost" && t.depth < 3.2) ceiling++; } return r; });
    }
    const sunk = (k) => res[k].filter((r) => r.winner === "sub").length;
    ok("!! THE HAND TACTICIAN, UNCHANGED, HUNTS A SHIP: it sinks a steady freighter on most seeds (6 of 8 or more)", sunk("freighter.steady") >= 6, `${sunk("freighter.steady")} of 8`);
    ok("!! NO TORPEDO IS EVER LOST AT ITS CEILING, against any class or helm (the surface rule: the ship offered below 3.5 m)", ceiling === 0 && torps > 50, `${ceiling} of ${torps} torpedoes lost at the ceiling`);
    ok("!! THE HELM MATTERS, AND SO DOES HEARING: on the same seeds the evading destroyer -- which turns when its sonar hears a torpedo -- is sunk less often than the zigzagging one (the same legs, deaf to torpedoes) and on at most 2 of 8", sunk("destroyer.evade") < sunk("destroyer.zigzag") && sunk("destroyer.evade") <= 2 && sunk("destroyer.zigzag") <= sunk("destroyer.steady"), `evade ${sunk("destroyer.evade")}, zigzag ${sunk("destroyer.zigzag")}, steady ${sunk("destroyer.steady")} of 8`);
    const r = res["freighter.steady"][0], C = SH.SHIP_CLASSES.freighter;
    ok("!! THE SCORE IS THE DUEL'S FORMULA: damage over the ship's hit points, +0.5 for a kill, + up to 0.5 for an early one", Math.abs(r.score - ((C.hp - r.shipHp) / C.hp + (r.winner === "sub" ? 0.5 + 0.5 * (1 - r.ticks / Math.round(D.SECONDS / D.DT)) : 0))) < 1e-9, r.score.toFixed(4));
    ok("!! ONLY THE HUNTER DROPS: no steady, zigzag or evading ship rolls a charge, and the sub takes nothing from them", Object.values(res).every((rs) => rs.every((x) => x.dropped === 0 && x.taken === 0)));
    console.log("  ....  sunk of 8: " + Object.keys(res).map((k) => `${k} ${sunk(k)}`).join(", "));
}

console.log("4. THE DEPTH CHARGES (the hunter)");
{
    const quiet = () => { const t = TA.makeTactician(); return { tactics: (o) => ({ ...(t(o) || {}), fire: false }), pilot: AS.pilot() }; };
    const armed = SEEDS.map((s) => D.duel(side(), D.scenario(s, { cls: "corvette", helm: "hunter" }))), still = SEEDS.map((s) => D.duel(quiet(), D.scenario(s, { cls: "corvette", helm: "hunter" })));
    const lost = (rs) => rs.filter((x) => x.subFate === "sunk").length, drops = (rs) => rs.reduce((a, x) => a + x.dropped, 0);
    ok("!! THE SHIP IS AN OPPONENT: the hunting corvette, pinging and rolling charges over its datum, sinks the armed sub on 3 of 8 or more -- the evading corvette, which only dodges, on none", lost(armed) >= 3 && drops(armed) > 0, `${lost(armed)} of 8, ${drops(armed)} charges`);
    ok("!! A SUB THAT NEVER FIRES IS HUNTED DOWN: the hunting corvette sinks it on 6 of 8 or more", lost(still) >= 6 && still.every((x) => x.fired === 0), `${lost(still)} of 8, ${drops(still)} charges`);
    const blasts = [...armed, ...still].flatMap((x) => x.events.filter((e) => e.type === "blast"));
    ok("!! EVERY BLAST DOES depthCharge's DAMAGE AT ITS DISTANCE to the sub (nothing at 25 m or more), and the sub's hp is what the blasts took", blasts.length > 20 &&   /* (2026-11-28: 50 until the hunter dropped from its stern on a held run -- it needs fewer charges: 37) */ blasts.every((b) => Math.abs(b.damage - DC.damageAt(b.distance)) < 1e-9 && (b.distance < 25 || b.damage === 0)) && [...armed, ...still].every((x) => Math.abs(x.taken - Math.min(100, x.events.filter((e) => e.type === "blast").reduce((a, e) => a + e.damage, 0))) < 1e-9 && x.subHp === 100 - x.taken), `${blasts.length} blasts, nearest ${Math.min(...blasts.map((b) => b.distance)).toFixed(1)} m`);
    const spaced = [...armed, ...still].every((x) => { const t = x.events.filter((e) => e.type === "drop").map((e) => e.tick); return t.length <= D.CHARGES && t.every((v, i) => i === 0 || v - t[i - 1] >= D.CHARGE_RELOAD_TICKS); });
    const seen = new Set(); for (const cls of Object.keys(SH.SHIP_CLASSES)) D.duel(quiet(), D.scenario(1, { cls, helm: "hunter" }), { seconds: 5, helm: (o) => { seen.add(`${cls}:${o.self.length}`); return { heading: o.self.heading, speed: 2 }; } });
    ok("!! THE HELM IS TOLD ITS HULL'S LENGTH (the charges roll off the stern, half a length abaft: brain/shipHelm.mjs drops by the stern)", Object.entries(SH.SHIP_CLASSES).every(([k, c]) => seen.has(`${k}:${c.length}`)) && seen.size === 3, [...seen].join(" "));
    const greedy = D.duel(quiet(), D.scenario(2, { cls: "corvette", helm: "hunter" }), { helm: (o) => ({ heading: o.self.heading, speed: 2, drop: 30 }) }), gt = greedy.events.filter((e) => e.type === "drop").map((e) => e.tick);
    ok("!! AT MOST CHARGES CHARGES A DUEL, one each CHARGE_RELOAD_TICKS at most -- a helm that asks for a charge at every look gets exactly CHARGES, the reload apart", spaced && greedy.dropped === D.CHARGES && gt.length === D.CHARGES && gt.every((v, i) => i === 0 || v - gt[i - 1] >= D.CHARGE_RELOAD_TICKS), `${D.CHARGES} charges, ${D.CHARGE_RELOAD_TICKS} ticks apart; greedy ${greedy.dropped}`);
    const k = armed.find((x) => x.subFate === "sunk") || armed[0], Ck = SH.SHIP_CLASSES.corvette, sunkShip = k.winner === "sub";
    ok("!! THE SCORE LOSES WHAT THE SUB TAKES: damage dealt / ship hp - damage taken / 100, +0.5 for a kill, -0.5 for being sunk", Math.abs(k.score - ((Ck.hp - k.shipHp) / Ck.hp - k.taken / 100 + (sunkShip ? 0.5 : 0) - (k.subFate === "sunk" ? 0.5 : 0) + (sunkShip && k.subFate !== "sunk" ? 0.5 * (1 - k.ticks / Math.round(D.SECONDS / D.DT)) : 0))) < 1e-9 && k.taken > 0, k.score.toFixed(4));
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-11-28): 4 mutants. ALL 4 RED -- torpedoes aimed at the ship's position on the surface (they broach: the ceiling row), the helm never consulted, the lane's
// CPA not applied; and the ship deaf to torpedoes, GREEN at first (a deaf evade is a zigzag, and zigzag alone saved one destroyer of eight, so "fewer than steady" held) -- now red
// by the row that the evading destroyer must beat the zigzagging one.
// SABOTAGE LOG (2026-11-28, the depth charges): 8 mutants. 7 RED at first -- charge damage not taken, the score ignoring it, no reload, the blast measured from the surface,
// no echo to the ship, the charge's set depth ignored, a sub that cannot be sunk by charges; UNLIMITED CHARGES was GREEN (the hunter never asked for more than 20) -- now red
// by a greedy helm that asks for a charge at every look and must get exactly CHARGES.
// SABOTAGE LOG (2026-11-28, the hull's length): the duel not telling the helm its length was GREEN (the hunter dropped from its centre and still passed) -- now red by the row
// that every class's helm is told its length.
