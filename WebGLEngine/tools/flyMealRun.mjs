#!/usr/bin/env node
// WebGLEngine/tools/flyMealRun.mjs -- 2026-12-30 -- STAGE 19d: A MEAL IN THE FLY'S DAY. Registered first: brain/FLY_DAY_DEMO_WIP.md section 43 (committed at 844e092d8f, before this file existed).
//   node tools/flyMealRun.mjs --run --graph <his graph, as tools/flyTasteFetch.mjs left it> [--workers 2]     writes brain/flyDay-stage19d.run.json, once; prints no result
//   node tools/flyMealRun.mjs --read                                                                       the one reader
// Gate: tools/ship/flyMeal-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as T from "../brain/flyTaste.mjs";
import * as Meal from "../brain/flyMeal.mjs";
import * as F from "../brain/flyDayForage.mjs";

const HERE = fileURLToPath(import.meta.url), ENG = path.resolve(path.dirname(HERE), ".."), sha = (b) => createHash("sha256").update(b).digest("hex"), read = (f) => fs.readFileSync(path.join(ENG, f));
/** Section 43.3 and 43.4. */
export const RUN = Object.freeze({ section: 43, registeredAt: "844e092d8f", file: "brain/flyDay-stage19d.run.json", fly: "RECOV-9", days: 100, cut: Object.freeze([600, 601, 602, 603, 604, 605, 606, 607, 608, 609]),
    bars: Object.freeze({ near: 0.1, most: 9, eats: 0.95, fills: 0.6, relay: 0.5 }), forecast: Object.freeze({ CUT: 0.82, EATS: 0.95, FILLS: 0.80, RELAY: 0.85 }) });
/** The flies' kit from the committed files. */
export const kitHere = () => { const D = F.DAY_FORAGE.files, raw = Object.fromEntries(Object.entries(D).map(([k, f]) => [k, read(f)])); return F.kitOf({ circuitJson: JSON.parse(raw.circuit), recoverText: String(raw.recover), mushroomText: String(raw.mushroom), sha: Object.fromEntries(Object.entries(raw).map(([k, b]) => [k, sha(b)])) }); };
export const circuitHere = () => Meal.circuitOf(JSON.parse(read(Meal.MEAL.file)));
/** Day k's forage act with the fly eating as it goes: { k, meals: [[visit, ticks out, ms before it was first out or null]], ate }, and the act's own record. */
export function mealDay(k, { kit, circuit, silence = [] }) {
    const meal = Meal.createMeal(circuit, { seed: Meal.seedOf(k), silence }), day = F.runDay({ seed: F.DAY_FORAGE.lives[k], fly: F.flyOf(RUN.fly, kit), nk: kit.circuit.nk, onTick(life) { meal.step(life.phase === F.PHASE.FEED); } }), fed = day.visits.filter((v) => v.us > 0).map((v) => v.t);
    return { k, meals: meal.meals.map(([out, first], i) => [fed[i], out, first]), ate: meal.ate, day };
}
/** The rows from the run's numbers. */
export function score(r) {
    const b = RUN.bars, rows = {}, put = (id, held, said) => { rows[id] = { held, said, forecast: RUN.forecast[id] }; }, sum = (l) => l.reduce((s, x) => s + x, 0), whole = r.cut.length === RUN.cut.length && RUN.cut.every((s, i) => r.cut[i].seed === s) && r.days.length === RUN.days && r.muted.length === RUN.days; if (!whole) return { whole, rows, claim: "NOT READ" };
    const near = r.cut.filter((c) => Math.abs(c.small - c.whole) <= b.near * c.whole).length; put("CUT", near >= b.most, `${near} of ${r.cut.length} within ${100 * b.near} %`);
    const first = r.days.flatMap((d) => d.meals.slice(0, 3)), last = r.days.flatMap((d) => d.meals.slice(-3)), out = first.filter((m) => m[1] > 0).length / first.length, less = sum(last.map((m) => m[1])) / sum(first.map((m) => m[1])), mute = sum(r.muted) / sum(r.days.map((d) => d.ate));
    put("EATS", out >= b.eats, `${(100 * out).toFixed(1)} % of ${first.length}`); put("FILLS", less <= b.fills, `${less.toFixed(3)} times`); put("RELAY", mute <= b.relay, `${mute.toFixed(3)} times`);
    return { whole, rows, claim: !rows.EATS.held || !rows.RELAY.held ? "REFUTED" : rows.CUT.held ? "SUPPORTED" : "UNDECIDED" };
}
if (!isMainThread && workerData?.meal) {
    const b = fs.readFileSync(workerData.graph), g = T.graphOf(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), net = T.subNet(g, g.brain), file = JSON.parse(read("vendor/male-cns/taste-circuit.json")), at = new Map(Array.from(net.ids, (x, i) => [x, i])), arm = T.ARMS.find((a) => a.animal === "his" && a.name === "sugar"), cells = T.cellsOf(arm, { file, index: at }), circuit = circuitHere();
    for (const seed of workerData.seeds) { const w = T.trialOf(net, { ...cells, hz: arm.hz, m: circuit.m }, seed), s = Meal.createTaste(circuit, { seed }).run(1000, arm.hz); parentPort.postMessage({ seed, whole: w.mn9[0], small: s[0], fired: w.fired }); }
} else if (isMainThread && process.argv[1] && path.resolve(process.argv[1]) === HERE) {
    const of = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; }, out = path.join(ENG, RUN.file);
    if (process.argv.includes("--run")) {
        if (fs.existsSync(out)) { console.error("the run is made once, and it is there"); process.exit(1); } const graph = of("--graph"), n = Math.max(1, Number(of("--workers")) || 2); if (!graph) { console.error("--graph"); process.exit(2); }
        const b = fs.readFileSync(graph); if (sha(b) !== JSON.parse(read("vendor/male-cns/taste-circuit.json")).graph.sha256) { console.error("that is not the graph the fetch left"); process.exit(1); }
        const cut = []; await Promise.all(Array.from({ length: n }, (_, w) => new Promise((ok, no) => { const k = new Worker(HERE, { workerData: { meal: true, graph, seeds: RUN.cut.filter((_, i) => i % n === w) } }); k.on("message", (m) => { cut.push(m); console.log(`trial ${cut.length} of ${RUN.cut.length}`); }); k.on("error", no); k.on("exit", ok); })));
        const kit = kitHere(), circuit = circuitHere(), days = [], muted = []; for (let k = 0; k < RUN.days; k++) { const d = mealDay(k, { kit, circuit }); days.push({ k, meals: d.meals, ate: d.ate }); muted.push(mealDay(k, { kit, circuit, silence: circuit.relay }).ate); }
        fs.writeFileSync(out, JSON.stringify({ section: RUN.section, registeredAt: RUN.registeredAt, circuit: sha(read(Meal.MEAL.file)), code: sha(read("brain/flyMeal.mjs")), cut: cut.sort((a, c) => a.seed - c.seed), days, muted }) + "\n"); console.log("written, unread");
    } else if (process.argv.includes("--read")) { const s = score(JSON.parse(fs.readFileSync(out, "utf8"))); for (const [k, r] of Object.entries(s.rows)) console.log(k, r.held ? "CAME" : "MISSED", r.said, r.forecast); console.log(s.claim); const l = Object.values(s.rows); console.log("Brier", (l.reduce((a, r) => a + (r.forecast - (r.held ? 1 : 0)) ** 2, 0) / l.length).toFixed(4)); }
}
