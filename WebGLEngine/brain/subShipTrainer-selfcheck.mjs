// WebGLEngine/brain/subShipTrainer-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/subShipTrainer-selfcheck.mjs      (about a minute; pure)
//
// THE SUB, TRAINED, HELD (brain/subShipTrainer.mjs; Keith, 2026-11-29: "a trained sub"). Not a registered study.
//   1  THE THETA     the tactician's twelve numbers and the knuckle's two, in bounds; the start is the raider's; to and from the unit cube unchanged
//   2  THE SEAT      the seat at the raider's numbers IS the raider (brain/subConvoyAttack.mjs makeRaider), event for event; other numbers fly another duel
//   3  THE FITNESS   each row is its duel, flown directly (the fight's scenario, the seat's sub, the duel's own score); the seeds disjoint from each other and from every seed the
//                    arena's gates, exploration and study flew
//   4  THE SEARCH    never keeps a worse theta, deterministic from its seed, in bounds, its fitness the theta's
//   5  THE RECORD    brain/subShipTrained.json (when trained): in bounds, its held-out reading what holdout() recomputes
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./subShipTrainer.mjs";
import * as D from "./subShipDuel.mjs";
import * as AS from "./autopilotSub.mjs";
import * as CA from "./subConvoyAttack.mjs";
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("subShipTrainer-selfcheck -- the sub, its numbers trained against every ship\n");
const inB = (th) => T.NAMES.every((k) => th[k] >= T.BOUNDS[k][0] && th[k] <= T.BOUNDS[k][1]);

console.log("1. THE THETA");
{
    ok("!! FOURTEEN NUMBERS: the tactician's twelve and the knuckle's trigger and time; the raider's start inside the bounds", T.NAMES.length === 14 && T.NAMES.includes("overhead") && T.NAMES.includes("knuckleTime") && inB(T.RAIDER_THETA) && T.RAIDER_THETA.fireRange === CA.RAIDER_FIRE_RANGE);
    const back = T.fromUnit(T.toUnit(T.clampTheta(T.RAIDER_THETA)));
    ok("!! TO THE UNIT CUBE AND BACK UNCHANGED, and clamped into the bounds", T.NAMES.every((k) => Math.abs(back[k] - T.clampTheta(T.RAIDER_THETA)[k]) < 1e-9) && T.clampTheta({ fireRange: 9999, overhead: -1 }).fireRange === 500 && T.clampTheta({ overhead: -1 }).overhead === 0.04);
}

console.log("2. THE SEAT");
{
    const sc = D.scenario(3, { cls: "freighter", helm: "zigzag", escort: { cls: "corvette", helm: "hunter" } }), fly = (t) => D.duel({ tactics: t, pilot: AS.pilot() }, sc);
    const a = fly(CA.makeRaider()), b = fly(T.makeSub(T.RAIDER_THETA)), c = fly(T.makeSub({ ...T.RAIDER_THETA, fireRange: 400, overhead: 0.07 }));
    ok("!! AT THE RAIDER'S NUMBERS THE SEAT IS THE RAIDER, event for event; other numbers fly another duel", JSON.stringify(a.events) === JSON.stringify(b.events) && JSON.stringify(c.events) !== JSON.stringify(a.events), `${a.events.length} / ${b.events.length} / ${c.events.length} events`);
}

{   // (added when its mutant came back green) THE KNUCKLE'S NUMBERS REACH THE KNUCKLE: only overhead and knuckleTime changed, the seat is the layers built with them, by hand
    const EVm = await import("./subChargeEvasion.mjs"), TAm = await import("./subTactics.mjs"), th = { ...T.RAIDER_THETA, overhead: 0.07, knuckleTime: 12 }, tac = Object.fromEntries(Object.keys(TAm.THETA_BOUNDS).map((k) => [k, th[k]]));
    const sc = D.scenario(2, { cls: "corvette", helm: "hedgehog" }), fly = (t) => D.duel({ tactics: t, pilot: AS.pilot() }, sc).events;
    const seat = fly(T.makeSub(th)), hand = fly(EVm.withChargeEvasion(CA.withConvoyAttack(TAm.makeTactician(tac)), { overhead: 0.07, evadeTime: 12 })), raider = fly(T.makeSub(T.RAIDER_THETA));
    ok("!! THE KNUCKLE'S TRIGGER AND TIME REACH IT: changed alone, the seat flies the duel of the layers built by hand with them -- and not the raider's", JSON.stringify(seat) === JSON.stringify(hand) && JSON.stringify(seat) !== JSON.stringify(raider));
    ok("!! FOUR FIGHTS: the hunter corvette, the hedgehog corvette, the screened freighter, the lone freighter", JSON.stringify(T.FIGHTS.map((f) => f.name)) === JSON.stringify(["hunter corvette", "hedgehog corvette", "screened freighter", "lone freighter"]));
}

console.log("3. THE FITNESS");
{
    const th = { ...T.RAIDER_THETA, fireRange: 300, overhead: 0.1 }, ev = T.evaluate(th, [701, 702]);
    const direct = ev.rows.map((x) => { const f = T.FIGHTS.find((q) => q.name === x.fight); return D.duel({ tactics: T.makeSub(th), pilot: AS.pilot() }, D.scenario(x.seed, f.sc)).score; });
    ok("!! EACH ROW IS ITS DUEL: the fight's scenario, the seat's sub, the duel's own score -- flown directly, the same; every fight flown", ev.rows.every((x, i) => x.score === direct[i]) && new Set(ev.rows.map((x) => x.fight)).size === T.FIGHTS.length && Math.abs(ev.mean - direct.reduce((p, q) => p + q, 0) / direct.length) < 1e-12, ev.mean.toFixed(4));
    const tr = new Set(T.TRAIN), flown = [[1, 24], [101, 116], [201, 232], [301, 364], [401, 464], [501, 564], [601, 616], [1801001, 1821064]];
    ok("!! THE SEEDS: training 701-708 and held-out 801-832, disjoint, and off every range the arena's gates, exploration and study flew", T.HOLDOUT.every((s) => !tr.has(s)) && [...T.TRAIN, ...T.HOLDOUT].every((s) => !flown.some(([a, b]) => s >= a && s <= b)));
}

console.log("4. THE SEARCH");
{
    const fs2 = [T.FIGHTS[0], T.FIGHTS[3]], small = { iterations: 6, seeds: [701, 702], fights: fs2, seed: 5 }, a = T.train(small), b = T.train(small);
    ok("!! NEVER KEEPS A WORSE THETA (on fights whose scores move: the hunter corvette and the lone freighter), deterministic from its seed, in bounds, its fitness the theta's", a.history.every((h, i) => i === 0 || h.fitness >= a.history[i - 1].fitness) && JSON.stringify(a) === JSON.stringify(b) && inB(a.theta) && Math.abs(T.evaluate(a.theta, [701, 702], { fights: fs2 }).mean - a.fitness) < 1e-12 && new Set(a.history.map((h) => h.fitness)).size > 1, a.history.map((h) => h.fitness.toFixed(3)).join(" "));
}

console.log("5. THE RECORD (brain/subShipTrained.json)");
{
    const f = path.join(path.dirname(fileURLToPath(import.meta.url)), "subShipTrained.json");
    if (!fs.existsSync(f)) ok("....  not trained yet: node brain/subShipTrainer.mjs --out brain/subShipTrained.json", true);
    else {
        const rec = JSON.parse(fs.readFileSync(f, "utf8")), hs = rec.holdout.seeds, h = T.holdout(rec.theta, { seeds: Array.from({ length: hs[1] - hs[0] + 1 }, (_, i) => hs[0] + i) }), zSame = Number.isNaN(h.lead.z) ? rec.holdout.lead.z === null : Math.abs(h.lead.z - rec.holdout.lead.z) < 1e-9;
        ok("!! TRAINED_THETA IS THE RECORD'S THETA (the sub --sub trained and the page fly is the one held out)", T.NAMES.every((k) => T.TRAINED_THETA[k] === rec.theta[k]));
        ok("!! ITS THETA IS IN BOUNDS AND ITS HELD-OUT READING IS WHAT holdout() RECOMPUTES", inB(rec.theta) && Math.abs(h.trained - rec.holdout.trained) < 1e-12 && Math.abs(h.raider - rec.holdout.raider) < 1e-12 && zSame, `raider ${h.raider.toFixed(4)}, trained ${h.trained.toFixed(4)}, z ${Number.isFinite(h.lead.z) ? h.lead.z.toFixed(2) : "--"}`);
    }
}
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-11-29): 6 mutants. 4 RED at first -- accepting a worse theta, no convoy screen, held-out seeds on the training's, the raider's start wrong; the knuckle's
// numbers IGNORED was GREEN (the "other numbers" row changed the fire range too) and a fight LEFT OUT threw instead of failing a row -- now red by the row that changes the
// knuckle's two numbers alone against the layers built by hand, and the row that names the four fights.
