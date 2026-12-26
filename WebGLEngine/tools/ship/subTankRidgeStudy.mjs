// WebGLEngine/tools/ship/subTankRidgeStudy.mjs -- UNNUMBERED (the registration is "FOLLOW-UP 46" in brain/SUB_FIELD_NAV_WIP.md, the ridge brain/subTankRidge.mjs, the tank render/subAquariumSim.mjs)
//   node tools/ship/subTankRidgeStudyCmd.mjs --set dev|held46 [--write]     (held46 is READ ONCE; --write puts every tank in brain/subTankRidgeHeld46.jsonl)
// The ridge in the Sub Aquarium: 6 couriers for 600 s of tank time, nothing holding them off the floor, the look of 20 m, of 40 m, 40 m with the ice rule, and (added after DEV, before the set was flown) 60 m.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import os from "node:os";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { createTank } from "../../render/subAquariumSim.mjs";
import { DT } from "../../physics/mechanics/subModel6dof.mjs";
import { signTest } from "./subGoalRuleStudy.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const OUT = "brain/subTankRidgeHeld46.jsonl", SUBS = 6, SECONDS = 600, ARMS = Object.freeze({ blind: { look: 0, ice: false }, look20: { look: 20, ice: false }, look40: { look: 40, ice: false }, "look40+ice": { look: 40, ice: true }, look60: { look: 60, ice: false } });
export const BARS = Object.freeze({ matters: 24, share: 0.5, p: 0.05, arrivals: 0.95, t2: 3 });
const range = (a, b) => Object.freeze(Array.from({ length: b - a + 1 }, (_, i) => a + i));
export const SETS = Object.freeze({ dev: range(1, 6), held46: range(46001, 46024) });

/** One tank: a sea, its ridge and the couriers under one arm. Counts over the six: aground, lost (for any reason), arrivals, hits (contacts with the sea's obstacles), subHits, noRoute (couriers without a route at the end). */
export function fly(seed, arm, { seconds = SECONDS, subs = SUBS } = {}) {
    if (!Object.hasOwn(ARMS, arm)) throw new Error(`subTankRidgeStudy.fly: unknown arm "${arm}" (${Object.keys(ARMS).join(", ")})`);
    const tank = createTank(), ids = Array.from({ length: subs }, (_, i) => `s${seed}-${i}`);
    tank.sync(ids.map((id) => ({ id, name: id, hue: 0, from: "study", local: true })));
    tank.setScene(seed); const ridge = tank.setRidge(ARMS[arm]); for (const id of ids) tank.setNav(id, "any+predict");
    for (let i = 0, n = Math.round(seconds / DT); i < n; i++) tank.step(DT);
    const q = tank.snapshot(), sum = (f) => q.reduce((a, s) => a + f(s), 0);
    return { seed, arm, crest: ridge.crest, aground: sum((s) => s.aground), lost: sum((s) => s.lost), arrivals: sum((s) => s.nav.arrivals), hits: sum((s) => s.nav.hits), subHits: sum((s) => s.nav.subHits), noRoute: sum((s) => (s.nav.noRoute ? 1 : 0)) };
}
/** Seed by seed, then arm. */
export function evaluate(seeds, o) { const out = []; for (const s of seeds) for (const arm of Object.keys(ARMS)) out.push(fly(s, arm, o)); return out; }
/** The same list in the same order, one worker thread a processor (a tank takes most of a minute): each takes the next seed when it is free. */
export function evaluateAll(seeds, o, threads = Math.min(seeds.length, os.availableParallelism())) {
    const got = new Map(), left = [...seeds];
    return Promise.all(Array.from({ length: threads }, () => new Promise((done, fail) => {
        const w = new Worker(new URL(import.meta.url), { workerData: { ridgeStudy: o || {} } }), next = () => { if (left.length) w.postMessage(left.shift()); else w.terminate().then(done, fail); };
        w.on("message", ({ seed, rows }) => { got.set(seed, rows); next(); }); w.on("error", fail); next();
    }))).then(() => seeds.flatMap((s) => got.get(s)));
}
if (!isMainThread && workerData && workerData.ridgeStudy) parentPort.on("message", (seed) => parentPort.postMessage({ seed, rows: evaluate([seed], workerData.ridgeStudy) }));

export function judge(rows) {
    const at = (arm) => rows.filter((r) => r.arm === arm), total = (arm, k) => at(arm).reduce((a, r) => a + r[k], 0), sums = Object.fromEntries(Object.keys(ARMS).map((arm) => [arm, Object.fromEntries(["aground", "lost", "arrivals", "hits", "subHits", "noRoute"].map((k) => [k, total(arm, k)]))]));
    /** In how many tanks `b` has fewer of `k` than `a`, in how many more, and the sign test. */
    const fewer = (a, b, k) => { const w = new Map(at(b).map((r) => [r.seed, r[k]])); let less = 0, more = 0; for (const r of at(a)) { const v = w.get(r.seed); if (v < r[k]) less++; else if (v > r[k]) more++; } return { less, more, p: signTest(less, more) }; };
    const boats = fewer("look20", "look40", "aground"), far = fewer("look40", "look60", "aground"), ice = fewer("look40", "look40+ice", "hits"), good = (f) => f.less > f.more && f.p <= BARS.p;
    const helps = good(ice) && sums["look40+ice"].arrivals >= BARS.arrivals * sums.look40.arrivals;
    const further = sums.look60.aground <= BARS.share * sums.look40.aground && good(far);
    return { sums, boats, far, further, ice, matters: sums.blind.aground >= BARS.matters, saves: sums.look40.aground <= BARS.share * sums.look20.aground && good(boats), helps, page: `${further ? "look60" : "look40"}${helps ? "+ice" : ""}` };
}
export const expectations = (j) => [["T1 THE RIDGE MATTERS", 95, j.matters], ["T2 look40 loses at most 3 on the floor", 65, j.sums.look40.aground <= BARS.t2], ["T3 LOOKING SAVES BOATS", 60, j.saves], ["T4 THE ICE RULE HELPS", 45, j.helps], ["T5 look40 arrives at least as often as look20", 60, j.sums.look40.arrivals >= j.sums.look20.arrivals], ["T6 look60 in place of look40 on the page", 65, j.further]];
export function lines(rows) {
    const j = judge(rows), L = Object.entries(j.sums).map(([arm, x]) => `  ${arm.padEnd(10)}  aground ${x.aground}  lost ${x.lost}  arrivals ${x.arrivals}  contacts ${x.hits}  contacts between subs ${x.subHits}  without a route at the end ${x.noRoute}`), s = (f) => `fewer in ${f.less} tanks, more in ${f.more}, p ${f.p.toPrecision(2)}`;
    L.push(`  aground, look40 against look20: ${s(j.boats)}`, `  aground, look60 against look40: ${s(j.far)}`, `  contacts, look40+ice against look40: ${s(j.ice)}`, `THE RIDGE MATTERS: ${j.matters ? "YES" : "NO"}; LOOKING SAVES BOATS: ${j.saves ? "YES" : "NO"}; THE ICE RULE HELPS: ${j.helps ? "YES" : "NO"}; the page uses ${j.page}`);
    return { j, L };
}
export async function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, exists = io.exists || fs.existsSync, file = path.join(ENG, OUT); let set = "dev", write = false;
    for (let i = 0; i < argv.length; i++) {
        if (argv[i] === "--write") write = true;
        else if (argv[i] === "--set") { set = argv[++i]; if (!Object.hasOwn(SETS, set ?? "")) { err(`subTankRidgeStudy: --set needs one of ${Object.keys(SETS).join(", ")}`); return 2; } }
        else { err(`subTankRidgeStudy: unknown argument ${JSON.stringify(argv[i])}`); return 2; }
    }
    if (write && set !== "held46") { err("subTankRidgeStudy: --write goes with --set held46 only"); return 2; }
    if (write && exists(file)) { err(`subTankRidgeStudy: ${OUT} is there already: the set is flown once`); return 2; }
    const rows = !write && set === "held46" && exists(file) && !io.rows ? fs.readFileSync(file, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : await (io.rows || evaluateAll)(SETS[set]);
    if (write) { writeFile(file, rows.map((r) => JSON.stringify(r)).join("\n") + "\n"); out(`wrote ${rows.length} tanks to ${OUT}; not read here: run it again without --write`); return 0; }
    out(`${set.toUpperCase()}: ${SETS[set].length} tanks an arm, ${SUBS} couriers, ${SECONDS} s (${set === "held46" ? "the registered read" : "a sanity run of the code, not a result"})`);
    const { j, L } = lines(rows); for (const l of L) out(l);
    if (set === "held46") for (const [l, p, held] of expectations(j)) out(`  ${held ? "HELD  " : "MISSED"} ${l} (forecast ${p} percent)`);
    return 0;
}
