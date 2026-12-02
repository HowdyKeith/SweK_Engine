// WebGLEngine/physics/mechanics/kgun-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node physics/mechanics/kgun-selfcheck.mjs      (seconds; pure)
//
// THE SIDE-THROWN DEPTH CHARGE, HELD (physics/mechanics/kgun.mjs; Keith, 2026-11-30: "a side-throwing depth-charge launcher").
//   1  THE THROW   one depth charge `range` m abeam of the ship's centre: to STARBOARD, the side the heading grows toward (a ship turning right goes that way), or to port;
//                  on the surface, sinking, set to its depth as a rolled charge is (clamped); a side that is not +1 or -1 refused
//   2  THE DUEL    brain/subShipDuel.mjs: a ship's { kgun: { side, depth } } puts that charge in the water, while throws last, one each reload; it goes off as any charge
//                  does (the same blast and damage); the result counts the throws
//   3  THE HELM    brain/shipHelm.mjs: off by default (the hedgehog helm flies the same duel as before); with kgun, it throws to the side where the boat WILL BE when the
//                  charge goes off, only once it has a velocity for it
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import * as KG from "./kgun.mjs";
import * as DC from "./depthCharge.mjs";
import * as D from "../../brain/subShipDuel.mjs";
import * as HELM from "../../brain/shipHelm.mjs";
import * as AS from "../../brain/autopilotSub.mjs";
import * as TA from "../../brain/subTactics.mjs";
import * as SH from "./surfaceShip.mjs";
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("kgun-selfcheck -- the side-thrown depth charge\n");
const P = KG.KGUN;

console.log("1. THE THROW");
{
    const h = 0.7, pos = [10, -20], s = KG.throwCharge(pos, h, 1, 30, { id: 4, owner: 2 }), p = KG.throwCharge(pos, h, -1, 30);
    const f = SH.forwardOf(h), f2 = SH.forwardOf(h + 1e-4), right = [(f2[0] - f[0]) / 1e-4, (f2[1] - f[1]) / 1e-4];
    const dS = [s.pos[0] - pos[0], s.pos[1] - pos[1]], dP = [p.pos[0] - pos[0], p.pos[1] - pos[1]];
    ok("!! `range` M ABEAM: square to the heading, either side, on the surface", Math.abs(Math.hypot(...dS) - P.range) < 1e-9 && Math.abs(Math.hypot(...dP) - P.range) < 1e-9 && Math.abs(dS[0] * f[0] + dS[1] * f[1]) < 1e-9 && s.pos[2] === 0 && p.pos[2] === 0, dS.map((q) => q.toFixed(2)).join(", "));
    ok("!! STARBOARD IS THE SIDE THE HEADING GROWS TOWARD (a ship turning right swings its bow that way); port the other", dS[0] * right[0] + dS[1] * right[1] > 0 && dP[0] * right[0] + dP[1] * right[1] < 0);
    const r = DC.drop([0, 0], 30), deep = KG.throwCharge(pos, h, 1, 999), shallow = KG.throwCharge(pos, h, 1, 0);
    ok("!! A DEPTH CHARGE LIKE A ROLLED ONE: sinking, set to its depth (clamped as a rolled one is), the id and owner given", s.status === "sinking" && s.set === r.set && deep.set === DC.DEPTH_CHARGE.maxDepth && shallow.set === DC.DEPTH_CHARGE.minDepth && s.id === 4 && s.owner === 2);
    let threw = null; try { KG.throwCharge(pos, h, 0, 30); } catch (e) { threw = e.message; }
    ok("!! A SIDE THAT IS NOT +1 OR -1 IS REFUSED", threw !== null && /side/.test(threw));
}

console.log("2. THE DUEL");
{
    // a ship that throws to starboard at the first chance, then every tick: the throws are counted, the reload kept, the charges where the throws put them
    const sc = D.scenario(5, { cls: "corvette", helm: "steady" }), throws = [];
    const helm = (o) => { const out = { heading: o.self.heading, speed: 3, kgun: { side: 1, depth: 20 } }; throws.push({ t: o.t, x: o.self.x, y: o.self.y, h: o.self.heading, ready: o.self.kgunReady, left: o.self.kguns }); return out; };
    const r = D.duel({ tactics: TA.makeTactician(), pilot: AS.pilot() }, sc, { helm, seconds: 120 }), ev = r.events.filter((e) => e.type === "kgun");
    const gaps = ev.slice(1).map((e, i) => (e.tick - ev[i].tick) * D.DT), first = throws.find((x) => x.ready);
    ok("!! `throws` THROWS, ONE EACH RELOAD, then none; the result counts them; the ship is told what it has left", ev.length === P.throws && r.thrown === P.throws && gaps.every((g) => Math.abs(g - P.reload) < 1.5 * D.DT) && throws.at(-1).left === 0 && throws.at(-1).ready === false, `${ev.length} throws, gaps ${gaps.map((g) => g.toFixed(2)).join(" ")}`);
    const at = ev[0].at, want = KG.throwCharge([first.x, first.y], first.h, 1, 20).pos;
    ok("!! EACH CHARGE IS WHERE THE THROW PUTS IT (range abeam of the ship at that tick), set as asked; each goes off as a charge does", Math.hypot(at[0] - want[0], at[1] - want[1]) < 1e-6 && ev.every((e) => e.side === 1 && e.set === 20) && r.events.filter((e) => e.type === "blast").length >= P.throws - 1, `${at.map((q) => q.toFixed(1))} against ${want.map((q) => q.toFixed(1))}`);
    // the same blast: a charge thrown onto a sub that sits still at its set depth does a charge's full damage
    const subAt = [100, 60, -30], shipH = 0.3, shipPos = [subAt[0] - KG.starboardOf(shipH)[0] * P.range, subAt[1] - KG.starboardOf(shipH)[1] * P.range], c = KG.throwCharge(shipPos, shipH, 1, 30);
    let ch = c, det = null; for (let k = 0; k < 100000 && !det; k++) { const st = DC.stepCharge(ch, { dt: D.DT, floor: 200 }); ch = st.charge; det = st.detonation; }
    const dist = Math.hypot(det.pos[0] - subAt[0], det.pos[1] - subAt[1], det.pos[2] - subAt[2]);
    ok("!! THROWN ONTO A BOAT range ABEAM AT ITS SET DEPTH, it goes off on the boat, for a depth charge's full damage", dist < 1e-6 && DC.damageAt(dist) === DC.DEPTH_CHARGE.fullDamage, `${dist.toExponential(1)} m, ${DC.damageAt(dist)} hp`);
}

console.log("3. THE HELM");
{
    const fly = (opts, seed = 2304) => { const sc = D.scenario(seed, { cls: "corvette", helm: "hedgehog" }); return D.duel({ tactics: TA.makeTactician(), pilot: AS.pilot() }, sc, { helm: HELM.makeHelm("hedgehog", { base: sc.ship.heading, ...opts }) }); };
    const a = fly({}), b = fly({ kgun: false });
    ok("!! OFF BY DEFAULT: the hedgehog helm throws nothing, and flies the duel it flew before (event for event the same as kgun: false)", a.thrown === 0 && JSON.stringify(a.events) === JSON.stringify(b.events) && HELM.HELM_DEFAULTS.kgun === false);
    // with it: the side is the side the boat will be on -- a helm fed a datum moving at a steady velocity, abeam at its predicted point
    const h = HELM.makeHelm("hedgehog", { base: 0, kgun: true, kgRange: 60, kgWindow: 10, kgAlong: 10 }), self = (t) => ({ x: 0, y: 0, heading: 0, speed: 0, maxSpeed: 5, length: 0, ready: false, charges: 0, salvoReady: false, salvos: 0, kgunReady: true, kguns: 8 });
    // the boat 60 m to one side at 25 m (a charge sinks 10 s to it), moving +x at 3 m/s: seen at t = 0 at x = -48 (abaft the beam), at t = 6 at x = -30 -- and in 10 s
    // more it will be at x = 0, abeam: the helm throws then, to the boat's side; on the first fix it has no velocity and holds
    const echo = (t, side) => { const bx = -48 + 3 * t, by = side * 60, range = Math.hypot(bx, by, 25 - HELM.SONAR_DEPTH); return { bearing: Math.atan2(-by, bx), elevation: -Math.asin((25 - HELM.SONAR_DEPTH) / range), range }; };
    const outs = []; for (const t of [0, 6]) outs.push(h({ t, self: self(t), echoes: [echo(t, -1)], contacts: [] }));
    const h2 = HELM.makeHelm("hedgehog", { base: 0, kgun: true, kgRange: 60, kgWindow: 10, kgAlong: 10 }), outs2 = []; for (const t of [0, 6]) outs2.push(h2({ t, self: self(t), echoes: [echo(t, 1)], contacts: [] }));
    ok("!! WITH kgun: NOTHING ON THE FIRST FIX (no velocity yet); on the second, the boat's predicted point abeam, a throw TO ITS SIDE at its depth",
        !outs[0].kgun && outs[1].kgun && outs2[1].kgun && outs[1].kgun.side === 1 && outs2[1].kgun.side === -1 && Math.abs(outs[1].kgun.depth - 25) < 0.5, JSON.stringify([outs[1].kgun, outs2[1].kgun]));
    // (added when their mutants came back green) the boat at y = -60 is to STARBOARD of a ship heading 0 (starboard is [-sin 0, -cos 0] = [0, -1]): the throw goes +1,
    // checked above; and a boat ABEAM AT ITS FIRST FIX is not thrown at -- with no velocity yet, the helm cannot say where it will be
    const h3 = HELM.makeHelm("hedgehog", { base: 0, kgun: true, kgRange: 60, kgWindow: 10, kgAlong: 10 }), abeam = (() => { const range = Math.hypot(0, 60, 25 - HELM.SONAR_DEPTH); return { bearing: Math.atan2(60, 0), elevation: -Math.asin((25 - HELM.SONAR_DEPTH) / range), range }; })();
    const first = h3({ t: 0, self: self(0), echoes: [abeam], contacts: [] });
    ok("!! A BOAT ABEAM ON THE FIRST FIX IS NOT THROWN AT (no velocity yet); the boat at y = -60, to starboard, gets a starboard throw", !first.kgun && KG.starboardOf(0)[1] === -1, JSON.stringify(first.kgun || null));
}
// 2026-12-02 (definitionGates, the v4937 publish merge): exports the duel, the page and the studies read, each named by a row that holds it.
{
    const J = JSON.stringify;
    const L = KG.reportLines();
    ok("reportLines: one line, KGUN's numbers -- 60 m abeam, 8 throws, 8 s apart", L.length === 1 && L[0] === "[kgun] a depth charge thrown 60 m abeam, to either side; 8 throws, 8 s apart", L[0]);
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-11-30): 14 mutants of kgun.mjs, the duel and the helm. 12 RED at first:
//   - starboard flipped;
//   - thrown ahead;
//   - half the range;
//   - any side accepted;
//   - no reload;
//   - the throws never running out;
//   - the throws not counted;
//   - kgunReady always;
//   - the charge never in the water;
//   - on by default;
//   - no prediction;
//   - the depth ignored.
// THROWING BEFORE A VELOCITY was GREEN: the test's first fix was not abeam, so no throw would come anyway. THE SIDE REVERSED was GREEN: the row asked only that the two
// sides differ. Both are now red, by a row with a boat abeam on its first fix and by wanting starboard for the boat to starboard.
