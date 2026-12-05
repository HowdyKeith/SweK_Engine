// WebGLEngine/tools/ship/flyLearnedCourierHeld.mjs -- UNNUMBERED (export-free on purpose: the command; the library is brain/learnedCourier.mjs, held by brain/learnedCourier-selfcheck.mjs)
//   node tools/ship/flyLearnedCourierHeld.mjs [--workers 4]                flies ROUND 24's HELD set (brain/SUB_STATIONS_WIP.md section 52) ONCE: DEAR, COND and BUDGET on each of 227001-227096, to brain/dearHeld.jsonl
//   node tools/ship/flyLearnedCourierHeld.mjs --round 25 [--workers 4]     flies ROUND 25's (section 54) ONCE: BLOW, COND, BUDGET and HOLD-C on each of 229001-229096, to brain/blowHeld.jsonl
//   node tools/ship/flyLearnedCourierHeld.mjs [--round 25] --read          reads it: verdict15 (the learner against COND at the MISSION'S price), and what the section lists as reported
// It prints nothing of what it flew; the file is committed unread, then read once. A second flight is refused. (Round 18's own HELD flier was a script never committed; this is round 24's, and round 25's.)
"use strict";
import fs from "node:fs";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as L from "../../brain/learnedCourier.mjs";
import * as BC from "../../brain/breachCourierTask.mjs";

const ROUNDS = {
    24: { out: "dearHeld.jsonl", crews: ["DEAR", "COND", "BUDGET"], learner: "DEAR", frozen: "learnedCourierDear.json", held: L.R24_HELD_SET, units: ["SURFACE", "DROP"] },
    25: { out: "blowHeld.jsonl", crews: ["BLOW", "COND", "BUDGET", "HOLD-C"], learner: "BLOW", frozen: "learnedCourierBlow.json", held: L.R25_HELD_SET, units: ["SURFACE", "DROP", "BLOW"] },
};
const thetaOf = (file) => JSON.parse(fs.readFileSync(new URL("../../brain/" + file, import.meta.url), "utf8")).theta;
const flyOne = (seed, crew, th) => {
    const r = crew === "COND" || crew === "HOLD-C" ? BC.run(seed, crew) : crew === "BLOW" ? { ...L.runBlow(seed, th.BLOW), crew } : { ...L.runLearned(seed, th[crew]), crew };
    return { seed, crew, goals: r.goals, survived: r.survived, lostAt: r.lostAt, status: r.status, surfacedAfterBreachS: r.surfacedAfterBreachS, released: r.released, ...(crew === "BLOW" ? { blowTicks: r.blowTicks, ticks: r.ticks } : {}) };
};

if (!isMainThread) {
    const R = ROUNDS[workerData.round], th = { BUDGET: thetaOf("learnedCourierBudget.json"), [R.learner]: thetaOf(R.frozen) };
    parentPort.on("message", ({ id, seed, crew }) => parentPort.postMessage({ id, rec: flyOne(seed, crew, th) }));
} else {
    const { parseOrExit } = await import("./cliArgs.mjs");
    const cli = parseOrExit("flyLearnedCourierHeld", { values: { "--workers": "number", "--round": "number" }, flags: ["--read"] }), n = cli.values["--workers"] || 4, round = cli.values["--round"] || 24;
    if (!ROUNDS[round]) { console.error(`[flyLearnedCourierHeld] --round is 24 or 25, got ${round}`); process.exit(2); }
    const R = ROUNDS[round], OUT = new URL("../../brain/" + R.out, import.meta.url), X = R.learner;
    if (cli.flags.has("--read")) {
        const recs = fs.readFileSync(OUT, "utf8").trim().split("\n").map((l) => JSON.parse(l)), of = (c) => R.held.map((s) => recs.find((r) => r.seed === s && r.crew === c));
        const Lx = of(X), C = of("COND"), v = L.verdict15({ PRICED: Lx, COND: C });
        const name = (w, y) => w.replace(/PRICED/g, X).replace(/COND/g, y);
        console.log(`THE VERDICT (verdict15 at the mission's price, ${v.n} pairs): ${name(v.verdict, "COND")} on the mission value (${X} more ${v.pairs.value.aMore}, COND more ${v.pairs.value.bMore}; p ${X} ${v.pairs.value.pA.toExponential(2)}, p COND ${v.pairs.value.pB.toExponential(2)})`);
        console.log(`  goals: ${name(v.goals, "COND")} (${v.pairs.goals.aMore} to ${v.pairs.goals.bMore}); survival: ${name(v.survival, "COND")} (${v.pairs.survived.aMore} to ${v.pairs.survived.bMore})`);
        for (const k of R.crews) { const rs = of(k), lost = rs.filter((r) => !r.survived), by = {}; for (const r of lost) by[r.status] = (by[r.status] || 0) + 1;
            console.log(`  ${k}: kept ${rs.length - lost.length}/96 (lost: ${JSON.stringify(by)}), mean goals ${(rs.reduce((a, r) => a + r.goals, 0) / 96).toFixed(3)}, mean value ${(rs.reduce((a, r) => a + L.missionValue(r), 0) / 96).toFixed(3)}${round === 24 ? `, at the doubled price ${(rs.reduce((a, r) => a + L.missionValueAt(r, L.DEAR_PRICE.rate), 0) / 96).toFixed(3)}` : ""}, mean surfaced after the breach ${(rs.reduce((a, r) => a + r.surfacedAfterBreachS, 0) / 96).toFixed(0)} s`); }
        for (const k of R.crews.filter((c) => c !== X && c !== "COND")) { const vb = L.verdict15({ PRICED: Lx, COND: of(k) });
            console.log(`REPORTED, ${X} against ${k}: value ${name(vb.verdict, k)} (${vb.pairs.value.aMore} to ${vb.pairs.value.bMore}), goals ${name(vb.goals, k)} (${vb.pairs.goals.aMore} to ${vb.pairs.goals.bMore}), survival ${name(vb.survival, k)} (${vb.pairs.survived.aMore} to ${vb.pairs.survived.bMore})`); }
        if (round === 25) { const share = (rs) => (rs.length ? (rs.reduce((a, r) => a + r.blowTicks, 0) / Math.max(1, rs.reduce((a, r) => a + r.ticks, 0))).toFixed(4) : "none"), fired = Lx.filter((r) => r.blowTicks > 0).length;
            console.log(`  BLOW fired in ${fired}/96 runs; the share of ticks it fired: kept runs ${share(Lx.filter((r) => r.survived))}, lost runs ${share(Lx.filter((r) => !r.survived))}`); }
        const J = JSON.parse(fs.readFileSync(new URL("../../brain/" + R.frozen, import.meta.url), "utf8"));
        console.log(`THE WEIGHTS (${R.units.join(", then ")}; features ${L.FEATURES.join(", ")}): ${R.units.map((_, u) => JSON.stringify(J.theta.slice(u * L.NF, (u + 1) * L.NF).map((w) => +w.toFixed(2)))).join(" ")}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error(`[flyLearnedCourierHeld] brain/${R.out} is already there -- round ${round}'s HELD set has been flown once and is not flown again`); process.exit(1); }
    thetaOf(R.frozen);   // refuses before any seed if the frozen captain is not there
    const pool = Array.from({ length: n }, () => new Worker(new URL(import.meta.url), { workerData: { round } })), waiting = new Map(); let next = 0, rr = 0;
    for (const w of pool) w.on("message", ({ id, rec }) => { waiting.get(id)(rec); waiting.delete(id); });
    const jobs = R.held.flatMap((seed) => R.crews.map((crew) => ({ seed, crew })));
    const recs = await Promise.all(jobs.map((j) => new Promise((res) => { const id = next++; waiting.set(id, res); pool[rr++ % n].postMessage({ id, ...j }); })));
    fs.writeFileSync(OUT, recs.map((r) => JSON.stringify(r)).join("\n") + "\n");
    console.error(`[flyLearnedCourierHeld] wrote brain/${R.out} (${recs.length} runs)`);
    for (const w of pool) await w.terminate();
}
