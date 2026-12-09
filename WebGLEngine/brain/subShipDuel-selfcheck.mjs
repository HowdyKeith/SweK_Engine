// WebGLEngine/brain/subShipDuel-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/subShipDuel-selfcheck.mjs      (about a minute; pure)
//
// SUB AGAINST SHIP, HELD (brain/subShipDuel.mjs; Keith, 2026-11-28: "then sub vs ship"). The arena, not a study: nothing here is a registered result.
//   1  THE SCENARIO   a ship starts 500 to 900 m back along a lane that passes 100 to 300 m from the sub, its speed the helm's cruise; the same seed, the same scenario
//   2  THE DUEL       deterministic; the hand tactician of brain/subTactics.mjs, unchanged, hunts a ship as it hunts a boat -- it sinks a steady freighter on most seeds;
//                     NO TORPEDO IS EVER LOST AT ITS CEILING against any class (the surface rule)
//   3  THE HELM MATTERS  on the same seeds the evading destroyer (it turns on hearing a torpedo) is sunk less often than the zigzagging one, at most 2 of 8; the score is the duel formula (damage / hp, +0.5 for a kill)
//   6  THE HEDGEHOG  thrown ahead, it sinks the knuckling sub on 4 of 8 or more where the hunter does on at most 1; its damage, its salvos, its trace
//   5  THE CONVOY    the escort starts on station on the sub's side; the duel reports both ships; a hunting corvette escort keeps the freighter afloat (at most 2 of 8)
//   4  THE DEPTH CHARGES  the hunting corvette sinks the armed sub on 3 of 8 or more and a sub that never fires on 6 of 8 or more; every blast does depthCharge's damage at its
//                     distance; at most CHARGES a duel, spaced by the reload; the score loses what the sub takes. Only the hunter drops
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import * as D from "./subShipDuel.mjs";
import * as BD from "./subDuel.mjs";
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
console.log("5. THE CONVOY (a freighter and its escort)");
{
    const conv = (s, esc) => D.scenario(s, { cls: "freighter", helm: "zigzag", ...(esc ? { escort: { cls: esc, helm: "hunter" } } : {}) });
    const a = conv(3, null), b = conv(3, "corvette"), e = b.escort, f = SH.forwardOf(b.ship.heading), r = [-Math.sin(b.ship.heading), -Math.cos(b.ship.heading)];
    const rel = [e.pos[0] - b.ship.pos[0], e.pos[1] - b.ship.pos[1]], ahead = rel[0] * f[0] + rel[1] * f[1], abeam = rel[0] * r[0] + rel[1] * r[1], subSide = -(b.ship.pos[0] * r[0] + b.ship.pos[1] * r[1]);
    ok("!! THE ESCORT STARTS ON STATION: 150 m ahead of the freighter and 150 m abeam ON THE SUB'S SIDE of the lane, at its speed; the freighter's own start is the single ship's", JSON.stringify(a.ship) === JSON.stringify(b.ship) && Math.abs(ahead - 150) < 1e-6 && Math.abs(Math.abs(abeam) - 150) < 1e-6 && Math.sign(abeam) === Math.sign(subSide) && e.speed === b.ship.speed, `${ahead.toFixed(1)} ahead, ${abeam.toFixed(1)} abeam (the sub's side ${Math.sign(subSide) > 0 ? "starboard" : "port"})`);
    // the open station (opts.openWhen, 2026-12-05) goes to the sub's side with the station: on every seed, its abeam has the station's sign; the rest of the opts as given
    const ow = SEEDS.map((s) => D.scenario(s, { cls: "corvette", helm: "hedgehog", escorts: [{ cls: "corvette", helm: "hedgehog", station: [200, 100], opts: { kgun: true, openWhen: { within: 300, station: [200, 150] } } }] }).escorts[0]);
    ok("!! THE OPEN STATION IS ON THE STATION'S SIDE: [200, 150] given, [200, 150 x the side] kept, the station [200, 100 x the side], on all 8 seeds; within and the K-gun as given",
        ow.every((e) => e.opts.openWhen.station[0] === 200 && e.opts.openWhen.station[1] === 1.5 * e.station[1] && Math.abs(e.station[1]) === 100 && e.opts.openWhen.within === 300 && e.opts.kgun === true)
        && new Set(ow.map((e) => Math.sign(e.station[1]))).size === 2, ow.map((e) => e.opts.openWhen.station[1]).join(" "));
    const x = D.duel(side(), conv(4, "corvette")), y = D.duel(side(), conv(4, "corvette"));
    ok("!! DETERMINISTIC, AND THE CONVOY IS REPORTED: two ships, the target and its escort, each with its hit points; the escort's events name it", JSON.stringify(x.events) === JSON.stringify(y.events) && x.ships.length === 2 && x.ships[0].role === "target" && x.ships[1].role === "escort" && x.events.filter((ev) => ev.type === "shipPing").every((ev) => ev.ship === 3), `${x.ships.map((q) => `${q.role} ${q.cls} ${q.hp}`).join(", ")}`);
    const alone = SEEDS.map((s) => D.duel(side(), conv(s, null))), guarded = SEEDS.map((s) => D.duel(side(), conv(s, "corvette")));
    const sunkF = (rs) => rs.filter((q) => q.winner === "sub").length, lostSub = (rs) => rs.filter((q) => q.subFate === "sunk").length;
    // (2026-11-28, rows added when four of the convoy's mutants came back green) an escort that does NOT hunt (steady) is the nearer hull: the sub's torpedoes find it
    const sponge = D.duel(side(), D.scenario(1, { cls: "freighter", helm: "zigzag", escort: { cls: "corvette", helm: "steady" } })), eLoss = sponge.events.find((ev) => ev.type === "loss" && ev.ship === 3);
    const hitsOn = (id) => sponge.events.filter((ev) => ev.type === "hit" && ev.ship === id).reduce((q, ev) => q + ev.damage, 0);
    ok("!! A STEADY ESCORT DRAWS THE TORPEDOES AND IS SUNK -- AND THE DUEL GOES ON (the freighter is the target): the hits land on the hull they struck, each ship's hit points are what its own hits took", eLoss && sponge.ticks > eLoss.tick + 30 && sponge.ships[1].hp === 0 && sponge.ships[0].alive && Math.abs(SH.SHIP_CLASSES.freighter.hp - sponge.ships[0].hp - hitsOn(2)) < 1e-9 && Math.abs(SH.SHIP_CLASSES.corvette.hp - hitsOn(3)) <= 1e-9 + Math.max(0, hitsOn(3) - SH.SHIP_CLASSES.corvette.hp), `escort sunk at tick ${eLoss && eLoss.tick}, the duel ran to ${sponge.ticks}; freighter ${sponge.ships[0].hp} hp`);
    const guides = [], tr = [], inner = (await import("./shipHelm.mjs")).makeHelm("hunter", { base: conv(4, "corvette").escort.heading, station: conv(4, "corvette").escort.station });
    D.duel(side(), conv(4, "corvette"), { trace: tr, escortHelm: (o) => { guides.push({ t: o.t, g: o.guide }); return inner(o); } });
    const gOk = guides.length > 50 && guides.every(({ t, g }) => { const row = tr[Math.round((t * 30 - 7) / 6)] || tr[Math.floor(t * 30 / 6)]; return g && row && Math.hypot(g.x - row.ships[0].x, g.y - row.ships[0].y) < 6; });
    ok("!! THE ESCORT'S HELM IS SHOWN ITS GUIDE, THE TARGET, at every look (within the 6 ticks between trace rows of where the target is)", gOk, `${guides.length} looks`);
    const tt = TA.makeTactician(), looks = [], tr2 = []; D.duel({ tactics: (o) => { looks.push({ t: o.t, self: o.self, contacts: o.contacts.slice() }); return tt(o); }, pilot: AS.pilot() }, D.scenario(2, { cls: "freighter", helm: "zigzag", escort: { cls: "corvette", helm: "steady" } }), { trace: tr2 });
    const wr = (q) => Math.atan2(Math.sin(q), Math.cos(q)), errs = looks.filter((L) => L.contacts.length === 2 && tr2[Math.round(L.t * 30 / 6)]?.ships).map((L) => { const row = tr2[Math.round(L.t * 30 / 6)]; return row.ships.map((q, k) => wr(L.contacts[k].bearing - wr(Math.atan2(-(q.y - L.self.y), q.x - L.self.x) - L.self.heading))); });
    const mn = [0, 1].map((k) => errs.reduce((q, e) => q + e[k], 0) / errs.length), cv = errs.reduce((q, e) => q + (e[0] - mn[0]) * (e[1] - mn[1]), 0) / errs.length, sdv = [0, 1].map((k) => Math.sqrt(errs.reduce((q, e) => q + (e[k] - mn[k]) ** 2, 0) / errs.length)), corr = cv / sdv[0] / sdv[1];
    ok("!! EACH SHIP HAS ITS OWN SONAR LUCK: the sub's bearing errors on the two ships are uncorrelated (|r| under 0.3; on shared channels it was 0.97)", errs.length > 100 && Math.abs(corr) < 0.3, `${errs.length} looks hearing both, r ${corr.toFixed(3)}`);
    ok("!! THE ESCORT GUARDS: the hand tactician sinks a zigzagging freighter alone on 6 of 8 or more, escorted by a hunting corvette on at most 2 -- and is sunk itself on 3 or more", sunkF(alone) >= 6 && sunkF(guarded) <= 2 && lostSub(guarded) >= 3, `alone ${sunkF(alone)} of 8; escorted ${sunkF(guarded)} of 8, the sub lost on ${lostSub(guarded)}`);
}
console.log("6. THE HEDGEHOG (physics/mechanics/hedgehog.mjs: thrown ahead, contact-fused)");
{
    const EVK = await import("./subChargeEvasion.mjs"), HHm = await import("../physics/mechanics/hedgehog.mjs");
    const fly = (helm, knuckle, s, trace = null) => { const t = TA.makeTactician(); return D.duel({ tactics: knuckle ? EVK.withChargeEvasion(t) : t, pilot: AS.pilot() }, D.scenario(s, { cls: "corvette", helm }), trace ? { trace } : {}); };
    const hh = SEEDS.map((s) => fly("hedgehog", true, s)), hu = SEEDS.map((s) => fly("hunter", true, s)), lost = (rs) => rs.filter((q) => q.subFate === "sunk").length;
    ok("!! THE HEDGEHOG BEATS THE KNUCKLE: the corvette that throws ahead sinks the knuckling sub on 4 of 8 or more, where the hunter that only rolls charges sinks it on at most 1", lost(hh) >= 4 && lost(hu) <= 1, `hedgehog ${lost(hh)} of 8, hunter ${lost(hu)} of 8`);
    const all = [...hh, ...SEEDS.map((s) => fly("hedgehog", false, s))];
    const acc = all.every((q) => { const fromBlasts = q.events.filter((e) => e.type === "blast").reduce((a, e) => a + e.damage, 0), fromBombs = q.events.filter((e) => e.type === "bombHit").reduce((a, e) => a + e.damage, 0);
        return q.events.filter((e) => e.type === "bombHit").every((e) => e.damage === HHm.HEDGEHOG.damage) && Math.abs(q.taken - Math.min(100, fromBlasts + fromBombs)) < 1e-9; });
    const spaced = all.every((q) => { const t = q.events.filter((e) => e.type === "hedgehog").map((e) => e.tick); return t.length <= HHm.HEDGEHOG.salvos && t.every((v, i) => i === 0 || v - t[i - 1] >= Math.round(HHm.HEDGEHOG.reload / D.DT)); });
    ok("!! EVERY BOMB HIT DOES THE HEDGEHOG'S DAMAGE, the sub takes what the blasts and the bombs did, and a ship throws at most its salvos, a reload apart", acc && spaced && all.some((q) => q.bombHits > 0), `${all.reduce((a, q) => a + q.salvos, 0)} salvos, ${all.reduce((a, q) => a + q.bombHits, 0)} bomb hits over ${all.length} duels`);
    const gq = D.duel({ tactics: TA.makeTactician(), pilot: AS.pilot() }, D.scenario(2, { cls: "corvette", helm: "hedgehog" }), { helm: (o) => ({ heading: o.self.heading, speed: 2, hedgehog: true }) }), gt = gq.events.filter((e) => e.type === "hedgehog").map((e) => e.tick);
    ok("!! A HELM THAT ASKS FOR A SALVO AT EVERY LOOK GETS EXACTLY ITS SALVOS, a reload apart", gq.salvos === HHm.HEDGEHOG.salvos && gt.length === HHm.HEDGEHOG.salvos && gt.every((v, i) => i === 0 || v - gt[i - 1] >= Math.round(HHm.HEDGEHOG.reload / D.DT)), `${gq.salvos} salvos`);
    const trA = [], trB = []; fly("hedgehog", true, hh.findIndex((q) => q.salvos > 0) + 1, trA); fly("hunter", true, 1, trB);
    ok("!! THE TRACE CARRIES THE BOMBS ONLY IN A DUEL THAT THREW THEM (a duel without is traced as it always was)", trA.some((r) => r.bombs && r.bombs.length > 0) && trB.every((r) => !("bombs" in r)));
}
console.log("8. TWO ESCORTS (the screen ahead and astern)");
{
    const CAm = await import("./subConvoyAttack.mjs"), two = (s) => D.scenario(s, { cls: "freighter", helm: "zigzag", escorts: D.ESCORT_SCREEN.map((st) => ({ cls: "corvette", helm: "hunter", station: st })) });
    const sc = two(3), f = SH.forwardOf(sc.ship.heading), r = [-Math.sin(sc.ship.heading), -Math.cos(sc.ship.heading)], at = (e) => { const d = [e.pos[0] - sc.ship.pos[0], e.pos[1] - sc.ship.pos[1]]; return [d[0] * f[0] + d[1] * f[1], d[0] * r[0] + d[1] * r[1]]; };
    const [a0, a1] = sc.escorts.map(at), one = D.scenario(3, { cls: "freighter", helm: "zigzag", escort: { cls: "corvette", helm: "hunter" } });
    ok("!! TWO ESCORTS ON STATION: one 150 m ahead, one 150 m astern, both 150 m abeam on the sub's side; the first is where a lone escort would be", Math.abs(a0[0] - 150) < 1e-6 && Math.abs(a1[0] + 150) < 1e-6 && Math.abs(a0[1] - a1[1]) < 1e-6 && Math.abs(Math.abs(a0[1]) - 150) < 1e-6 && JSON.stringify(sc.escorts[0]) === JSON.stringify(one.escort), `${a0.map((v) => v.toFixed(0))} / ${a1.map((v) => v.toFixed(0))}`);
    const sides = SEEDS.map((s0) => { const c = two(s0), rr = [-Math.sin(c.ship.heading), -Math.cos(c.ship.heading)], ab = (e) => (e.pos[0] - c.ship.pos[0]) * rr[0] + (e.pos[1] - c.ship.pos[1]) * rr[1], subSide = -(c.ship.pos[0] * rr[0] + c.ship.pos[1] * rr[1]); return c.escorts.every((e) => Math.sign(ab(e)) === Math.sign(subSide)) ? Math.sign(subSide) : 0; });
    ok("!! ON EVERY SEED BOTH ESCORTS ARE ON THE SUB'S SIDE OF THE LANE (it is starboard on some seeds and port on others)", sides.every((v) => v !== 0) && sides.includes(1) && sides.includes(-1), sides.join(" "));
    const q = D.duel(side(), two(4));
    ok("!! THE DUEL SAILS THREE SHIPS: the target and two escorts (ids 3 and 4), each with its own events", q.ships.length === 3 && q.ships[1].id === 3 && q.ships[2].id === 4 && q.ships.slice(1).every((x) => x.role === "escort") && q.events.some((e) => e.type === "shipPing" && e.ship === 4), q.ships.map((x) => `${x.id} ${x.role}`).join(", "));
    const fly = (mk, scn) => SEEDS.map((s) => D.duel({ tactics: mk(), pilot: AS.pilot() }, scn(s))), dmg = (rs) => rs.reduce((x, r0) => x + (400 - r0.shipHp), 0) / rs.length;
    const r1 = fly(CAm.makeRaider, (s) => D.scenario(s, { cls: "freighter", helm: "zigzag", escort: { cls: "corvette", helm: "hunter" } })), r2 = fly(CAm.makeRaider, two);
    ok("!! TWO ESCORTS HOLD THE RAIDER TO LESS THAN HALF THE DAMAGE ONE DOES (two pingers: the contact farthest from the last ping is no longer the freighter)", dmg(r2) < dmg(r1) / 2, `${dmg(r1).toFixed(0)} hp a duel against one, ${dmg(r2).toFixed(0)} against two`);
}

console.log("7. THE STEPPER (createDuel: what a page that plays it live steps)");
{
    const sc = D.scenario(5, { cls: "freighter", helm: "zigzag", escort: { cls: "corvette", helm: "hedgehog" } }), trA = [], trB = [];
    const a = D.duel(side(), sc, { trace: trA }), d = D.createDuel(side(), sc, { trace: trB }); let n = 0, ticks = []; while (d.step()) { n++; if (n === 100) ticks.push(d.tick, d.events.length, d.sub.alive); } const b = d.result();
    ok("!! STEPPED BY HAND, THE DUEL IS duel()'S: the same result, events and trace; done once over; live state readable mid-duel (tick 100, the events so far)", JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(trA) === JSON.stringify(trB) && d.done && d.step() === false && ticks[0] === 100 && ticks[2] === true, `${b.ticks} ticks, ${b.events.length} events`);
}
// 2026-12-02 (definitionGates, the v4937 publish merge): "the same contract, the same four torpedoes and 10-second reload" as the boat duel, held to it, and the ids and the
// escort's station named by rows.
{
    const J = JSON.stringify;
    ok("THE BOAT DUEL'S CONTRACT: LOOK_EVERY, AMMO (4), RELOAD_TICKS (10 s), the sub's SUB_HP and the KILL_BONUS and SPEED_BONUS are brain/subDuel.mjs's own",
        D.LOOK_EVERY === BD.LOOK_EVERY && D.AMMO === BD.AMMO && D.AMMO === 4 && D.RELOAD_TICKS === BD.RELOAD_TICKS && Math.abs(D.RELOAD_TICKS * D.DT - 10) < 1e-9 && D.SUB_HP === BD.HP &&
        D.KILL_BONUS === BD.KILL_BONUS && D.SPEED_BONUS === BD.SPEED_BONUS);
    ok("SHIP_ID: the sub is 1 and the target ship 2, as the boat duel's second boat; an escort is SHIP_ID + 1", D.SHIP_ID === 2);
    const e = D.scenario(5, { cls: "freighter", helm: "zigzag", escort: { cls: "corvette", helm: "hedgehog" } }).escort;
    ok("ESCORT_STATION: an escort with no station keeps 150 m ahead and 150 m abeam, on the sub's side", J(D.ESCORT_STATION) === J([150, 150]) && J(e.station.map(Math.abs)) === J(D.ESCORT_STATION), J(e.station));
    ok("duelModel: the boat duel's sub model, built once and shared", BD.duelModel() === BD.duelModel() && typeof BD.duelModel() === "object");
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
// SABOTAGE LOG (2026-11-28, the convoy): 8 mutants. 4 RED at first -- the escort on the far side of the lane, the escort not a torpedo target, its events not named, its
// charges harmless; 4 GREEN -- the escort given no guide, a hit credited to the wrong ship, the two ships sharing sonar channels, the duel ending when the escort sank -- now
// red by the steady escort's row (it draws the torpedoes and is sunk, and the duel goes on), the guide row, and the sonar-luck row (r 0.011 apart, 0.97 shared).
// SABOTAGE LOG (2026-11-29, the hedgehog): 5 mutants. 4 RED at first -- the bombs harmless, no reload, the bombs always traced, the salvo never shown ready; UNLIMITED SALVOS
// was GREEN (no helm asked for more than four) -- now red by a greedy helm that asks at every look and must get exactly four.
// SABOTAGE LOG (2026-11-29, two escorts): 3 mutants. 2 RED at first -- only the first escort sailing, the screen's astern station put ahead; THE STATION'S SIDE IGNORED was
// GREEN (seed 3's sub is on the default side) -- now red by the row that checks the side on seeds 1-8, where it is starboard on some and port on others.
// SABOTAGE LOG (2026-12-05, the open station): 1 mutant, RED -- opts.openWhen's station left as given, not put on the sub's side (the open-station row).
