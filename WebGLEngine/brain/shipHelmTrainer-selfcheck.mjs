// WebGLEngine/brain/shipHelmTrainer-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/shipHelmTrainer-selfcheck.mjs      (about a minute; pure)
//
// THE SHIP'S TRAINED SEAT, HELD (brain/shipHelmTrainer.mjs; Keith, 2026-11-28: "a trainable seat for the ship's helm"). Not a registered study.
//   1  THE THETA     the hand-set hunter's numbers are the default; clamped into their bounds; to and from the unit cube and back unchanged
//   2  THE SEAT      a theta IS the hunter's options: the hunter made with the default theta flies the same duel as the hunter made with none
//   3  THE FITNESS   one duel's value to the ship, by the formula; evaluate is deterministic; the training and held-out seeds are disjoint from each other and from
//                    every seed the duel's gates fly (1-24)
//   4  THE SEARCH    the (1+1)-ES never accepts a worse theta (its fitness never falls), is deterministic from its seed, and keeps inside the bounds
//   5  THE RECORD    brain/shipHelmTrained.json (when trained): its theta inside the bounds, its held-out reading the same as holdout() recomputes it
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./shipHelmTrainer.mjs";
import * as D from "./subShipDuel.mjs";
import * as HELM from "./shipHelm.mjs";
import * as TA from "./subTactics.mjs";
import * as AS from "./autopilotSub.mjs";
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("shipHelmTrainer-selfcheck -- the ship's helm, its numbers trained\n");

console.log("1. THE THETA");
{
    const inBounds = (th) => T.THETA_NAMES.every((k) => th[k] >= T.HUNTER_THETA[k][0] && th[k] <= T.HUNTER_THETA[k][1]);
    ok("!! THE DEFAULT IS THE HAND-SET HUNTER'S, inside its bounds", T.THETA_NAMES.every((k) => T.DEFAULT_THETA[k] === HELM.HELM_DEFAULTS[k]) && inBounds(T.DEFAULT_THETA), JSON.stringify(T.DEFAULT_THETA));
    const c = T.clampTheta({ pingEvery: -5, dropRadius: 999, runIn: NaN });
    ok("!! CLAMPED INTO THE BOUNDS (a missing or bad number takes the default)", c.pingEvery === T.HUNTER_THETA.pingEvery[0] && c.dropRadius === T.HUNTER_THETA.dropRadius[1] && c.runIn === T.DEFAULT_THETA.runIn && c.datumLife === T.DEFAULT_THETA.datumLife);
    const back = T.fromUnit(T.toUnit(T.DEFAULT_THETA));
    ok("!! TO THE UNIT CUBE AND BACK, UNCHANGED", T.THETA_NAMES.every((k) => Math.abs(back[k] - T.DEFAULT_THETA[k]) < 1e-9) && T.toUnit(T.DEFAULT_THETA).every((u) => u >= 0 && u <= 1));
}

console.log("2. THE SEAT");
{
    const sc = D.scenario(5, { cls: "corvette", helm: "hunter" }), run = (helm) => D.duel({ tactics: TA.makeTactician(), pilot: AS.pilot() }, sc, { helm });
    const a = run(HELM.makeHelm("hunter", { base: sc.ship.heading })), b = run(HELM.makeHelm("hunter", { base: sc.ship.heading, ...T.DEFAULT_THETA }));
    const c = run(HELM.makeHelm("hunter", { base: sc.ship.heading, ...T.DEFAULT_THETA, pingEvery: 18 }));
    ok("!! A THETA IS THE HUNTER'S OPTIONS: the default theta flies the hand-set hunter's duel event for event; another theta flies another", JSON.stringify(a.events) === JSON.stringify(b.events) && JSON.stringify(c.events) !== JSON.stringify(a.events), `${a.events.length} / ${b.events.length} / ${c.events.length} events`);
}

console.log("3. THE FITNESS");
{
    const r = { subFate: "sunk", taken: 100, winner: "ship", shipHp: 120 }, v = T.valueOf(r, "corvette"), r2 = { subFate: null, taken: 30, winner: "sub", shipHp: 0 }, v2 = T.valueOf(r2, "destroyer");
    ok("!! ONE DUEL'S VALUE TO THE SHIP: +1 the sub sunk, + half its damage, -1 the ship sunk, - half the ship's damage", Math.abs(v - (1 + 0.5 - 0.5 * 100 / 220)) < 1e-12 && Math.abs(v2 - (0.15 - 1 - 0.5)) < 1e-12, `${v.toFixed(4)} / ${v2.toFixed(4)}`);
    const e1 = T.evaluate(T.DEFAULT_THETA, [101, 102], { classes: ["corvette"] }), e2 = T.evaluate(T.DEFAULT_THETA, [101, 102], { classes: ["corvette"] });
    ok("!! DETERMINISTIC: the same theta and seeds, the same fitness and rows (both subs flown)", e1.mean === e2.mean && JSON.stringify(e1.rows) === JSON.stringify(e2.rows) && e1.rows.length === 4 && new Set(e1.rows.map((x) => x.sub)).size === 2, e1.mean.toFixed(4));
    // (2026-11-28, added when its mutants came back green) evaluate's rows ARE the duels: flown here directly, the hunter given the theta, the sub plain or knuckling
    const EVm = await import("./subChargeEvasion.mjs"), th = { ...T.DEFAULT_THETA, pingEvery: 18, runIn: 120 }, ev = T.evaluate(th, [101, 102], { classes: ["corvette"] });
    const direct = ev.rows.map((x) => { const sc = D.scenario(x.seed, { cls: x.cls, helm: "hunter" }), t = TA.makeTactician(); return T.valueOf(D.duel({ tactics: x.sub === "knuckle" ? EVm.withChargeEvasion(t) : t, pilot: AS.pilot() }, sc, { helm: HELM.makeHelm("hunter", { base: sc.ship.heading, ...th }) }), x.cls); });
    const S6 = T.TRAIN.slice(0, 6), ed = T.evaluate(T.DEFAULT_THETA, S6, { classes: ["corvette"] });
    const direct6 = ed.rows.map((x) => { const sc = D.scenario(x.seed, { cls: x.cls, helm: "hunter" }), t = TA.makeTactician(); return T.valueOf(D.duel({ tactics: x.sub === "knuckle" ? EVm.withChargeEvasion(t) : t, pilot: AS.pilot() }, sc, { helm: HELM.makeHelm("hunter", { base: sc.ship.heading }) }), x.cls); });
    const subsDiffer = S6.some((sd) => ed.rows.find((x) => x.seed === sd && x.sub === "plain").value !== ed.rows.find((x) => x.seed === sd && x.sub === "knuckle").value);
    ok("!! EACH ROW IS ITS DUEL: the hunter given THE THETA, the sub plain or KNUCKLING as the row says -- flown directly, the same values; another theta gives other values; and the knuckling sub's duels are not the plain one's", ev.rows.every((x, i) => Math.abs(x.value - direct[i]) < 1e-12) && ed.rows.every((x, i) => Math.abs(x.value - direct6[i]) < 1e-12) && ev.mean !== e1.mean && subsDiffer, ed.rows.map((x) => `${x.seed}${x.sub[0]} ${x.value.toFixed(2)}`).join(" "));
    const tr = new Set(T.TRAIN), ho = new Set(T.HOLDOUT);
    ok("!! THE SEEDS: training 101-116 and held-out 201-232, disjoint from each other and from the duel gates' 1-24", T.TRAIN.every((s) => !ho.has(s) && s > 24) && T.HOLDOUT.every((s) => !tr.has(s) && s > 24) && T.TRAIN.length === 16 && T.HOLDOUT.length === 32);
}

console.log("4. THE SEARCH");
{
    const small = { iterations: 6, seeds: [101, 102], classes: ["corvette"], seed: 3 }, a = T.train(small), b = T.train(small);
    const mono = a.history.every((h, i) => i === 0 || h.fitness >= a.history[i - 1].fitness), inB = T.THETA_NAMES.every((k) => a.theta[k] >= T.HUNTER_THETA[k][0] && a.theta[k] <= T.HUNTER_THETA[k][1]);
    ok("!! THE (1+1)-ES NEVER KEEPS A WORSE THETA, is deterministic from its seed, and stays in bounds; its reported fitness is the theta's", mono && JSON.stringify(a) === JSON.stringify(b) && inB && Math.abs(T.evaluate(a.theta, [101, 102], { classes: ["corvette"] }).mean - a.fitness) < 1e-12, `${a.history.map((h) => h.fitness.toFixed(3)).join(" ")}`);
}

console.log("5. THE RECORD (brain/shipHelmTrained.json)");
{
    const f = path.join(path.dirname(fileURLToPath(import.meta.url)), "shipHelmTrained.json");
    if (!fs.existsSync(f)) ok("....  not trained yet: node brain/shipHelmTrainer.mjs --out brain/shipHelmTrained.json", true);
    else {
        const rec = JSON.parse(fs.readFileSync(f, "utf8")), h = T.holdout(rec.theta);
        ok("!! ITS THETA IS IN BOUNDS AND ITS HELD-OUT READING IS WHAT holdout() RECOMPUTES (the same duels, the same numbers)", T.THETA_NAMES.every((k) => rec.theta[k] >= T.HUNTER_THETA[k][0] && rec.theta[k] <= T.HUNTER_THETA[k][1]) && Math.abs(h.trained - rec.holdout.trained) < 1e-12 && Math.abs(h.default - rec.holdout.default) < 1e-12 && (Number.isNaN(h.lead.z) ? rec.holdout.lead.z === null : Math.abs(h.lead.z - rec.holdout.lead.z) < 1e-9)   /* NaN (JSON null) when the trained theta IS the default: no difference to spread */, `default ${h.default.toFixed(4)}, trained ${h.trained.toFixed(4)}, lead z ${h.lead.z.toFixed(2)}`);
    }
}
// 2026-12-02 (definitionGates, the v4937 publish merge): exports the duel, the page and the studies read, each named by a row that holds it.
{
    const J = JSON.stringify;
    ok("CLASSES and SUBS: the hunter is trained against the corvette and the destroyer, each against the plain and the knuckling sub", J(T.CLASSES) === J(["corvette", "destroyer"]) && J(T.SUBS) === J(["plain", "knuckle"]));
    ok("...and evaluate's defaults are them: one seed by default equals one seed with CLASSES and SUBS given", J(T.evaluate(T.DEFAULT_THETA, [101], { seconds: 60 })) === J(T.evaluate(T.DEFAULT_THETA, [101], { classes: T.CLASSES, subs: T.SUBS, seconds: 60 })));
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-11-28): 7 mutants. 5 RED at first -- accepting a worse theta, the ship's loss left out of the value, held-out seeds overlapping training, the unit
// cube's scale off, no clamp; 2 GREEN -- evaluate not passing the theta to the hunter, and never flying the knuckling sub -- now red by the row that flies each row's duel
// directly (and requires the knuckling sub's duels to differ from the plain one's: on seeds 101-102 alone every duel was a draw, and the two could not be told apart).
