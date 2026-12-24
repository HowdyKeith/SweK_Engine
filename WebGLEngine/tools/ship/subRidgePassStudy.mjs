// WebGLEngine/tools/ship/subRidgePassStudy.mjs -- UNNUMBERED (the registration is "FOLLOW-UP 47" in brain/SUB_FIELD_NAV_WIP.md, the pass and the plan's shapes brain/subTankRidge.mjs, the plan brain/subTankNav.mjs, the tank render/subAquariumSim.mjs)
//   node tools/ship/subRidgePassStudyCmd.mjs --set dev|held47 [--write]     (held47 is READ ONCE; --write puts every tank in brain/subRidgePassHeld47.jsonl)
// The Sub Aquarium's ridge with a pass cut through it: 6 couriers for 600 s of tank time, their plans over the ridge or round it. Both read the floor 40 m ahead.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import os from "node:os";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { createTank } from "../../render/subAquariumSim.mjs";
import { CHOICES } from "../../brain/subTankRidge.mjs";
import { DT } from "../../physics/mechanics/subModel6dof.mjs";
import { SECONDS, SUBS } from "./subTankRidgeStudy.mjs";
import { signTest } from "./subGoalRuleStudy.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const OUT = "brain/subRidgePassHeld47.jsonl", ARMS = Object.freeze({ over: CHOICES.over, round: CHOICES.round }), KEYS = Object.freeze(["aground", "lost", "arrivals", "hits", "subHits", "plans", "overs", "travel"]);
export const BARS = Object.freeze({ share: 0.5, p: 0.05, arrivals: 0.95, r2: 0.2, r6: 40, noWay: 0.2 });
const range = (a, b) => Object.freeze(Array.from({ length: b - a + 1 }, (_, i) => a + i));
export const SETS = Object.freeze({ dev: range(1, 6), held47: range(47001, 47048) });

/** One tank: a sea, its ridge with a pass and the couriers under one plan. Sums over the six: aground, lost (for any reason), arrivals, hits (contacts with the sea's obstacles), subHits, plans made, overs (plans that found no way round), travel (m). */
export function fly(seed, arm, { seconds = SECONDS, subs = SUBS } = {}) {
    if (!Object.hasOwn(ARMS, arm)) throw new Error(`subRidgePassStudy.fly: unknown arm "${arm}" (${Object.keys(ARMS).join(", ")})`);
    const tank = createTank(), ids = Array.from({ length: subs }, (_, i) => `s${seed}-${i}`);
    tank.sync(ids.map((id) => ({ id, name: id, hue: 0, from: "study", local: true })));
    tank.setScene(seed); const ridge = tank.setRidge(ARMS[arm]); for (const id of ids) tank.setNav(id, "any+predict");
    for (let i = 0, n = Math.round(seconds / DT); i < n; i++) tank.step(DT);
    const q = tank.snapshot(), sum = (f) => q.reduce((a, s) => a + f(s), 0);
    return { seed, arm, crest: ridge.crest, pass: ridge.pass.y, aground: sum((s) => s.aground), lost: sum((s) => s.lost), arrivals: sum((s) => s.nav.arrivals), hits: sum((s) => s.nav.hits), subHits: sum((s) => s.nav.subHits), plans: sum((s) => s.nav.replans), overs: sum((s) => s.nav.overs), travel: sum((s) => s.nav.travel) };
}
/** Seed by seed, then arm. */
export function evaluate(seeds, o) { const out = []; for (const s of seeds) for (const arm of Object.keys(ARMS)) out.push(fly(s, arm, o)); return out; }
/** The same list in the same order, one worker thread a processor: each takes the next seed when it is free. */
export function evaluateAll(seeds, o, threads = Math.min(seeds.length, os.availableParallelism())) {
    const got = new Map(), left = [...seeds];
    return Promise.all(Array.from({ length: threads }, () => new Promise((done, fail) => {
        const w = new Worker(new URL(import.meta.url), { workerData: { passStudy: o || {} } }), next = () => { if (left.length) w.postMessage(left.shift()); else w.terminate().then(done, fail); };
        w.on("message", ({ seed, rows }) => { got.set(seed, rows); next(); }); w.on("error", fail); next();
    }))).then(() => seeds.flatMap((s) => got.get(s)));
}
if (!isMainThread && workerData && workerData.passStudy) parentPort.on("message", (seed) => parentPort.postMessage({ seed, rows: evaluate([seed], workerData.passStudy) }));

export function judge(rows) {
    const at = (arm) => rows.filter((r) => r.arm === arm), sums = Object.fromEntries(Object.keys(ARMS).map((arm) => [arm, Object.fromEntries(KEYS.map((k) => [k, at(arm).reduce((a, r) => a + r[k], 0)]))]));
    /** In how many tanks `round` has fewer of k than `over`, in how many more, and the sign test. */
    const against = (k) => { const w = new Map(at("round").map((r) => [r.seed, r[k]])); let less = 0, more = 0; for (const r of at("over")) { const v = w.get(r.seed); if (v < r[k]) less++; else if (v > r[k]) more++; } return { less, more, p: signTest(less, more) }; };
    const { over: O, round: R } = sums, boats = against("aground"), crowd = against("subHits"), ice = against("hits");
    const saves = R.aground <= BARS.share * O.aground && boats.less > boats.more && boats.p <= BARS.p, keeps = R.arrivals >= BARS.arrivals * O.arrivals, crowds = crowd.more > crowd.less && crowd.p <= BARS.p;
    return { sums, boats, crowd, ice, saves, keeps, crowds, first: saves && keeps ? "round" : "over", noWay: R.plans ? R.overs / R.plans : 0 };
}
export const expectations = (j) => [["R1 GOING ROUND SAVES BOATS", 75, j.saves], ["R2 round loses at most a fifth of over's on the floor", 45, j.sums.round.aground <= BARS.r2 * j.sums.over.aground], ["R3 IT KEEPS ITS ARRIVALS", 60, j.keeps], ["R4 THE PASS CROWDS", 45, j.crowds], ["R5 round has fewer contacts with obstacles", 55, j.sums.round.hits < j.sums.over.hits], ["R6 over loses at least 40 on the floor", 70, j.sums.over.aground >= BARS.r6]];
export function lines(rows) {
    const j = judge(rows), L = Object.entries(j.sums).map(([arm, x]) => `  ${arm.padEnd(6)} aground ${x.aground}  lost ${x.lost}  arrivals ${x.arrivals}  contacts ${x.hits}  contacts between subs ${x.subHits}  plans ${x.plans}, ${x.overs} with no way round  travel ${(x.travel / 1000).toFixed(1)} km`), s = (f) => `fewer in ${f.less} tanks, more in ${f.more}, p ${f.p.toPrecision(2)}`;
    L.push(`  round against over: aground ${s(j.boats)}; contacts between subs ${s(j.crowd)}; contacts with obstacles ${s(j.ice)}`, `GOING ROUND SAVES BOATS: ${j.saves ? "YES" : "NO"}; IT KEEPS ITS ARRIVALS: ${j.keeps ? "YES" : "NO"}; THE PASS CROWDS: ${j.crowds ? "YES" : "NO"}; first on the page: ${j.first}`);
    return { j, L };
}
export async function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, exists = io.exists || fs.existsSync, file = path.join(ENG, OUT); let set = "dev", write = false;
    for (let i = 0; i < argv.length; i++) {
        if (argv[i] === "--write") write = true;
        else if (argv[i] === "--set") { set = argv[++i]; if (!Object.hasOwn(SETS, set ?? "")) { err(`subRidgePassStudy: --set needs one of ${Object.keys(SETS).join(", ")}`); return 2; } }
        else { err(`subRidgePassStudy: unknown argument ${JSON.stringify(argv[i])}`); return 2; }
    }
    if (write && set !== "held47") { err("subRidgePassStudy: --write goes with --set held47 only"); return 2; }
    if (write && exists(file)) { err(`subRidgePassStudy: ${OUT} is there already: the set is flown once`); return 2; }
    const rows = !write && set === "held47" && exists(file) && !io.rows ? fs.readFileSync(file, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : await (io.rows || evaluateAll)(SETS[set]);
    if (write) { writeFile(file, rows.map((r) => JSON.stringify(r)).join("\n") + "\n"); out(`wrote ${rows.length} tanks to ${OUT}; not read here: run it again without --write`); return 0; }
    out(`${set.toUpperCase()}: ${SETS[set].length} tanks an arm, ${SUBS} couriers, ${SECONDS} s (${set === "held47" ? "the registered read" : "a sanity run of the code, not a result"})`);
    const { j, L } = lines(rows); for (const l of L) out(l);
    if (set === "held47") for (const [l, p, held] of expectations(j)) out(`  ${held ? "HELD  " : "MISSED"} ${l} (forecast ${p} percent)`);
    return 0;
}
