// WebGLEngine/brain/subShipCoTrain-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/subShipCoTrain-selfcheck.mjs      (several minutes: it recomputes the records' held-out readings; pure)
//
// THE SHIP TRAINED, AND BOTH SIDES IN TURN (brain/subShipCoTrain.mjs; Keith, 2026-11-29: "train the ship side", "co-training"). Not a registered study.
//   1  THE THETA     the hedgehog helm's six numbers, in bounds; the start is the helm's own defaults; clamped into the bounds
//   2  THE DUELS     each value is its duel, flown directly: the hedgehog corvette alone (its own sinking and damage against the sub's), and escorting a zigzagging freighter
//                    (the freighter's damage counted, not the escort's); the sub's value the duel's own score
//   3  THE SEEDS     training, held-out, co-training and its held-out sets disjoint, and off every range the sub's trainer flew
//   4  THE SEARCH    never keeps a worse theta, deterministic from its seed, in bounds, its fitness the theta's
//   5  THE RECORDS   brain/shipHedgehogTrained.json: in bounds, its held-out reading what shipHoldout() recomputes; brain/subShipCoTrained.json (when trained): every
//                    round's pair in bounds, the cross table what crossTable() recomputes
// SABOTAGE LOG: see the bottom of this file.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Worker } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import * as C from "./subShipCoTrain.mjs";
import * as D from "./subShipDuel.mjs";
import * as AS from "./autopilotSub.mjs";
import * as HELM from "./shipHelm.mjs";
import * as SH from "../physics/mechanics/surfaceShip.mjs";
import * as ST from "./subShipTrainer.mjs";
import { makeSub, TRAINED_THETA, CO3_THETA, HIDER_THETA, BOUNDS as SUB_BOUNDS, NAMES as SUB_NAMES } from "./subShipTrainedSub.mjs";
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
console.log("subShipCoTrain-selfcheck -- the hedgehog ship trained, and the sub and the ship trained in turn\n");
const inB = (th) => C.SHIP_NAMES.every((k) => th[k] >= C.SHIP_BOUNDS[k][0] && th[k] <= C.SHIP_BOUNDS[k][1]);
const inSub = (th) => SUB_NAMES.every((k) => th[k] >= SUB_BOUNDS[k][0] && th[k] <= SUB_BOUNDS[k][1]);
const here = path.dirname(fileURLToPath(import.meta.url));
const ATTACKER = JSON.parse(fs.readFileSync(path.join(here, "subShipAttacker.json"), "utf8"));   // co5 starts from it (2026-12-01)

// THE TABLES OF SECTION 5, SIDE BY SIDE (2027-01-01): a cell of a cross table is one sub against one ship over the held-out seeds, and reads no other cell. Each is crossTable() itself over that one pair, in a worker, the same seeds in
// the same order and so the same sum; what only the whole table can get wrong -- which way it lies -- is held by the row "cell by cell" below, on two seeds. Begun first, so that they fly while sections 1 to 4 are read.
const FILES = [["subShipCoTrained.json", "co"], ["subShipCoTrained2.json", "co2"], ["subShipCoTrained3.json", "co3"], ["subShipCoTrained4.json", "co4"], ["subShipCoTrained5.json", "co5"], ["subShipCoTrained6.json", "co6"]];
const seedsOf = (rec) => Array.from({ length: rec.holdout[1] - rec.holdout[0] + 1 }, (_, i) => rec.holdout[0] + i);
const tables = (() => {
    const todo = [], out = new Map(); for (const [file] of FILES) { const g = path.join(here, file); if (!fs.existsSync(g)) continue; const rec = JSON.parse(fs.readFileSync(g, "utf8")), seeds = seedsOf(rec), fights = rec.fights || C.FIGHTS;
        out.set(file, rec.pairs.map(() => [])); rec.pairs.forEach((p, i) => rec.pairs.forEach((q, j) => todo.push({ file, i, j, pair: { sub: p.sub, ship: q.ship }, seeds, fights }))); }
    const body = `const { parentPort: P, workerData: W } = require("node:worker_threads"); import(W).then((C) => { P.on("message", (m) => P.postMessage(C.crossTable([m.pair], { seeds: m.seeds, fights: m.fights })[0][0])); P.postMessage(null); });`;
    const one = () => new Promise((done, fail) => { const w = new Worker(body, { eval: true, workerData: new URL("./subShipCoTrain.mjs", import.meta.url).href }); let job = null;
        w.on("message", (v) => { if (job) out.get(job.file)[job.i][job.j] = v; job = todo.shift(); if (job) w.postMessage(job); else { w.terminate(); done(); } }); w.on("error", fail); });
    const all = Promise.all(Array.from({ length: Math.max(1, Math.min(4, os.availableParallelism())) }, one)).then(() => out); all.catch(() => {}); return all;   // what went wrong is thrown where the tables are read
})();

console.log("1. THE THETA");
{
    ok("!! SIX NUMBERS (ping interval, drop radius, run-in, evade time, datum life, the hedgehog's window); the start is the helm's defaults, inside the bounds",
        C.SHIP_NAMES.length === 6 && C.SHIP_NAMES.every((k) => C.SHIP_DEFAULT[k] === HELM.HELM_DEFAULTS[k]) && inB(C.SHIP_DEFAULT));
    const c = C.clampShip({ pingEvery: 999, dropRadius: -5 });
    ok("!! CLAMPED INTO THE BOUNDS, a missing number the default", c.pingEvery === 20 && c.dropRadius === 10 && c.runIn === C.SHIP_DEFAULT.runIn);
}

console.log("2. THE DUELS");
{
    const th = { ...C.SHIP_DEFAULT, pingEvery: 4, hhWindow: 25 }, mk = () => makeSub(TRAINED_THETA), seed = 1310, seedE = 1304,   // duels where something happens: alone, the sub sunk; escorting, the freighter sunk
    hp = SH.SHIP_CLASSES.corvette.hp;
    const sa = D.scenario(seed, { cls: "corvette", helm: "hedgehog" }), ra = D.duel({ tactics: mk(), pilot: AS.pilot() }, sa, { helm: HELM.makeHelm("hedgehog", { base: sa.ship.heading, ...th }) });
    const wantA = (ra.subFate === "sunk" ? 1 : 0) + 0.5 * ra.taken / D.SUB_HP - (ra.winner === "sub" ? 1 : 0) - 0.5 * (hp - ra.shipHp) / hp, a = C.duelOf(mk, th, "alone", seed);
    ok("!! ALONE: the hedgehog corvette flown with the numbers -- +1 the sub sunk, + half its damage, -1 sunk, - half its own damage; the sub's value the duel's score", Math.abs(a.ship - wantA) < 1e-12 && a.sub === ra.score && ra.subFate === "sunk" && a.subSunk === true, `${a.ship.toFixed(4)} / ${a.sub.toFixed(4)}`);
    const se = D.scenario(seedE, { cls: "freighter", helm: "zigzag", escort: { cls: "corvette", helm: "hedgehog" } }), re = D.duel({ tactics: mk(), pilot: AS.pilot() }, se, { escortHelm: HELM.makeHelm("hedgehog", { base: se.escort.heading, station: se.escort.station, ...th }) });
    const wantE = (re.subFate === "sunk" ? 1 : 0) + 0.5 * re.taken / D.SUB_HP - (400 - re.shipHp) / 400 - (re.winner === "sub" ? 1 : 0), e = C.duelOf(mk, th, "escort", seedE);
    ok("!! ESCORTING: the freighter zigzags and the corvette flies the numbers at its station; the FREIGHTER's damage and sinking counted against the sub's", Math.abs(e.ship - wantE) < 1e-12 && e.sub === re.score && re.winner === "sub" && e.subSunk === (re.subFate === "sunk") && SH.SHIP_CLASSES.freighter.hp === 400, `${e.ship.toFixed(4)} / ${e.sub.toFixed(4)}`);
    const other = C.duelOf(mk, { ...th, pingEvery: 15, runIn: 150 }, "alone", seed), evA = D.duel({ tactics: mk(), pilot: AS.pilot() }, sa, { helm: HELM.makeHelm("hedgehog", { base: sa.ship.heading, ...th, pingEvery: 15, runIn: 150 }) });
    ok("!! THE NUMBERS REACH THE HELM: other numbers, the duel flown with them", Math.abs(other.ship - ((evA.subFate === "sunk" ? 1 : 0) + 0.5 * evA.taken / D.SUB_HP - (evA.winner === "sub" ? 1 : 0) - 0.5 * (hp - evA.shipHp) / hp)) < 1e-12 && JSON.stringify(evA.events) !== JSON.stringify(ra.events));
    ok("!! THE SHIP'S OPPONENTS: the trained sub, the wary sub, the screen raider", JSON.stringify(Object.keys(C.SUBS)) === JSON.stringify(["trained", "wary", "screen raider"]));
}

console.log("3. THE SEEDS");
{
    const sets = [C.TRAIN, C.HOLDOUT, C.CO_TRAIN, C.CO_HOLDOUT, C.CO2_TRAIN, C.CO2_HOLDOUT, C.CO3_TRAIN, C.CO3_HOLDOUT, C.CO4_TRAIN, C.CO4_HOLDOUT, C.ATTACK_TRAIN, C.ATTACK_HOLDOUT, C.CO5_TRAIN, C.CO5_HOLDOUT, C.MATE_TRAIN, C.MATE_HOLDOUT, C.CO6_TRAIN, C.CO6_HOLDOUT], all = sets.flat(), sub = new Set([...ST.TRAIN, ...ST.HOLDOUT]);
    const flown = [[1, 24], [101, 116], [201, 232], [301, 364], [401, 464], [501, 564], [601, 616], [1801001, 1821064]];
    ok("!! EVERY SET, DISJOINT (2026-12-02: the attacker's, co5's, the mate's and co6's too) (training 1301-1316, held out 1401-1432; the co-trainings' 1501-1512 / 1601-1624, 2101-2132 / 2201-2248, 2401-2432 / 2501-2548, 2601-2632 / 2701-2748), and off the sub trainer's and every flown range",
        new Set(all).size === all.length && C.CO3_TRAIN[0] === 2401 && C.CO3_HOLDOUT.length === 48 && C.CO4_TRAIN[0] === 2601 && C.CO4_HOLDOUT.length === 48 && all.every((s) => !sub.has(s) && !flown.some(([a, b]) => s >= a && s <= b)) && C.TRAIN[0] === 1301 && C.CO_HOLDOUT.at(-1) === 1624);
}

{
    // (2026-11-30) the page's "trained" sub is the third co-training's last (tools/ship/takeSubShipArmsRace5.mjs A, credited): the constant is the record's
    const f = path.join(here, "subShipCoTrained3.json"), rec = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null;
    ok("!! CO3_THETA (brain/subShipTrainedSub.mjs) IS THE THIRD CO-TRAINING'S LAST SUB", !!rec && JSON.stringify(CO3_THETA) === JSON.stringify(rec.pairs.at(-1).sub));
    const h1 = JSON.parse(fs.readFileSync(path.join(here, "subShipCoTrained.json"), "utf8"));
    ok("!! HIDER_THETA (brain/subShipTrainedSub.mjs, the game's hider) IS THE FIRST CO-TRAINING'S ROUND-2 SUB", JSON.stringify(HIDER_THETA) === JSON.stringify(h1.pairs[2].sub));
}
console.log("3b. THE K-GUN'S NUMBERS (the fourth co-training)");
{
    const plain = C.clampShip({ ...C.SHIP_DEFAULT, kgWindow: 99 }), kg = C.clampShip({ ...C.SHIP_DEFAULT, kgun: true, kgWindow: 99, kgAlong: 1 }), sc = 2313;
    ok("!! A THETA WITHOUT kgun IS CLAMPED TO THE SIX AS BEFORE; WITH IT, kgun kept and its three numbers clamped to their bounds", JSON.stringify(Object.keys(plain)) === JSON.stringify(C.SHIP_NAMES) && kg.kgun === true && kg.kgWindow === C.KG_BOUNDS.kgWindow[1] && kg.kgAlong === C.KG_BOUNDS.kgAlong[0] && kg.kgBase === HELM.HELM_DEFAULTS.kgBase && C.SHIP_KG_DEFAULT.kgun === true);
    // the K-gun reaches the duel through the numbers: a seed where the screen raider's duel differs with it on (2313 alone, an exploration seed)
    const on = C.duelOf(C.SUBS["screen raider"], { ...HELM.HEDGEHOG_CREDITED, kgun: true }, "alone", sc), off = C.duelOf(C.SUBS["screen raider"], HELM.HEDGEHOG_CREDITED, "alone", sc);
    ok("!! kgun: true IN THE NUMBERS FLIES THE K-GUN (the duel differs from the same numbers without it)", on.ship !== off.ship, `${off.ship.toFixed(3)} -> ${on.ship.toFixed(3)}`);
    const K = C.coTrain({ rounds: 1, iterations: 1, subIterations: 1, seeds: [2313], pool: true, kgun: true });
    ok("!! coTrain({ kgun }) STARTS FROM THE DEFAULT WITH THE K-GUN ON, and every round's ship keeps it", K[0].ship === C.SHIP_KG_DEFAULT && K.every((p) => p.ship.kgun === true));
}

console.log("4. THE SEARCH");
{
    const B = { x: [0, 10], y: [-1, 1] }, fit = (t) => -((t.x - 7) ** 2) - (t.y - 0.3) ** 2, run = () => C.es({ bounds: B, names: ["x", "y"], start: { x: 1, y: 0 }, fit, iterations: 30, seed: 9 });
    const a = run(), b = run();
    ok("!! NEVER KEEPS A WORSE THETA, deterministic from its seed, in bounds, its fitness the theta's -- and it climbs", a.history.every((h, i) => i === 0 || h >= a.history[i - 1]) && JSON.stringify(a) === JSON.stringify(b) && a.theta.x >= 0 && a.theta.x <= 10 && Math.abs(fit(a.theta) - a.fitness) < 1e-12 && a.fitness > a.history[0], a.history.map((h) => h.toFixed(2)).join(" "));
    const p = C.paired([1, 2, 3, 4], [2, 2, 5, 5]);
    ok("!! THE PAIRED LEAD: the mean of the differences, over its standard error", Math.abs(p.mean - 1) < 1e-12 && Math.abs(p.z - 1 / (Math.sqrt(2 / 3) / 2)) < 1e-9 && p.n === 4, `${p.mean} z ${p.z.toFixed(3)}`);
}

{   // (added when its mutant came back green) THE CO-TRAINING ITSELF, one short round: it starts from the trained sub and the default ship; each side's fitness is its own
    const P = C.coTrain({ rounds: 1, iterations: 2, seeds: [1503] }), p1 = P[1];
    ok("!! CO-TRAINING STARTS FROM THE TRAINED SUB AND THE DEFAULT SHIP, and a round's fitnesses are its sub's against the old ship and its ship's against the new sub",
        P.length === 2 && SUB_NAMES.every((k) => P[0].sub[k] === TRAINED_THETA[k]) && C.SHIP_NAMES.every((k) => P[0].ship[k] === C.SHIP_DEFAULT[k])
        && Math.abs(C.subFitness(p1.sub, [1503], P[0].ship) - p1.subFit) < 1e-12 && Math.abs(C.shipFitness(p1.ship, [1503], { sub: () => makeSub(p1.sub) }) - p1.shipFit) < 1e-12, `${p1.subFit.toFixed(3)} / ${p1.shipFit.toFixed(3)}`);
    // THE POOL (co2): round 2's sub is scored against the ships of rounds 0 AND 1, and its ship against the subs of rounds 1 AND 2
    const Q = C.coTrain({ rounds: 2, iterations: 3, seeds: [1503], pool: true }), q2 = Q[2], same = (a, b) => JSON.stringify(a) === JSON.stringify(b);   // 3 steps: every round moves (1 left ship 1 the default, and the pool moot)
    const wantSub = (C.subFitness(q2.sub, [1503], Q[0].ship) + C.subFitness(q2.sub, [1503], Q[1].ship)) / 2, wantShip = C.shipFitness(q2.ship, [1503], { a: () => makeSub(Q[1].sub), b: () => makeSub(q2.sub) });
    ok("!! POOLED, EACH SIDE IS SCORED AGAINST EVERY EARLIER ONE OF THE OTHER'S: round 2's sub over the ships of rounds 0 and 1, its ship over the subs of rounds 1 and 2",
        !same(Q[1].ship, Q[0].ship) && !same(Q[2].sub, Q[1].sub) && Math.abs(C.subFitness(q2.sub, [1503], Q[1].ship) - q2.subFit) > 1e-6 && Math.abs(C.shipFitness(q2.ship, [1503], { b: () => makeSub(q2.sub) }) - q2.shipFit) > 1e-6
        && Math.abs(wantSub - q2.subFit) < 1e-12 && Math.abs(wantShip - q2.shipFit) < 1e-12 && C.CO2_TRAIN.length === 32 && C.CO2_HOLDOUT.length === 48, `${q2.subFit.toFixed(3)} / ${q2.shipFit.toFixed(3)}`);
}

console.log("5. THE RECORDS");
{
    const P2 = JSON.parse(fs.readFileSync(path.join(here, "subShipCoTrained2.json"), "utf8")).pairs;
    ok("!! THE CREDITED HEDGEHOG NUMBERS (brain/shipHelm.mjs HEDGEHOG_CREDITED, the page's hard ship) ARE THE SECOND CO-TRAINING'S ROUND-4 SHIP", C.SHIP_NAMES.every((k) => HELM.HEDGEHOG_CREDITED[k] === P2[4].ship[k]) && Object.keys(HELM.HEDGEHOG_CREDITED).length === C.SHIP_NAMES.length);
}
{
    const f = path.join(here, "shipHedgehogTrained.json");
    if (!fs.existsSync(f)) ok("....  not trained yet: node brain/subShipCoTrain.mjs ship --out brain/shipHedgehogTrained.json", true);
    else {
        const rec = JSON.parse(fs.readFileSync(f, "utf8")), hs = rec.holdout.seeds, h = C.shipHoldout(rec.theta, { seeds: Array.from({ length: hs[1] - hs[0] + 1 }, (_, i) => hs[0] + i) });
        ok("!! THE TRAINED SHIP: in bounds, its training climbing, and its held-out reading what shipHoldout() recomputes", inB(rec.theta) && rec.history.every((x, i) => i === 0 || x >= rec.history[i - 1]) && Math.abs(h.trained - rec.holdout.trained) < 1e-12 && Math.abs(h.default - rec.holdout.default) < 1e-12 && Math.abs(h.lead.z - rec.holdout.lead.z) < 1e-9,
            `default ${h.default.toFixed(4)}, trained ${h.trained.toFixed(4)}, z ${h.lead.z.toFixed(2)}`);
    }
    {   // a table is its cells: the sub of its row against the ship of its column
        const three = JSON.parse(fs.readFileSync(path.join(here, "subShipCoTrained3.json"), "utf8")).pairs.slice(0, 3), on = { seeds: [2501, 2502] }, whole = C.crossTable(three, on), cells = three.map((p) => three.map((q) => C.crossTable([{ sub: p.sub, ship: q.ship }], on)[0][0]));
        ok("!! A CROSS TABLE IS ITS CELLS, CELL BY CELL: row i's sub against column j's ship, which is how the tables below are flown side by side", JSON.stringify(whole) === JSON.stringify(cells) && whole.every((row, i) => row.every((v, j) => v === C.subFitness(three[i].sub, on.seeds, three[j].ship))) && whole.some((row, i) => row.some((v, j) => v !== whole[j][i])));
    }
    const flown = await tables;
    for (const [file, mode] of FILES) {
    const g = path.join(here, file);
    if (!fs.existsSync(g)) ok(`....  not co-trained yet: node brain/subShipCoTrain.mjs ${mode} --out brain/${file}`, true);
    else {
        const rec = JSON.parse(fs.readFileSync(g, "utf8")), hs = rec.holdout, t = flown.get(file);
        console.log(`  (${file})`);
        ok("!! THE CO-TRAINING: its mode as recorded (co2-co5 pooled, each on its own seeds; co3's, co4's and co5's sub given its 60 steps; co4's and co5's every ship with its K-gun; co5 alone and as a pair); round 0 is the trained sub and the default ship (co5: the attacker and the hard ship); every round's pair in bounds", rec.tool.endsWith(mode) && (mode !== "co") === !!rec.pool && (mode === "co6" ? hs[0] === C.CO6_HOLDOUT[0] && rec.train[0] === C.CO6_TRAIN[0] && rec.poolFromZero === true && JSON.stringify(rec.fights) === JSON.stringify(C.CO5_FIGHTS) && rec.pairs.every((p) => p.ship.kgun === true) : mode === "co5" ? hs[0] === C.CO5_HOLDOUT[0] && rec.train[0] === C.CO5_TRAIN[0] && JSON.stringify(rec.fights) === JSON.stringify(C.CO5_FIGHTS) && rec.pairs.every((p) => p.ship.kgun === true) : mode === "co4" ? hs[0] === C.CO4_HOLDOUT[0] && rec.train[0] === C.CO4_TRAIN[0] && rec.subIterations === C.SUB3_ITERATIONS && rec.kgun === true && rec.pairs.every((p) => p.ship.kgun === true) : mode === "co3" ? hs[0] === C.CO3_HOLDOUT[0] && rec.train[0] === C.CO3_TRAIN[0] && rec.subIterations === C.SUB3_ITERATIONS && rec.iterations === 25 : mode === "co2" ? hs[0] === C.CO2_HOLDOUT[0] && rec.train[0] === C.CO2_TRAIN[0] : hs[0] === C.CO_HOLDOUT[0]) && rec.pairs.length === rec.rounds + 1 && (mode === "co5" || mode === "co6" ? SUB_NAMES.every((k) => rec.pairs[0].sub[k] === ATTACKER.theta[k]) && C.SHIP_NAMES.every((k) => rec.pairs[0].ship[k] === HELM.HEDGEHOG_CREDITED[k]) && rec.pairs[0].ship.kgun === true : SUB_NAMES.every((k) => rec.pairs[0].sub[k] === TRAINED_THETA[k]) && C.SHIP_NAMES.every((k) => rec.pairs[0].ship[k] === C.SHIP_DEFAULT[k]) && (mode === "co4") === (rec.pairs[0].ship.kgun === true)) && rec.pairs.every((p) => inB(p.ship) && inSub(p.sub)));
        ok("!! ITS CROSS TABLE IS WHAT crossTable() RECOMPUTES (every round's sub against every round's ship, held out)", t.every((row, i) => row.every((v, j) => Math.abs(v - rec.table[i][j]) < 1e-12)), t.map((r) => r.map((v) => v.toFixed(3)).join(" ")).join(" | "));
    }
    }
}
console.log("6. THE EXPORTS THE GAME AND THE STUDIES READ (2026-12-02, definitionGates at the v4937 publish merge: each named by a row that holds it)");
{
    const J = JSON.stringify, inB = (v, [lo, hi]) => v >= lo && v <= hi, ab = (v) => v.map(Math.abs);
    const e = C.ESCORT(5), sc = C.SCREEN(5), pr = C.PAIR(5);
    ok("ESCORT(seed): the freighter zigzagging with one hedgehog corvette escorting", e.cls === "freighter" && e.helm === "zigzag" && e.escort && e.escort.cls === "corvette" && e.escort.helm === "hedgehog");
    ok("SCREEN(seed): the freighter with a screen of hedgehog corvettes at D.ESCORT_SCREEN's stations, each throwing the K-gun", sc.cls === "freighter" && sc.escorts.length === D.ESCORT_SCREEN.length &&
        sc.escorts.every((x, i) => x.cls === "corvette" && x.helm === "hedgehog" && x.opts.kgun === true && J(ab(x.station)) === J(ab(D.ESCORT_SCREEN[i]))), J(sc.escorts.map((x) => x.station)));
    ok("PAIR(seed): a hedgehog corvette and its mate at PAIR_MATE_STATION (250 astern, 250 abeam) with the K-gun", pr.cls === "corvette" && pr.helm === "hedgehog" && pr.escorts.length === 1 &&
        J(pr.escorts[0].station) === J(C.PAIR_MATE_STATION) && J(C.PAIR_MATE_STATION) === J([-250, 250]) && pr.escorts[0].opts.kgun === true);
    ok("mateOf: a mate's station and ship numbers clamped into MATE_BOUNDS (a missing number takes SHIP_DEFAULT's)", J(C.mateOf({ ahead: 9999, abeam: -5 })) === J({ station: [400, 50], opts: C.SHIP_DEFAULT }) &&
        J(C.mateOf(C.MATE_DEFAULT).station) === J(C.PAIR_MATE_STATION));
    ok("MATE_NAMES are MATE_BOUNDS' keys (the station's two, then the ship's six); MATE_DEFAULT sits inside them; MATE_BOUNDS_WIDE holds MATE_BOUNDS", J(C.MATE_NAMES) === J(Object.keys(C.MATE_BOUNDS)) &&
        J(C.MATE_NAMES.slice(0, 2)) === J(["ahead", "abeam"]) && C.MATE_NAMES.every((k) => inB(C.MATE_DEFAULT[k], C.MATE_BOUNDS[k])) &&
        C.MATE_NAMES.every((k) => C.MATE_BOUNDS_WIDE[k][0] <= C.MATE_BOUNDS[k][0] && C.MATE_BOUNDS_WIDE[k][1] >= C.MATE_BOUNDS[k][1]));
    ok("KG_NAMES are KG_BOUNDS' keys: the K-gun's window, how far along and its base", J(C.KG_NAMES) === J(["kgWindow", "kgAlong", "kgBase"]) && J(C.KG_NAMES) === J(Object.keys(C.KG_BOUNDS)));
    const rec = JSON.parse(fs.readFileSync(path.join(here, "shipHedgehogTrained.json"), "utf8"));
    ok("HEDGEHOG_TRAINED is brain/shipHedgehogTrained.json's theta, every number inside SHIP_BOUNDS", J(C.HEDGEHOG_TRAINED) === J(rec.theta) && C.SHIP_NAMES.every((k) => inB(C.HEDGEHOG_TRAINED[k], C.SHIP_BOUNDS[k])));
    ok("the attacker's registration: ATTACK_WEIGHT 1 (damage counted once beside the score), ATTACK_ITERATIONS 60", C.ATTACK_WEIGHT === 1 && C.ATTACK_ITERATIONS === 60);
    ok("the convoy co-training's seeds: CONVOY_TRAIN 16 (3601-3616) and CONVOY_HOLDOUT 48 (3701-3748), apart from each other and from the attacker's; its CONVOY_FIGHTS the escort and the screen",
        C.CONVOY_TRAIN.length === 16 && C.CONVOY_TRAIN[0] === 3601 && C.CONVOY_HOLDOUT.length === 48 && C.CONVOY_HOLDOUT[0] === 3701 && !C.CONVOY_TRAIN.some((x) => C.CONVOY_HOLDOUT.includes(x)) &&
        ![...C.CONVOY_TRAIN, ...C.CONVOY_HOLDOUT].some((x) => C.ATTACK_TRAIN.includes(x) || C.ATTACK_HOLDOUT.includes(x)) && J(C.CONVOY_FIGHTS) === J(["escort", "screen"]));
    const mk = () => makeSub(TRAINED_THETA), da = C.duelOf(mk, C.HEDGEHOG_TRAINED, "alone", 2801), de = C.duelOf(mk, C.HEDGEHOG_TRAINED, "escort", 2801), ships = { h: C.HEDGEHOG_TRAINED };
    ok("attackFitness is the mean over both fights of the sub's score plus ATTACK_WEIGHT x the damage it dealt (one seed, one ship, recomputed from duelOf)",
        Math.abs(C.attackFitness(TRAINED_THETA, [2801], ships) - (da.sub + C.ATTACK_WEIGHT * da.dealt + de.sub + C.ATTACK_WEIGHT * de.dealt) / 2) < 1e-12);
    const r = C.subRecord(TRAINED_THETA, [2801], ships);
    ok("subRecord: the mean score and damage over both fights, the hurt and sunk counts, n", r.n === 2 && Math.abs(r.score - (da.sub + de.sub) / 2) < 1e-12 && Math.abs(r.dealt - (da.dealt + de.dealt) / 2) < 1e-12 &&
        r.hurt === (da.dealt > 0) + (de.dealt > 0) && r.sunk === (da.subSunk ? 1 : 0) + (de.subSunk ? 1 : 0), J(r));
    ok("mateFitness: the ship's mean score in the pair fight with the mate mateOf makes", C.mateFitness(C.MATE_DEFAULT, [2801], { t: mk }, C.HEDGEHOG_TRAINED) === C.duelOf(mk, C.HEDGEHOG_TRAINED, "pair", 2801, { mate: C.mateOf(C.MATE_DEFAULT) }).ship);
}

console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-11-29): 11 mutants of brain/subShipCoTrain.mjs. 10 RED at first:
//   - the alone fight ignoring the numbers;
//   - the escort's damage halved;
//   - the search keeping a worse theta;
//   - the co-training's held-out seeds on its training seeds;
//   - the wary sub left out;
//   - a missing number clamped to its lower bound;
//   - the z over n;
//   - the held-out "trained" flown at the default;
//   - the escort's station dropped;
//   - the cross table transposed.
// CO-TRAINING STARTING FROM THE RAIDER was GREEN: the gate read the record's round 0 but never ran coTrain. It is now red by the row that runs one short round.
// SABOTAGE LOG (2026-11-30, the pooled co-training): 4 mutants. 3 RED:
//   - the sub's pool ignored;
//   - the ship's pool ignored;
//   - co2's held-out seeds on its training seeds.
// The pooled row was first written with 1 step, where round 1's ship stays the default and the pool changes nothing. It now takes 3 steps and wants the rounds to
// differ and the pooled score to differ from the latest-only one.
// The record WRITTEN WITHOUT ITS POOL FLAG was GREEN: the gate never runs the command line's write. A record written that way would fail the record row, which wants
// `pool` for co2.
// SABOTAGE LOG (2026-11-30, the third co-training): 3 mutants, all RED at first:
//   - the sub given the ship's 25 steps;
//   - co3's held-out seeds on co2's;
//   - co3's training seeds on its held-out ones.
// SABOTAGE LOG (2026-11-30, the K-gun's numbers and the fourth co-training): 3 mutants, all RED at first:
//   - a theta's kgun dropped by the clamp;
//   - coTrain({ kgun }) starting without it;
//   - co4's held-out seeds on co3's.
// SABOTAGE LOG (2026-12-01, the pair fight and the fifth co-training's record): 2 mutants, both RED:
//   - co5's fights the old two (alone and escort);
//   - the pair's mate moved ahead (the recomputed cross table no longer the record's).
// SABOTAGE LOG (2026-12-02, the sixth co-training's record): 1 mutant, RED: co6 held out on co5's seeds.
// SABOTAGE LOG (2027-01-01, the tables flown side by side: 801 s to 161 on four threads): 4 mutants, control green, all RED:
//   - crossTable lying the other way (by the row that flies a table cell by cell);
//   - a held-out seed short;
//   - a worker's answer filed in the other cell;
//   - a worker that dies (the gate ends in its error, and not in a pass).
