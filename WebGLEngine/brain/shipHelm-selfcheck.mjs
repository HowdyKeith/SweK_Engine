// WebGLEngine/brain/shipHelm-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/shipHelm-selfcheck.mjs      (instant; pure)
//
// THE SHIP'S SEAT, HELD (brain/shipHelm.mjs; Keith, 2026-11-28: "Could the ships have ai brain seats like the subs do?"). The seat's contract -- obs in, { heading, speed } out --
// and its three hand-written occupants:
//   steady   its base course at cruise (60% of top), whatever it hears
//   zigzag   legs of 60 s, 0.6 rad either side of the base course, at cruise
//   evade    zigzag until a torpedo is heard; then the torpedo put astern (its heading plus the torpedo's bearing plus pi) at full speed for 60 s; then back to zigzag
//   hunter   (2026-11-28) the evader's torpedo rule; a datum from each echo, run over at full speed, a charge set to its depth whenever within 40 m and ready; a passive
//            contact steered onto at cruise with pings; a datum older than 40 s forgotten
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import * as SH from "../physics/mechanics/surfaceShip.mjs";
import * as H from "./shipHelm.mjs";
import * as KG from "../physics/mechanics/kgun.mjs";
import * as HH from "../physics/mechanics/hedgehog.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const near = (a, b) => Math.abs(a - b) < 1e-9;
const wrap = (a) => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };
console.log("shipHelm-selfcheck -- the ship's helm seat\n");
const self = (t, heading = 0.3) => ({ x: 0, y: 0, heading, speed: 3, hp: 300, cls: "destroyer", maxSpeed: 6 });
const torp = [{ kind: "torpedo", bearing: 0.5, snr: 20 }], boat = [{ kind: "boat", bearing: -0.4, snr: 15 }];

const st = H.makeHelm("steady", { base: 1.1 });
ok("!! STEADY: its base course at cruise, whatever it hears", [[0, []], [200, torp], [400, boat]].every(([t, c]) => { const o = st({ t, self: self(t), contacts: c }); return near(o.heading, 1.1) && near(o.speed, 3.6); }));
const zz = H.makeHelm("zigzag", { base: 0 }), legs = [0, 59, 60, 119, 120].map((t) => zz({ t, self: self(t), contacts: torp }).heading);
ok("!! ZIGZAG: legs of 60 s, 0.6 rad either side of the base course, at cruise (and a torpedo changes nothing)", near(legs[0], 0.6) && near(legs[1], 0.6) && near(legs[2], -0.6) && near(legs[3], -0.6) && near(legs[4], 0.6) && near(zz({ t: 5, self: self(5), contacts: [] }).speed, 3.6), legs.map((v) => v.toFixed(2)).join(", "));
const ev = H.makeHelm("evade", { base: 0 }), before = ev({ t: 10, self: self(10), contacts: boat }), at = ev({ t: 20, self: self(20, 0.3), contacts: torp }), still = ev({ t: 70, self: self(70, 2), contacts: [] }), after = ev({ t: 81, self: self(81, 2), contacts: [] });
ok("!! EVADE: zigzag while it hears no torpedo (a boat is not one)", near(before.heading, 0.6) && near(before.speed, 3.6));
ok("!! ON A TORPEDO: the torpedo put astern -- its heading plus the bearing plus pi -- at full speed, held 60 s even when it is heard no more; then zigzag again", near(at.heading, wrap(0.3 + 0.5 + Math.PI)) && near(at.speed, 6) && near(still.heading, at.heading) && near(still.speed, 6) && near(after.heading, -0.6) && near(after.speed, 3.6), `${at.heading.toFixed(3)} at ${at.speed}; at 70 s ${still.heading.toFixed(3)}; at 81 s ${after.heading.toFixed(3)}`);
let refused = false; try { H.makeHelm("ram"); } catch { refused = true; }
ok("!! an unknown helm is refused; the seat lists its five (the hedgehog added 2026-11-29)", refused && H.HELMS.join() === "steady,zigzag,evade,hunter,hedgehog");
{   // THE HEDGEHOG HELM (2026-11-29): the hunter, and it throws its salvo when the datum lies HEDGEHOG_RANGE (200 m) ahead within hhWindow (20 m along, 12 across)
    const self0 = (o = {}) => ({ x: 0, y: 0, heading: 0, speed: 3, hp: 220, cls: "corvette", maxSpeed: 5.2, length: 80, charges: 20, ready: true, salvos: 4, salvoReady: true, ...o });
    const echo = (dx, dy, depth = 30) => { const h = Math.hypot(dx, dy); return { bearing: Math.atan2(-dy, dx), elevation: -Math.atan2(depth - H.SONAR_DEPTH, h), range: Math.hypot(h, depth - H.SONAR_DEPTH) }; };
    const at = (dx, dy, o) => H.makeHelm("hedgehog", { base: 0 })({ t: 0, self: self0(o), contacts: [], echoes: [echo(dx, dy)] });
    const on = at(200, 0), short = at(120, 0), wide = at(200, 30), spent = at(200, 0, { salvoReady: false }), hunter = H.makeHelm("hunter", { base: 0 })({ t: 0, self: self0(), contacts: [], echoes: [echo(200, 0)] });
    ok("!! THE HEDGEHOG HELM THROWS WHEN THE DATUM IS 200 m AHEAD -- not at 120 m, not 30 m off the track, not with no salvo ready; the plain hunter never throws; and it runs at the datum as the hunter does", on.hedgehog === true && !short.hedgehog && !wide.hedgehog && !spent.hedgehog && !hunter.hedgehog && Math.abs(on.heading - hunter.heading) < 1e-12 && on.speed === hunter.speed, `${!!on.hedgehog} ${!!short.hedgehog} ${!!wide.hedgehog} ${!!spent.hedgehog} ${!!hunter.hedgehog}`);
}

// HUNTER (2026-11-28): the datum from an echo, the run over it, the pattern, the pings, and the torpedo rule first
const hs = (t, o = {}) => ({ x: 0, y: 0, heading: 0, speed: 3, hp: 300, cls: "destroyer", maxSpeed: 6, charges: 20, ready: true, ...o });
{
    // an echo dead ahead, 100 m off, 0.3 rad down: the boat is 95.5 m ahead along +x and 3 + 29.6 m down
    const d = H.datumOf(hs(0), { bearing: 0, elevation: -0.3, range: 100 });
    ok("!! THE DATUM: an echo's bearing, elevation and range from the hull sonar (3 m down) give the boat's place and depth", near(d.x, 100 * Math.cos(0.3)) && near(d.y, 0) && near(d.depth, 3 + 100 * Math.sin(0.3)), JSON.stringify(d));
    const d2 = H.datumOf(hs(0, { heading: 0.5 }), { bearing: Math.PI / 2 - 0.5, elevation: 0, range: 50 });
    ok("!! ...in the arena's convention: a bearing a quarter turn to starboard of north-of-x lands at -y", near(d2.x, 50 * Math.cos(Math.PI / 2)) && near(d2.y, -50), JSON.stringify(d2));
    const hu = H.makeHelm("hunter", { base: 0 });
    const far = hu({ t: 0, self: hs(0), contacts: [], echoes: [{ bearing: 0.4, elevation: -0.2, range: 300 }] });
    ok("!! A FRESH ECHO: it turns onto the datum at full speed, pinging, and drops nothing while the datum is far", near(far.heading, 0.4) && near(far.speed, 6) && far.ping === true && far.drop === undefined, JSON.stringify(far));
    const over = hu({ t: 2, self: hs(2, { x: 300 * Math.cos(0.2) * Math.cos(0.4) - 20, y: -300 * Math.cos(0.2) * Math.sin(0.4) }), contacts: [], echoes: [] });
    ok("!! OVER THE DATUM (within 40 m) WITH A CHARGE READY: it drops one set to the datum's depth; the ping waits its 6 s", Number.isFinite(over.drop) && near(over.drop, 3 + 300 * Math.sin(0.2)) && over.ping === false, JSON.stringify(over));
    const notReady = hu({ t: 3, self: hs(3, { x: over.heading * 0 + 300 * Math.cos(0.2) * Math.cos(0.4) - 20, y: -300 * Math.cos(0.2) * Math.sin(0.4), ready: false }), contacts: [], echoes: [] });
    ok("!! ...and none when no charge is ready", notReady.drop === undefined);
    const forgot = hu({ t: 60, self: hs(60), contacts: [], echoes: [] });
    ok("!! A DATUM 40 s OLD IS FORGOTTEN: back to the zigzag", near(forgot.heading, -0.6) && forgot.drop === undefined, JSON.stringify(forgot));
    const h2 = H.makeHelm("hunter", { base: 0 }), pas = h2({ t: 0, self: hs(0, { heading: 0.2 }), contacts: [{ kind: "boat", bearing: -0.5, snr: 12 }], echoes: [] });
    ok("!! A PASSIVE CONTACT ONLY: onto its bearing at cruise, pinging for a range", near(pas.heading, -0.3) && near(pas.speed, 3.6) && pas.ping === true);
    const h3 = H.makeHelm("hunter", { base: 0 }), tp = h3({ t: 0, self: hs(0, { heading: 0.3 }), contacts: torp, echoes: [{ bearing: 0, elevation: -0.2, range: 30 }] });
    ok("!! A TORPEDO FIRST: the hunter combs it like the evader, even with a datum under it", near(tp.heading, wrap(0.3 + 0.5 + Math.PI)) && near(tp.speed, 6) && tp.drop === undefined);
    // (2026-11-28) THE STERN, THE RUN, THE COMB. A 100 m hull heading 0 (forward +x): its stern is 50 m abaft its centre
    const echoAt = (dx, dy, depth = 30) => { const h = Math.hypot(dx, dy); return { bearing: Math.atan2(-dy, dx), elevation: -Math.atan2(depth - H.SONAR_DEPTH, h), range: Math.hypot(h, depth - H.SONAR_DEPTH) }; };
    const L = { length: 100 }, hA = H.makeHelm("hunter", { base: 0 }), ahead = hA({ t: 0, self: hs(0, L), contacts: [], echoes: [echoAt(30, 0)] });
    const hB = H.makeHelm("hunter", { base: 0 }), astern = hB({ t: 0, self: hs(0, L), contacts: [], echoes: [echoAt(-45, 0)] });
    const hN = H.makeHelm("hunter", { base: 0 }), noLen = hN({ t: 0, self: hs(0), contacts: [], echoes: [echoAt(30, 0)] });
    ok("!! THE CHARGES ROLL OFF THE STERN: a datum 30 m ahead of a 100 m hull's centre (80 from its stern) gets no charge; one 45 m abaft the centre (5 from the stern) does; a helm told no length drops from the centre", ahead.drop === undefined && Number.isFinite(astern.drop) && Math.abs(astern.drop - 30) < 1e-9 && Number.isFinite(noLen.drop), `${ahead.drop} / ${astern.drop} / ${noLen.drop}`);
    const hR = H.makeHelm("hunter", { base: 0 }), r0 = hR({ t: 0, self: hs(0, { ...L, x: -100, y: 0 }), contacts: [], echoes: [echoAt(100, -15)] });
    const r1 = hR({ t: 1, self: hs(1, { ...L, x: -10, y: 0, heading: r0.heading }), contacts: [], echoes: [] }), chase = Math.atan2(-(-15 - 0), 0 - -10);
    const r2 = hR({ t: 2, self: hs(2, { ...L, x: 120, y: 0, heading: r0.heading }), contacts: [], echoes: [] });
    ok("!! THE ATTACK RUN: within runIn + half a hull of the datum the heading is LOCKED -- 10 m short of it, where its bearing has swung far round, the helm holds the run's heading; once the datum is dropRadius abaft the stern it steers for it again", near(r1.heading, r0.heading) && Math.abs(wrap(chase - r0.heading)) > 0.5 && Math.abs(wrap(r2.heading - r0.heading)) > 2, `${r0.heading.toFixed(3)} held ${r1.heading.toFixed(3)} (the bearing ${chase.toFixed(3)}), after ${r2.heading.toFixed(3)}`);
    const hC = H.makeHelm("hunter", { base: 0 }), eC = H.makeHelm("evade", { base: 0 }); hC({ t: 0, self: hs(0), contacts: torp, echoes: [] }); eC({ t: 0, self: hs(0), contacts: torp });
    const c29 = hC({ t: 29, self: hs(29, { heading: 2 }), contacts: [], echoes: [] }), c31 = hC({ t: 31, self: hs(31, { heading: 2 }), contacts: [], echoes: [] }), e31 = eC({ t: 31, self: self(31, 2), contacts: [] });
    ok("!! THE HUNTER COMBS A TORPEDO FOR 30 s (huntEvadeTime), the evader for 60", near(c29.heading, wrap(0 + 0.5 + Math.PI)) && !near(c31.heading, wrap(0.5 + Math.PI)) && near(e31.heading, wrap(0.5 + Math.PI)), `${c29.heading.toFixed(3)} / ${c31.heading.toFixed(3)} / evade ${e31.heading.toFixed(3)}`);
    const h4 = H.makeHelm("hunter", { base: 0 }), pings = []; for (let t = 0; t <= 60; t += 0.5) if (h4({ t, self: hs(t), contacts: [], echoes: [] }).ping === true) pings.push(t);
    const others = ["steady", "zigzag", "evade"].every((k) => { const h = H.makeHelm(k, { base: 0 }); for (let t = 0; t <= 60; t += 0.5) if (h({ t, self: hs(t), contacts: t > 20 ? torp : [], echoes: [] }).ping) return false; return true; });
    ok("!! AN ACTIVE SEARCH: the hunter pings every pingEvery (6) s -- at 0, 6, 12 ... 60 and never between; no other helm ever pings", JSON.stringify(pings) === JSON.stringify([0, 6, 12, 18, 24, 30, 36, 42, 48, 54, 60]) && others, pings.join(" "));
}
console.log("4. STATION-KEEPING (the convoy's escort)");
{
    // a guide steady at 1.8 m/s heading 0.4; an escort started 763 m off its station, flown 500 s by stationOf (it closes at some 3.4 m/s, then on the gain's exponential) through physics/mechanics/surfaceShip.mjs
    const g0 = { x: 0, y: 0, heading: 0.4, speed: 1.8 }, st = [150, 150];
    let guide = SH.createShip({ cls: "freighter", pos: [0, 0], heading: 0.4, speed: 1.8 }), esc = SH.createShip({ cls: "corvette", pos: [-500, 300], heading: 2, speed: 2 });
    const pointOf = (gd) => { const f = [Math.cos(gd.heading), -Math.sin(gd.heading)], r = [-Math.sin(gd.heading), -Math.cos(gd.heading)]; return [gd.pos[0] + f[0] * st[0] + r[0] * st[1], gd.pos[1] + f[1] * st[0] + r[1] * st[1]]; };
    let worstLate = 0, cmd = null;
    for (let i = 0; i < 500 * 30; i++) {
        if (i % 15 === 0) { const o = H.stationOf({ x: esc.pos[0], y: esc.pos[1], heading: esc.heading, speed: esc.speed, maxSpeed: SH.SHIP_CLASSES.corvette.maxSpeed }, { x: guide.pos[0], y: guide.pos[1], heading: guide.heading, speed: guide.speed }, st); cmd = o; }
        guide = SH.stepShip(guide, { heading: 0.4, speed: 1.8 }); esc = SH.stepShip(esc, cmd);
        if (i > 400 * 30) { const p = pointOf(guide); worstLate = Math.max(worstLate, Math.hypot(esc.pos[0] - p[0], esc.pos[1] - p[1])); }
    }
    ok("!! AN ESCORT 763 m OFF ITS STATION REACHES IT AND HOLDS IT: over the last 100 s of 500 never more than STATION_SLACK (40 m) from the point 150 m ahead and 150 m to starboard of its guide", worstLate <= H.STATION_SLACK, `worst ${worstLate.toFixed(1)} m`);
    const far = H.stationOf({ x: 0, y: 0, maxSpeed: 5 }, g0, st), on = (() => { const f = [Math.cos(0.4), -Math.sin(0.4)], r = [-Math.sin(0.4), -Math.cos(0.4)]; return H.stationOf({ x: f[0] * 150 + r[0] * 150 + f[0] * 20, y: f[1] * 150 + r[1] * 150 + f[1] * 20, maxSpeed: 5 }, g0, st); })();
    ok("!! FAR OFF IT STEERS FOR THE POINT, faster than the guide; ON STATION (20 m ahead of the point) it takes the guide's heading, a little slower", Math.abs(far.speed - Math.min(5, 1.8 + H.STATION_GAIN * 212.13)) < 0.01 && near(on.heading, 0.4) && on.speed < 1.8 && on.speed > 1.2, `far ${far.speed.toFixed(2)} m/s, on station ${on.heading.toFixed(3)} rad ${on.speed.toFixed(2)} m/s`);
    const hS = H.makeHelm("hunter", { base: 0, station: st }), idle = hS({ t: 0, self: { ...hs(0), x: 0, y: 0 }, contacts: [], echoes: [], guide: g0 }), hZ = H.makeHelm("hunter", { base: 0 }), zig = hZ({ t: 0, self: hs(0), contacts: [], echoes: [], guide: g0 });
    ok("!! A HUNTER GIVEN A STATION AND A GUIDE KEEPS STATION WHEN IT HAS NOTHING TO HUNT (still pinging); without a station it zigzags as before", near(idle.heading, far.heading) && idle.ping === true && near(zig.heading, 0.6), `${idle.heading.toFixed(3)} / ${zig.heading.toFixed(3)}`);
    // THE STATION NOW (2026-12-05, opt-in openWhen): the NEWEST of its mates' fixes decides -- within `within` of the guide, the open station; otherwise, or with none, or without openWhen, its own
    const OW = { station: [200, 100], openWhen: { within: 300, station: [200, 150] } }, fx = (x, y, t) => ({ x, y, t }), gd = { x: 1000, y: 1000 };
    const sN = (P, fixes) => JSON.stringify(H.stationNow(P, { guide: gd, mateFixes: fixes }));
    ok("!! THE STATION NOW: the newest mate fix within openWhen.within (300 m) of the guide opens the station out (299 m: 150 m off); beyond it (301 m), an older near fix, no fixes, no guide or no openWhen: its own (100 m off)",
        sN(OW, [fx(1299, 1000, 5)]) === "[200,150]" && sN(OW, [fx(1301, 1000, 5)]) === "[200,100]" && sN(OW, [fx(1000, 1000, 1), fx(1400, 1000, 9)]) === "[200,100]" && sN(OW, [fx(1400, 1000, 1), fx(1000, 1000, 9)]) === "[200,150]"
        && sN(OW, []) === "[200,100]" && JSON.stringify(H.stationNow(OW, { mateFixes: [fx(1000, 1000, 1)] })) === "[200,100]" && sN({ station: [200, 100] }, [fx(1000, 1000, 1)]) === "[200,100]");
    // and the helm steers for it: a hedgehog escort with nothing to hunt, its mates' fix near the guide, heads where stationOf sends it for the open station
    const hO = H.makeHelm("hedgehog", { base: 0, ...OW }), sf = { ...hs(0), x: 0, y: 0, maxSpeed: 5 }, g1 = { ...g0, x: 0, y: 400 };
    const opened = hO({ t: 0, self: sf, contacts: [], echoes: [], guide: g1, mateFixes: [fx(0, 450, 0)] }), shut = H.makeHelm("hedgehog", { base: 0, ...OW })({ t: 0, self: sf, contacts: [], echoes: [], guide: g1, mateFixes: [fx(0, 900, 0)] });
    ok("!! THE HELM KEEPS THE STATION NOW: the boat near the guide, it steers for the open station; far off, for its own", near(opened.heading, H.stationOf(sf, g1, [200, 150]).heading) && near(shut.heading, H.stationOf(sf, g1, [200, 100]).heading) && !near(opened.heading, shut.heading),
        `${opened.heading.toFixed(3)} / ${shut.heading.toFixed(3)}`);
    // HOLDING OPEN (2026-12-05, openWhen.hold): with a boat to hunt -- heard passively, or an echo's datum -- the holding helm steers for the open station while it is
    // the station now; without hold it hunts (the bearing; the datum); with hold but the boat far from the guide it hunts too
    const HO = { station: [200, 100], openWhen: { within: 300, station: [200, 150], hold: true } }, nearF = [fx(0, 450, 0)], farF = [fx(0, 900, 0)], boat = [{ kind: "boat", bearing: 1.2, snr: 20 }], echo = [{ bearing: -0.9, range: 300, elevation: 0.05 }];
    const at = (P, o) => H.makeHelm("hedgehog", { base: 0, ...P })({ t: 0, self: sf, guide: g1, contacts: [], echoes: [], ...o }), want = H.stationOf(sf, g1, [200, 150]);
    const hb = at(HO, { contacts: boat, mateFixes: nearF }), pb = at(OW, { contacts: boat, mateFixes: nearF }), fb = at(HO, { contacts: boat, mateFixes: farF });
    const he = at(HO, { echoes: echo, mateFixes: nearF }), pe = at(OW, { echoes: echo, mateFixes: nearF });
    ok("!! HOLDING OPEN: a boat heard or an echo's datum, the boat near the guide -- the holding helm steers for the open station (still pinging); without hold it hunts; the boat far off, it hunts",
        near(hb.heading, want.heading) && hb.ping === true && near(pb.heading, sf.heading + 1.2) && near(fb.heading, sf.heading + 1.2) && !near(pb.heading, want.heading)
        && near(he.heading, want.heading) && !near(pe.heading, want.heading), `${hb.heading.toFixed(3)} ${pb.heading.toFixed(3)} ${fb.heading.toFixed(3)} ${he.heading.toFixed(3)} ${pe.heading.toFixed(3)} want ${want.heading.toFixed(3)}`);
}
// 2026-12-02 (definitionGates, the v4937 publish merge): exports the duel, the page and the studies read, each named by a row that holds it.
{
    const J = JSON.stringify;
    ok("HELM_DEFAULTS: the K-gun off by default, thrown KGUN_RANGE (60 m, physics/mechanics/kgun.mjs's KGUN.range) abeam; the hedgehog lands HEDGEHOG_RANGE (HEDGEHOG.range) ahead",
        H.HELM_DEFAULTS.kgun === false && H.HELM_DEFAULTS.kgRange === H.KGUN_RANGE && H.KGUN_RANGE === KG.KGUN.range && H.HEDGEHOG_RANGE === HH.HEDGEHOG.range);
    const P2 = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "subShipCoTrained2.json"), "utf8")).pairs;
    ok("HEDGEHOG_CREDITED: the second co-training's round-4 ship, number for number (the page's hard ship)", J(Object.keys(H.HEDGEHOG_CREDITED)) === J(Object.keys(P2[4].ship).filter((k) => k in H.HEDGEHOG_CREDITED)) &&
        Object.keys(H.HEDGEHOG_CREDITED).every((k) => H.HEDGEHOG_CREDITED[k] === P2[4].ship[k]) && Object.keys(H.HEDGEHOG_CREDITED).length === 6);
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-11-28): 4 mutants. ALL 4 RED -- evade turning toward the torpedo, evade not held, at cruise, zigzag legs that never alternate.
// SABOTAGE LOG (2026-11-28, the hunter): 8 mutants. 7 RED at first -- never drops, drops when not ready, the datum's depth or y sign flipped, a datum never forgotten, torpedoes
// ignored, drops at any range; a hunter that NEVER PINGS (after its first) was GREEN, the passive-contact row seeing only the ping at t = 0 -- now red by the active-search row.
// SABOTAGE LOG (2026-11-28, the stern, the run, the comb): 5 mutants. ALL 5 RED -- dropping from the centre, no run lock, a run never released, the hunter combing 60 s, the
// stern put ahead of the centre.
// SABOTAGE LOG (2026-11-28, station-keeping): 2 mutants, BOTH RED -- the station put to port, a hunter ignoring its station.
// SABOTAGE LOG (2026-11-29, the hedgehog helm): 4 mutants. ALL 4 RED -- throwing at any range, ignoring whether a salvo is ready, the hedgehog not a hunter, the across-track
// window ignored.
// SABOTAGE LOG (2026-12-05, the station now): 4 mutants, ALL 4 RED -- stationNow never opening, reading the oldest fix not the newest, a stricter range (< within - 2),
// the helm steering for its own station whatever stationNow says.
// SABOTAGE LOG (2026-12-05, holding open): 5 mutants, ALL 5 RED -- never holding, holding whatever the station now, not holding on a datum, not on a boat heard,
// holding without openWhen.hold.
