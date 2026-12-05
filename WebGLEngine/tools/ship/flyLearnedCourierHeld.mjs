// WebGLEngine/tools/ship/flyLearnedCourierHeld.mjs -- UNNUMBERED (export-free on purpose: the command; the library is brain/learnedCourier.mjs, held by brain/learnedCourier-selfcheck.mjs)
//   node tools/ship/flyLearnedCourierHeld.mjs [--workers 4]           flies ROUND 24's HELD set (brain/SUB_STATIONS_WIP.md section 52) ONCE: DEAR, COND and BUDGET on each of 227001-227096, to brain/dearHeld.jsonl
//   node tools/ship/flyLearnedCourierHeld.mjs --read                   reads it: verdict15 (DEAR against COND at the MISSION'S price), and what section 52 lists as reported
// It prints nothing of what it flew; the file is committed unread, then read once. A second flight is refused. (Round 18's own HELD flier was a script never committed; this is round 24's.)
"use strict";
import fs from "node:fs";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import * as L from "../../brain/learnedCourier.mjs";
import * as BC from "../../brain/breachCourierTask.mjs";

const OUT = new URL("../../brain/dearHeld.jsonl", import.meta.url), CREWS = ["DEAR", "COND", "BUDGET"];
const thetaOf = (file) => JSON.parse(fs.readFileSync(new URL("../../brain/" + file, import.meta.url), "utf8")).theta;
const flyOne = (seed, crew, th) => { const r = crew === "COND" ? BC.run(seed, "COND") : { ...L.runLearned(seed, th[crew]), crew };
    return { seed, crew, goals: r.goals, survived: r.survived, lostAt: r.lostAt, status: r.status, surfacedAfterBreachS: r.surfacedAfterBreachS, released: r.released }; };

if (!isMainThread) {
    const th = { DEAR: thetaOf("learnedCourierDear.json"), BUDGET: thetaOf("learnedCourierBudget.json") };
    parentPort.on("message", ({ id, seed, crew }) => parentPort.postMessage({ id, rec: flyOne(seed, crew, th) }));
} else {
    const { parseOrExit } = await import("./cliArgs.mjs");
    const cli = parseOrExit("flyLearnedCourierHeld", { values: { "--workers": "number" }, flags: ["--read"] }), n = cli.values["--workers"] || 4;
    if (cli.flags.has("--read")) {
        const recs = fs.readFileSync(OUT, "utf8").trim().split("\n").map((l) => JSON.parse(l)), of = (c) => L.R24_HELD_SET.map((s) => recs.find((r) => r.seed === s && r.crew === c));
        const D = of("DEAR"), C = of("COND"), B = of("BUDGET"), v = L.verdict15({ PRICED: D, COND: C }), vb = L.verdict15({ PRICED: D, COND: B });
        const name = (w, x) => w.replace(/PRICED/g, "DEAR").replace(/COND/g, x);
        console.log(`THE VERDICT (verdict15 at the mission's price, ${v.n} pairs): ${name(v.verdict, "COND")} on the mission value (DEAR more ${v.pairs.value.aMore}, COND more ${v.pairs.value.bMore}; p DEAR ${v.pairs.value.pA.toExponential(2)}, p COND ${v.pairs.value.pB.toExponential(2)})`);
        console.log(`  goals: ${name(v.goals, "COND")} (${v.pairs.goals.aMore} to ${v.pairs.goals.bMore}); survival: ${name(v.survival, "COND")} (${v.pairs.survived.aMore} to ${v.pairs.survived.bMore})`);
        for (const [k, rs] of [["DEAR", D], ["COND", C], ["BUDGET", B]]) { const lost = rs.filter((r) => !r.survived), by = {}; for (const r of lost) by[r.status] = (by[r.status] || 0) + 1;
            console.log(`  ${k}: kept ${rs.length - lost.length}/96 (lost: ${JSON.stringify(by)}), mean goals ${(rs.reduce((a, r) => a + r.goals, 0) / 96).toFixed(3)}, mean value ${(rs.reduce((a, r) => a + L.missionValue(r), 0) / 96).toFixed(3)}, at the doubled price ${(rs.reduce((a, r) => a + L.missionValueAt(r, L.DEAR_PRICE.rate), 0) / 96).toFixed(3)}, mean surfaced after the breach ${(rs.reduce((a, r) => a + r.surfacedAfterBreachS, 0) / 96).toFixed(0)} s`); }
        console.log(`REPORTED, DEAR against round 18's BUDGET: value ${name(vb.verdict, "BUDGET")} (${vb.pairs.value.aMore} to ${vb.pairs.value.bMore}), goals ${name(vb.goals, "BUDGET")} (${vb.pairs.goals.aMore} to ${vb.pairs.goals.bMore}), survival ${name(vb.survival, "BUDGET")} (${vb.pairs.survived.aMore} to ${vb.pairs.survived.bMore})`);
        const J = JSON.parse(fs.readFileSync(new URL("../../brain/learnedCourierDear.json", import.meta.url), "utf8"));
        console.log(`THE WEIGHTS (SURFACE, then DROP; features ${L.FEATURES.join(", ")}): ${JSON.stringify(J.theta.slice(0, L.NF).map((w) => +w.toFixed(2)))} ${JSON.stringify(J.theta.slice(L.NF).map((w) => +w.toFixed(2)))}`);
        process.exit(0);
    }
    if (fs.existsSync(OUT)) { console.error("[flyLearnedCourierHeld] brain/dearHeld.jsonl is already there -- round 24's HELD set has been flown once and is not flown again"); process.exit(1); }
    thetaOf("learnedCourierDear.json");   // refuses before any seed if the frozen captain is not there
    const pool = Array.from({ length: n }, () => new Worker(new URL(import.meta.url))), waiting = new Map(); let next = 0, rr = 0;
    for (const w of pool) w.on("message", ({ id, rec }) => { waiting.get(id)(rec); waiting.delete(id); });
    const jobs = L.R24_HELD_SET.flatMap((seed) => CREWS.map((crew) => ({ seed, crew })));
    const recs = await Promise.all(jobs.map((j) => new Promise((res) => { const id = next++; waiting.set(id, res); pool[rr++ % n].postMessage({ id, ...j }); })));
    fs.writeFileSync(OUT, recs.map((r) => JSON.stringify(r)).join("\n") + "\n");
    console.error(`[flyLearnedCourierHeld] wrote brain/dearHeld.jsonl (${recs.length} runs)`);
    for (const w of pool) await w.terminate();
}
