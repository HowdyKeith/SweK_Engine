// WebGLEngine/physics/mechanics/hedgehog-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node physics/mechanics/hedgehog-selfcheck.mjs      (a second; pure)
//
// THE AHEAD-THROWN WEAPON, HELD (physics/mechanics/hedgehog.mjs; Keith, 2026-11-29: "a hunter that beats the knuckling sub").
//   1  THE SALVO    `bombs` bombs, half on each ring, every one at its ring's radius from a point `range` ahead of the bow along the heading (the arena's convention), on the
//                   surface, sinking, with the salvo's id
//   2  THE BOMBS    sink at sinkRate; CONTACT ONLY: a bomb passing within contactRadius of the boat's centre hits for `damage` -- also when one step carries it past the
//                   boat's depth -- and one that passes 1 m wider does nothing; a bomb with no boat reaches the bottom and stops; a spent bomb stays spent
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import * as HH from "./hedgehog.mjs";
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("hedgehog-selfcheck -- the ahead-thrown weapon\n");
const P = HH.HEDGEHOG;

console.log("1. THE SALVO");
{
    const h = 0.7, v = HH.salvo([10, -20], h, { id: 3, owner: 2 }), c = [10 + Math.cos(h) * P.range, -20 - Math.sin(h) * P.range];
    const radii = v.bombs.map((b) => Math.hypot(b.pos[0] - c[0], b.pos[1] - c[1])), inner = radii.filter((r) => Math.abs(r - P.inner) < 1e-9).length, outer = radii.filter((r) => Math.abs(r - P.outer) < 1e-9).length;
    ok("!! RANGE AHEAD ALONG THE HEADING: the pattern's centre is `range` m along [cos h, -sin h] from the ship", Math.hypot(v.centre[0] - c[0], v.centre[1] - c[1]) < 1e-9, `${v.centre.map((q) => q.toFixed(1)).join(", ")}`);
    ok("!! `bombs` BOMBS, HALF ON EACH RING, all on the surface, sinking, the salvo's id", v.bombs.length === P.bombs && inner === P.bombs / 2 && outer === P.bombs / 2 && v.bombs.every((b) => b.pos[2] === 0 && b.status === "sinking" && b.salvo === 3 && b.owner === 2) && new Set(v.bombs.map((b) => b.id)).size === P.bombs, `${inner} + ${outer}`);
}

console.log("2. THE BOMBS");
{
    const dt = 1 / 30, run = (b, target, floor = 50) => { let r = { bomb: b, hit: false }, n = 0; while (r.bomb.status === "sinking" && n < 100000) { r = HH.stepBomb(r.bomb, target, { dt, floor }); n++; if (r.hit) return { ...r, n }; } return { ...r, n }; };
    const b0 = Object.freeze({ id: 1, pos: Object.freeze([0, 0, 0]), status: "sinking" });
    const one = HH.stepBomb(b0, null, { dt });
    ok("!! IT SINKS AT sinkRate", Math.abs(one.bomb.pos[2] + P.sinkRate * dt) < 1e-12 && one.bomb.pos[0] === 0);
    const hit = run(b0, [P.contactRadius - 0.5, 0, -30]), miss = run(b0, [P.contactRadius + 1, 0, -30]);
    ok("!! CONTACT ONLY: a boat contactRadius - 0.5 m off the bomb's fall is hit for `damage`; one contactRadius + 1 m off is not touched, and the bomb goes to the bottom", hit.hit && hit.damage === P.damage && hit.bomb.status === "hit" && !miss.hit && miss.bomb.status === "bottom" && miss.bomb.pos[2] === -50, `hit at ${hit.bomb.pos[2].toFixed(2)} m; the miss on the bottom`);
    const big = HH.stepBomb(Object.freeze({ id: 2, pos: Object.freeze([0, 0, -25]), status: "sinking" }), [3, 0, -30.5], { dt: 11.5 / P.sinkRate });
    ok("!! A BOMB CANNOT STEP THROUGH THE BOAT: one step of 11.5 m, 25 m to 36.5 m, past a boat 3 m off its line at 30.5 m, still hits (its closest approach is 3 m; at the step's end it is 6.7 m)", big.hit && big.damage === P.damage && Math.abs(big.bomb.pos[2] + 30.5) < 1e-9);
    const spent = HH.stepBomb(hit.bomb, [0, 0, -30], { dt });
    ok("!! A SPENT BOMB STAYS SPENT (no second hit), and one with no boat stops on the bottom", !spent.hit && spent.bomb === hit.bomb && run(b0, null, 40).bomb.pos[2] === -40);
}
// 2026-12-02 (definitionGates, the v4937 publish merge): exports the duel, the page and the studies read, each named by a row that holds it.
{
    const J = JSON.stringify;
    const P = HH.HEDGEHOG, L = HH.reportLines();
    ok("reportLines: one line, HEDGEHOG's numbers -- 24 bombs, rings of 7 and 15 m, 200 m ahead, 7 m/s, 4 m contact, 100 hp, 4 salvos 30 s apart", L.length === 1 &&
        L[0] === "[hedgehog] 24 bombs in rings of 7 and 15 m, 200 m ahead; sinking 7 m/s (30 m in 4.3 s); contact within 4 m: 100 hp; 4 salvos, 30 s apart" && P.bombs === 24 && P.salvos === 4, L[0]);
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-11-29): 6 mutants. 5 RED at first -- thrown astern, one ring, proximity instead of contact, not stopping on the bottom, sinking slow; a bomb that STEPS
// THROUGH THE BOAT was GREEN (the row's step of 3.5 m straight down onto the boat hit either way) -- now red by an 11.5 m step past a boat 3 m off the bomb's line.
