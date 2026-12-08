// WebGLEngine/brain/sleighRun-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for brain/sleighRun.mjs: Santa's sleigh over a village of buildingGrammar houses, one present per chimney, and the present tanker it docks with when the sack is empty.
// Run: node brain/sleighRun-selfcheck.mjs      (~3 s: two runs to the end, the rest is arithmetic)
//
// SABOTAGED 2026-12-08, each restored after:
//   S1 the sight ignores its release gate (releases on any cross error)          -> 0 red at first: the PD autopilot is inside the gate on every run of village 1, so a gate that is never failed cannot be
//      seen from a clean run. Section 4 now flies village 1 with a 1e-6 m gate (0.01 m was met once by chance), which it can never meet: the first chimney is gone around 4 times and skipped. Re-sabotaged: 2 red (nothing is released; the sack is untouched).
//   S2 the presents and the prediction fall without drag                         -> 3 red (the 62 m throw, both runs' pins).
//   S3 contact ignores the closing speed (any speed docks)                       -> 1 red (section 6's too-fast approach docks).
//   S4 a refill loads past the sack's size                                       -> 0 red, AND CORRECTLY: the refill disconnects the moment the sack is full, so that guard is redundant and
//      no run can reach it. Replaced by S4' below.
//   S4' the sleigh disconnects after ONE present instead of a full sack           -> 3 red (the fill fills; the tanker pins).
"use strict";
import * as S from "./sleighRun.mjs";
import * as F from "../physics/mechanics/flightModel6dof.mjs";

let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const throws = (fn) => { try { fn(); return null; } catch (e) { return String(e.message); } };
const section = (title, fn) => { console.log(title); try { fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n")[1]); } };

section("1. THE VILLAGE IS THE HOUSE GRAMMAR'S, SEEDED", () => {
    const a = S.village(1), b = S.village(1), c = S.village(2);
    ok("the same seed lays out the same village, house by house (positions and grammar hashes)", JSON.stringify(a.houses.map((h) => [h.x, h.y, h.hash])) === JSON.stringify(b.houses.map((h) => [h.x, h.y, h.hash])));
    ok("another seed lays out another", JSON.stringify(a.houses.map((h) => h.hash)) !== JSON.stringify(c.houses.map((h) => h.hash)));
    const all = [1, 2, 3, 4, 5, 6].map((s) => S.village(s));
    const spaced = all.every((v) => v.houses.every((h, i) => v.houses.every((k, j) => i === j || Math.hypot(h.x + (h.nx * S.TILE) / 2 - k.x - (k.nx * S.TILE) / 2, h.y + (h.ny * S.TILE) / 2 - k.y - (k.ny * S.TILE) / 2) >= S.MIN_SPACING)));
    ok(`six villages: ${S.HOUSES} houses each, at least ${S.MIN_SPACING} m apart`, all.every((v) => v.houses.length === S.HOUSES) && spaced);
    const chimneyCells = all.every((v) => v.houses.every((h) => {
        const cap = h.placements.find((p) => p.role === "roofCap" && p.accessory != null);
        return cap ? h.chimney && h.chimney.cell === cap.cell && Math.abs(h.chimney.top - (h.nz * S.TILE + S.CHIMNEY_HEIGHT)) < 1e-9 : h.chimney === null;
    }));
    ok("a chimney is exactly the house's first roof-cap cell with an accessory; a house without one has none", chimneyCells);
    const n = all.map((v) => v.chimneys.length);
    ok("villages 1-6 have 6, 9, 8, 8, 8, 7 chimneys of 10 houses (pinned: a change to the grammar or the layout moves these)", JSON.stringify(n) === "[6,9,8,8,8,7]", JSON.stringify(n));
    ok("refused: houses 0, 41, 2.5", [0, 41, 2.5].every((h) => throws(() => S.village(1, { houses: h }))));
});

section("2. THE SIGHT'S PREDICTION IS THE FALL", () => {
    const pos = [0, 0, 80], vel = [44, -7, 1.2], z = 12.5, wind = [3, -2, 0];
    const I = S.predictImpact(pos, vel, z, wind);
    const p = { pos: [...pos], vel: [...vel] }; let prev = [...p.pos];
    while (p.pos[2] > z) { prev = [...p.pos]; S.presentStep(p, wind); }
    const f = (prev[2] - z) / (prev[2] - p.pos[2]), x = prev[0] + f * (p.pos[0] - prev[0]), y = prev[1] + f * (p.pos[1] - prev[1]);
    ok("a present integrated tick by tick crosses the height where predictImpact said, to a micrometre", Math.hypot(x - I[0], y - I[1]) < 1e-6, `${I[0].toFixed(3)}, ${I[1].toFixed(3)} in ${I[2].toFixed(2)} s`);
    ok(`the drag is the box's: terminal speed ${Math.sqrt(F.GRAVITY / S.DRAG_K).toFixed(1)} m/s (2 kg, 0.3 m, Cd 1.05)`, Math.abs(Math.sqrt(F.GRAVITY / S.DRAG_K) - 18.42) < 0.02);
    const still = S.predictImpact([0, 0, 80], [45, 0, 0], 10);
    ok("from 80 m at 45 m/s a present crosses 10 m 62-63 m ahead, 5.4-5.6 s later (the drag takes most of its forward speed)", still[0] > 62 && still[0] < 63 && still[2] > 5.4 && still[2] < 5.6, `${still[0].toFixed(2)} m in ${still[2].toFixed(2)} s`);
});

let plain = null, tank = null;
section("3. VILLAGE 1, THE PD AUTOPILOT, NO TANKER: ONE PRESENT PER CHIMNEY", () => {
    const run = S.createRun(1); while (!run.done) run.step(); plain = run;
    const r = run.summary();
    ok("every chimney delivered, by exactly as many presents as chimneys (precision: no present wasted)", r.delivered === r.chimneys && r.released === r.chimneys && r.chimney === r.chimneys, JSON.stringify({ d: r.delivered, c: r.chimneys, rel: r.released }));
    const per = new Map(); for (const p of run.presents) per.set(p.for, (per.get(p.for) || 0) + 1);
    ok("no chimney is aimed at twice and no present goes down a chimney already done", [...per.values()].every((v) => v === 1) && r.again === 0);
    ok(`every present lands inside the ${2 * S.CHIMNEY_HALF} m stack top`, run.presents.every((p) => p.landed.kind === "chimney" && Math.abs(p.landed.at[0] - run.village.houses[p.for].chimney.x) <= S.CHIMNEY_HALF && Math.abs(p.landed.at[1] - run.village.houses[p.for].chimney.y) <= S.CHIMNEY_HALF));
    ok("every release was inside the gate, at the tick the prediction reached the chimney", run.presents.every((p) => Math.abs(p.predicted.cross) <= S.RELEASE_GATE && Math.abs(p.predicted.along) < 1));
    ok("!! pins: 6 of 6, mean miss 0.261 m, 2 presents left, done at 889.82 s, still flying", r.delivered === 6 && r.meanMiss === 0.261 && r.sackLeft === 2 && r.seconds === 889.82 && r.status === "airborne", JSON.stringify(r));
});

section("4. THE GATE IS A GATE: A RUN THAT CANNOT MEET IT KEEPS ITS PRESENTS", () => {
    const r = S.fly(1, { gate: 1e-6, seconds: 1200 });
    ok("with a 1e-6 m gate nothing is released and the first chimney is skipped after MAX_PASSES runs", r.released === 0 && r.skipped >= 1 && r.log.filter((l) => l.includes("across the line at the release point")).length >= S.MAX_PASSES, JSON.stringify({ rel: r.released, sk: r.skipped }));
    ok("the sack is untouched", r.sackLeft === r.chimneys + S.SPARES);
});

section("5. THE PRESENT TANKER: VILLAGE 1, PD, A SACK OF 3", () => {
    const run = S.createRun(1, { tanker: true, seconds: 3000 }); let maxSack = 0;
    while (!run.done) { run.step(); maxSack = Math.max(maxSack, run.sack); } tank = run;
    const r = run.summary();
    ok("the sack starts at 3 and never holds more", run.capacity === S.TANKER_SACK && maxSack <= S.TANKER_SACK);
    ok("it empties after 3 chimneys, calls the tanker, docks, fills, and delivers the rest", r.delivered === 6 && r.refuels === 1 && r.contacts >= 1 && run.log.some((l) => l.includes("calling the present tanker")) && run.log.some((l) => l.startsWith("") && l.includes("CONTACT")));
    const lines = run.log.map((l) => l.replace(/^[\d.]+ s {2}/, ""));
    const iCall = lines.findIndex((l) => l.includes("calling the present tanker")), iFull = lines.findIndex((l) => l.startsWith("full:"));
    const fullLine = lines.find((l) => l.startsWith("full:")), contactT = Number(run.log.find((l) => l.includes("CONTACT")).split(" ")[0]);
    ok(`the fill fills: the sack is full (${S.TANKER_SACK}) when it disconnects, after at least ${S.TANKER_SACK * S.REFILL_EACH} s on the hose`, fullLine === `full: ${S.TANKER_SACK} presents; disconnecting` && run.refuelLog[0].full - contactT >= S.TANKER_SACK * S.REFILL_EACH - 1e-6, `${fullLine}; ${(run.refuelLog[0].full - contactT).toFixed(1)} s`);
    ok("no present is released between the call and the fill", run.presents.every((p) => { const t = p.released; return !(t > run.refuelLog[0].called && t < run.refuelLog[0].full); }) && iCall < iFull);
    ok("!! pins: 6 of 6, 1 refuel, 1 contact, no breakaway, mean miss 0.212 m, done at 1005.37 s", r.delivered === 6 && r.refuels === 1 && r.contacts === 1 && r.breakaways === 0 && r.meanMiss === 0.212 && r.seconds === 1005.37, JSON.stringify({ ...r }));
});

section("6. THE TANKER'S GEOMETRY AND THE CONTACT RULE", () => {
    const L = S.TANKER.straight, R = S.TANKER.radius, per = (2 * L + 2 * Math.PI * R) / S.TANKER.speed;
    let jump = 0; for (let t = 0; t < per; t += 0.5) { const a = S.tankerAt(t).pos, b = S.tankerAt(t + 0.5).pos; jump = Math.max(jump, Math.hypot(b[0] - a[0], b[1] - a[1])); }
    ok(`the racetrack is continuous: no half-second step longer than ${S.TANKER.speed * 0.5} m`, jump <= S.TANKER.speed * 0.5 + 1e-6, jump.toFixed(4));
    ok("it closes: one lap later the tanker is where it was", Math.hypot(...S.tankerAt(per).pos.map((v, i) => v - S.tankerAt(0).pos[i])) < 1e-6);
    const b = S.basketAt(10), t = S.tankerAt(10);
    ok(`reeled out, the basket is ${S.TANKER.trail} m behind and ${S.TANKER.drop} m below on a straight`, Math.abs(Math.hypot(t.pos[0] - b[0], t.pos[1] - b[1]) - S.TANKER.trail) < 1e-6 && Math.abs(t.pos[2] - b[2] - S.TANKER.drop) < 1e-9);
    ok("contact is cleared only on a straight: none left in a turn", S.straightLeft(L / S.TANKER.speed + 5) === 0 && S.straightLeft(5) > S.STRAIGHT_NEEDED);
    // a too-fast approach: put the sleigh in contact phase just behind the basket, closing at 6 m/s
    const run = S.createRun(1, { tanker: true, sack: 1 });
    run.nav = { phase: "contact", since: 0, joined: 0 }; run.basketOut = 1; run.t = 20;
    const B = S.basketAt(20), tk = S.tankerAt(20), v = S.TANKER.speed + 6;
    run.state = F.createState({ pos: [B[0] - S.PROBE_LENGTH - 0.05, B[1], B[2]], speed: v, heading: tk.heading });
    for (let i = 0; i < 30 && run.nav.phase === "contact"; i++) run.step();
    ok(`an approach closing at 6 m/s (over ${S.MAX_CLOSURE}) does not dock`, run.contacts === 0 && run.log.some((l) => l.includes("hit the basket")), run.log.slice(-1)[0]);
});

section("7. THE NUMBERS THE HEADER'S MEASUREMENTS WERE MADE WITH", () => {
    // every pilot row in sleighRun.mjs's header (23 of 23 for five pilots, with and without the tanker) was measured with exactly these; a retune moves this row, and the header must be re-measured
    const tuning = { AIRSPEED: S.AIRSPEED, DROP_ALTITUDE: S.DROP_ALTITUDE, SECONDS: S.SECONDS, FIELD: S.FIELD, ROOF_ACCESSORY_PERCENT: S.ROOF_ACCESSORY_PERCENT,
        LOOKAHEAD: S.LOOKAHEAD, K_NEAR: S.K_NEAR, NEAR_LIMIT: S.NEAR_LIMIT, K_INT: S.K_INT, TURN_STEP: S.TURN_STEP, DIRECT_RUN: S.DIRECT_RUN, RUN_IN: S.RUN_IN, RUN_IN_STEP: S.RUN_IN_STEP, OFFSET: S.OFFSET, LOOKAHEAD_OUT: S.LOOKAHEAD_OUT,
        STANDOFF: S.STANDOFF, LATERAL_LEAD: S.LATERAL_LEAD, CONTACT_ABORT: S.CONTACT_ABORT, BASKET_RADIUS: S.BASKET_RADIUS, HOSE_SLACK: S.HOSE_SLACK, PUSH_IN: S.PUSH_IN };
    ok("the sight's, the racetrack's and the station-keeping's numbers are the measured ones", JSON.stringify(tuning) === JSON.stringify({ AIRSPEED: 45, DROP_ALTITUDE: 80, SECONDS: 1800, FIELD: { length: 2400, width: 1400 }, ROOF_ACCESSORY_PERCENT: 45,
        LOOKAHEAD: 350, K_NEAR: 0.02, NEAR_LIMIT: 0.15, K_INT: 0.002, TURN_STEP: 0.6, DIRECT_RUN: 1800, RUN_IN: 2400, RUN_IN_STEP: 600, OFFSET: 850, LOOKAHEAD_OUT: 600,
        STANDOFF: 12, LATERAL_LEAD: 3, CONTACT_ABORT: 1.5, BASKET_RADIUS: 0.45, HOSE_SLACK: 2, PUSH_IN: { min: -1, max: 5, hold: 2 } }), JSON.stringify(tuning));
    ok("the default pilot IS pdPilot, the PD autopilot (village 1's run above is its run)", S.createRun(1).summary().seed === 1 && plain && JSON.stringify(S.fly(1, { pilot: S.pdPilot, seconds: 30 }).seconds) === JSON.stringify(S.fly(1, { seconds: 30 }).seconds) && S.pdPilot.length === 3);
    ok("summarize is the run's summary", plain && JSON.stringify(S.summarize(plain)) === JSON.stringify(plain.summary()));
});

section("8. REFUSALS", () => {
    ok("pilot not a function, spares -1, gate 0, tanker 'yes', sack 0 are all refused",
        [{ pilot: 3 }, { spares: -1 }, { gate: 0 }, { tanker: "yes" }, { sack: 0 }].every((o) => throws(() => S.createRun(1, o))));
    ok("reportLines says what this is", S.reportLines()[0].startsWith("sleighRun:"));
});

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
