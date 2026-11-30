// WebGLEngine/render/shotOrigins-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node render/shotOrigins-selfcheck.mjs      (~0.05 s; 49 ms alone in the shared record, 2026-11-30)
//
// WHERE A SHOT IS DRAWN FROM (render/shotOrigins.mjs; docs/SPACE-BATTLESHIP-GLB-MODEL-SWAP.md section 6.3, registered before the code). Rounds are stepped here by the fight's own stepRound
// (physics/mechanics/flightGuns.mjs, g = 0 as the space arena steps them), so the copy-every-tick the module must survive is the real one.
//   1  THE KEY      stable across the tick's copy (twenty ticks, one key) and different for two barrels fired the same tick (different velocities) and for two owners
//   2  THE BIRTH    pos - vel x age is where it was fired, after any number of ticks
//   3  THE SEAT     the nearest mount, and none beyond 12 units
//   4  THE DRAWING  at age 0 the round is drawn AT the model muzzle; at half the fade halfway; from 0.6 s on exactly on its true path; a round that is not main, or belongs to no seat, is not moved; the seat and offset
//                   are fixed when first seen (a muzzle that moves later does not move a round in flight); keys of rounds gone are dropped; no muzzles, nothing held
// SABOTAGED 2026-11-30, each alone on a backup copy and restored (red rows by name): O1 the key by position 2 | O2 the key without the velocity 1 | O3 the birth point without the age 1 | O4 no 12-unit limit 2 |
//   O5 the last seat, not the nearest 1 | O6 no fade 3 | O7 the offset taken again at every sight 1 | O8 no pruning 1 | O9 point-defence rounds moved too 1 | O10 a fade of 1.2 s 3. None went 0 red.
"use strict";
import * as S from "./shotOrigins.mjs";
import { stepRound } from "../physics/mechanics/flightGuns.mjs";

let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const J = JSON.stringify, near = (a, b, e = 1e-9) => Math.abs(a - b) < e, nearV = (a, b, e = 1e-9) => a.every((x, i) => near(x, b[i], e));
const DT = 1 / 30;
const fire = (owner, pos, vel, dmg = 60) => ({ owner, pos: pos.slice(), vel: vel.slice(), age: 0, dmg, team: 1 });
const step = (r) => stepRound(r, DT, 0);

console.log("shotOrigins-selfcheck -- where a shot is drawn from\n");
console.log("1. THE KEY");
{
    let r = fire(7, [10, 2, 6], [400, 30, 5]), t = 3.2; const k0 = S.roundKey(r, t), keys = new Set([k0]);
    for (let i = 0; i < 20; i++) { r = step(r); t += DT; keys.add(S.roundKey(r, t)); }
    ok("!! the key is STABLE across the fight's copy every tick (twenty ticks of stepRound, one key)", keys.size === 1, [...keys].slice(0, 2).join(" / "));
    const a = fire(7, [10, 2, 6], [400, 30, 5]), b = fire(7, [10, 2.75, 6], [400, 31, 5]), c = fire(8, [10, 2, 6], [400, 30, 5]);
    ok("!! two barrels fired the same tick (different velocities) and two owners get different keys", S.roundKey(a, 3.2) !== S.roundKey(b, 3.2) && S.roundKey(a, 3.2) !== S.roundKey(c, 3.2));
}
console.log("\n2. THE BIRTH");
{
    let r = fire(7, [10, 2, 6], [400, 30, 5]); for (let i = 0; i < 13; i++) r = step(r);
    ok("!! pos - vel x age is where it was fired, after 13 ticks", nearV(S.birthOf(r), [10, 2, 6], 1e-9), J(S.birthOf(r)));
}
console.log("\n3. THE SEAT");
{
    const muzzles = [{ seat: "a", mount: [16, 0, 6], model: [8, 0, 5] }, { seat: "b", mount: [9.5, 0, 6], model: [3, 0, 6] }];
    ok("!! the seat is the one whose mount is nearest the birth point", S.nearestSeat([15, 1, 6], muzzles).seat === "a" && S.nearestSeat([10, -1, 6], muzzles).seat === "b");
    ok("!! and none beyond 12 units (a round fired from elsewhere is not anybody's)", S.nearestSeat([16, 12.01, 6], muzzles) === null && S.nearestSeat([16, 11.99, 6], muzzles).seat === "a" && S.MAX_MOUNT === 12);
}
console.log("\n4. THE DRAWING");
{
    const k = S.createShotOrigins(), main = (r) => r.dmg > 30, muzzles = [{ seat: "a", mount: [16, 0, 6], model: [8, 0, 5] }];
    let r = fire(7, [16, 0, 6], [300, 0, 0]), pd = fire(7, [16, 0, 6], [0, 300, 0], 5), far = fire(9, [80, 0, 6], [300, 0, 0]), t = 1;
    const d0 = k.place([r, pd, far], t, muzzles, main);
    ok("!! at age 0 a main round is drawn AT its seat's model muzzle; a point-defence round and a round from no seat are not moved", nearV(d0[0], [8, 0, 5]) && d0[1] === null && d0[2] === null, J(d0));
    for (let i = 0; i < 9; i++) { r = step(r); t += DT; }   // age 0.3: half the fade
    const moved = [{ seat: "a", mount: [16, 0, 6], model: [0, 50, 0] }];   // the muzzle moved after the round was fired: it must not move the round
    const d1 = k.place([r], t, moved, main);
    ok("!! at half the fade it is drawn halfway between (true + the whole offset) and its true point, and the offset is the one fixed when it was first seen", nearV(d1[0], [r.pos[0] - 4, 0, 5.5], 1e-9) && k.seatOf(r, t) === "a", J({ d1, pos: r.pos }));
    for (let i = 0; i < 9; i++) { r = step(r); t += DT; }   // age 0.6
    const d2 = k.place([r], t, moved, main);
    ok("!! from 0.6 s on it is drawn EXACTLY on its true path", nearV(d2[0], r.pos, 1e-12), J({ d2, pos: r.pos }));
    k.place([], t, moved, main);
    ok("!! the keys of rounds no longer in flight are dropped", k.size() === 0);
    const k2 = S.createShotOrigins(); k2.place([fire(7, [16, 0, 6], [300, 0, 0])], 1, [], main);
    ok("no muzzles (no rigged ship): nothing is moved and nothing held", k2.size() === 0 && k2.place([fire(7, [16, 0, 6], [300, 0, 0])], 1, null, main)[0] === null);
    ok("drawnAt clamps: a round older than the fade is never drawn behind its true path", nearV(S.drawnAt({ pos: [1, 2, 3], age: 5 }, [9, 9, 9]), [1, 2, 3]) && S.FADE === 0.6);
    ok("reportLines says the fight is untouched", /the fight is untouched/.test(S.reportLines()[0]));
}
console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
