// WebGLEngine/physics/mechanics/depthCharge-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node physics/mechanics/depthCharge-selfcheck.mjs      (a second; pure)
//
// THE DEPTH CHARGE, HELD (physics/mechanics/depthCharge.mjs; Keith, 2026-11-28: "Depth charges for the ship").
//   1  THE BLAST     full damage within fullRadius, falling LINEARLY to nothing at damageRadius, never more than full, never negative; nothing for a bad distance
//   2  THE DROP      on the surface where it is rolled, its set depth clamped to minDepth .. maxDepth, frozen
//   3  THE SINK      straight down at sinkRate; it goes off AT its set depth (the tick it gets there, not later), or at the seabed if that is shallower; once gone off it stays
//   4  THE SCALE     two close ones sink a boat of 100 hit points, one does not
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import * as DC from "./depthCharge.mjs";
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("depthCharge-selfcheck -- the surface ship's weapon\n");
const P = DC.DEPTH_CHARGE;

console.log("1. THE BLAST");
{
    const full = [0, 1, 4.99, 5].every((d) => DC.damageAt(d) === P.fullDamage);
    ok("!! FULL DAMAGE WITHIN fullRadius (0 to 5 m)", full, `${P.fullDamage} hp`);
    const mid = DC.damageAt(15), q = DC.damageAt(10);
    ok("!! LINEAR BETWEEN: half at the midpoint of 5 and 25 m, three quarters at 10 m", Math.abs(mid - P.fullDamage / 2) < 1e-9 && Math.abs(q - P.fullDamage * 0.75) < 1e-9, `15 m ${mid}, 10 m ${q}`);
    ok("!! NOTHING AT 25 m OR MORE, and nothing for a bad distance (negative, NaN)", [25, 25.01, 100, 1e9].every((d) => DC.damageAt(d) === 0) && DC.damageAt(-1) === 0 && DC.damageAt(NaN) === 0 && DC.damageAt(24.99) > 0);
    let mono = true, prev = Infinity; for (let d = 0; d <= 30; d += 0.25) { const v = DC.damageAt(d); if (v > prev + 1e-12 || v < 0 || v > P.fullDamage) mono = false; prev = v; }
    ok("!! NEVER RISES WITH DISTANCE, never negative, never more than full", mono);
}

console.log("2. THE DROP");
{
    const c = DC.drop([12, -7], 30, { id: 3, owner: 2 });
    ok("!! ON THE SURFACE WHERE IT IS ROLLED, set to its depth, sinking, frozen", c.pos[0] === 12 && c.pos[1] === -7 && c.pos[2] === 0 && c.set === 30 && c.status === "sinking" && c.id === 3 && c.owner === 2 && Object.isFrozen(c) && Object.isFrozen(c.pos));
    ok("!! THE SET DEPTH IS CLAMPED to 5 .. 120 m", DC.drop([0, 0], 1).set === P.minDepth && DC.drop([0, 0], -40).set === P.minDepth && DC.drop([0, 0], 500).set === P.maxDepth);
}

console.log("3. THE SINK");
{
    const dt = 1 / 30; let c = DC.drop([0, 0], 30), det = null, ticks = 0, straight = true, rateOk = true;
    while (!det && ticks < 10000) { const z0 = c.pos[2]; const r = DC.stepCharge(c, { dt, floor: 200 }); c = r.charge; det = r.detonation; ticks++; if (c.pos[0] !== 0 || c.pos[1] !== 0) straight = false; if (!det && Math.abs(z0 - c.pos[2] - P.sinkRate * dt) > 1e-9) rateOk = false; }
    const want = Math.ceil(30 / (P.sinkRate * dt) - 1e-9);
    ok("!! STRAIGHT DOWN AT sinkRate (2.5 m/s), every tick", straight && rateOk);
    ok("!! IT GOES OFF AT ITS SET DEPTH, on the tick it reaches it (30 m at 2.5 m/s: 12 s)", det && det.pos[2] === -30 && Math.abs(ticks - want) <= 1 && c.status === "detonated", `${ticks} ticks (${(ticks * dt).toFixed(2)} s)`);
    const again = DC.stepCharge(c, { dt });
    ok("!! ONCE GONE OFF IT STAYS: no second detonation, no motion", again.detonation === null && again.charge === c);
    let f = DC.drop([5, 5], 80), fd = null; for (let i = 0; i < 10000 && !fd; i++) { const r = DC.stepCharge(f, { dt, floor: 40 }); f = r.charge; fd = r.detonation; }
    ok("!! OR AT THE SEABED, if that is shallower than its setting", fd && fd.pos[2] === -40 && fd.pos[0] === 5);
}

console.log("4. THE SCALE");
{
    const one = DC.damageAt(4), two = 2 * DC.damageAt(4);
    ok("!! TWO CLOSE ONES SINK A BOAT OF 100 hp, one does not", one < 100 && two >= 100, `${one} / ${two}`);
    ok("!! the report states the numbers", DC.reportLines().length === 1 && /2\.5 m\/s/.test(DC.reportLines()[0]) && /25 m/.test(DC.reportLines()[0]));
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-11-28): 9 mutants. ALL 9 RED -- the full radius ignored, no cutoff at 25 m, a quadratic fall-off, the set depth unclamped, sinking at half the rate, the
// seabed ignored, going off a tick late, going off again, drifting sideways.
