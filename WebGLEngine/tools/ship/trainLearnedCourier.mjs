// WebGLEngine/tools/ship/trainLearnedCourier.mjs -- UNNUMBERED (export-free on purpose: the command; the library is brain/learnedCourier.mjs, held by brain/learnedCourier-selfcheck.mjs)
//   node tools/ship/trainLearnedCourier.mjs [--workers 4] [--round 15|18|24|25] [--write]
// 2026-12-06 -- `--round 26` trains ROUND 26 (section 56): the blow-stop captain (theta 31, L.learnedBlowStopCaptain: BLOW also reads HELD, the seconds it has been held) at the mission's price, ES seed 9026 on round 26's 32 TRAIN seeds, frozen to brain/learnedCourierBlowStop.json.
// 2026-12-05 -- `--round 25` trains ROUND 25 (section 54): the blow captain (theta 30, L.learnedBlowCaptain) at the mission's price, round 18's ES numbers with seed 9025 on round 25's 32 TRAIN seeds, frozen to brain/learnedCourierBlow.json.
// 2026-12-05 -- `--round 24` trains ROUND 24 (section 52): round 18's ES numbers with seed 9024 on round 24's 32 TRAIN seeds, a lost boat priced at TWICE the mission's rate (L.DEAR_PRICE), frozen to brain/learnedCourierDear.json.
// 2026-11-25 -- `--round 18` trains ROUND 18 (section 35): round 15's mission value with ES18 (40 generations, seed 9018) on round 18's 32 TRAIN seeds, frozen to brain/learnedCourierBudget.json.
// 2026-11-20 -- `--round 15` trains ROUND 15 (section 31): the mission value as the fitness, ES seed 9015, round 15's TRAIN and SELECTION sets, frozen to brain/learnedCourierPriced.json. Without it, round 11 as it was.
// ROUND 11 OF THE SUBMARINE STATIONS (brain/SUB_STATIONS_WIP.md section 27): the registered training -- the (mu, lambda) ES on the TRAIN seeds, then the choice on the SELECTION seeds -- with each fitness split across worker
// threads by seed (each worker returns the sum over its seeds; the total is the same number whatever order they answer in). With --write it freezes the chosen captain to brain/learnedCourier.json. It flies no HELD seed.
"use strict";
import fs from "node:fs";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import * as L from "../../brain/learnedCourier.mjs";

if (!isMainThread) {
    parentPort.on("message", ({ id, theta, seeds, priced, dear, blow, stop }) => parentPort.postMessage({ id, f: stop ? L.fitnessBlowStop(theta, seeds) : blow ? L.fitnessBlow(theta, seeds) : dear ? L.fitnessDear(theta, seeds) : priced ? L.fitnessPriced(theta, seeds) : L.fitness(theta, seeds) }));
} else {
    const { parseOrExit } = await import("./cliArgs.mjs");
    const cli = parseOrExit("trainLearnedCourier", { values: { "--workers": "number", "--round": "number" }, flags: ["--write"] }), n = cli.values["--workers"] || 4, t0 = Date.now();
    const round = cli.values["--round"] || 11; if (![11, 15, 18, 24, 25, 26].includes(round)) { console.error(`[trainLearnedCourier] --round is 11, 15, 18, 24, 25 or 26, got ${round}`); process.exit(2); }
    const priced = round !== 11, dear = round === 24, blow = round === 25, stop = round === 26, ES = stop ? L.ES26 : blow ? L.ES25 : dear ? L.ES24 : round === 18 ? L.ES18 : priced ? L.ES15 : L.ES, TRAIN = stop ? L.R26_TRAIN_SET : blow ? L.R25_TRAIN_SET : dear ? L.R24_TRAIN_SET : round === 18 ? L.R18_TRAIN_SET : priced ? L.R15_TRAIN_SET : L.TRAIN_SET, SELECTION = stop ? L.R26_SELECTION_SET : blow ? L.R25_SELECTION_SET : dear ? L.R24_SELECTION_SET : round === 18 ? L.R18_SELECTION_SET : priced ? L.R15_SELECTION_SET : L.SELECTION_SET;
    const pool = Array.from({ length: n }, () => new Worker(new URL(import.meta.url))), waiting = new Map(); let next = 0;
    for (const w of pool) w.on("message", ({ id, f }) => { waiting.get(id)(f); waiting.delete(id); });
    const ask = (w, theta, seeds) => new Promise((res) => { const id = next++; waiting.set(id, res); w.postMessage({ id, theta, seeds, priced, dear, blow, stop }); });
    let rr = 0;
    const fit = async (theta, seeds) => { const parts = Array.from({ length: n }, (_, k) => seeds.filter((_, i) => i % n === k)).filter((p) => p.length); const fs2 = await Promise.all(parts.map((p) => ask(pool[rr++ % n], theta, p))); return fs2.reduce((a, b) => a + b, 0); };
    console.log(`[trainLearnedCourier] round ${round}${stop ? " (the mission value; the blow told how long it has been held, theta 31)" : blow ? " (the mission value; the blow as a third unit, theta 30)" : dear ? " (the mission value at twice the mission's price on a lost boat)" : priced ? " (the mission value)" : ""}: ES mu ${ES.mu}, lambda ${ES.lambda}, sigma ${ES.sigma0} halving every ${ES.halveEvery}, ${ES.generations} generations, seed ${ES.seed}; ${TRAIN.length} TRAIN runs; ${n} workers`);
    const { parents, history } = await L.train({ seeds: TRAIN, es: ES, fit, nw: stop ? L.NW_STOP : blow ? L.NW3 : L.NW, onGen: (h) => console.log(`[trainLearnedCourier] gen ${String(h.gen).padStart(2)}  best ${h.best.toFixed(3)}  sigma ${h.sigma}  (${((Date.now() - t0) / 1000).toFixed(0)} s)`) });
    const chosen = await L.select(parents, { seeds: SELECTION, fit });
    console.log(`[trainLearnedCourier] chosen on ${SELECTION.length} SELECTION runs: selection fitness ${chosen.selFit.toFixed(3)}, train fitness ${chosen.trainFit.toFixed(3)}`);
    console.log(`[trainLearnedCourier] theta ${JSON.stringify(chosen.theta.map((w) => +w.toFixed(4)))}`);
    if (cli.flags.has("--write")) {
        const file = stop ? "learnedCourierBlowStop.json" : blow ? "learnedCourierBlow.json" : dear ? "learnedCourierDear.json" : round === 18 ? "learnedCourierBudget.json" : priced ? "learnedCourierPriced.json" : "learnedCourier.json";
        fs.writeFileSync(new URL("../../brain/" + file, import.meta.url), JSON.stringify({ schema: 1, round, registered: stop ? "brain/SUB_STATIONS_WIP.md section 56" : blow ? "brain/SUB_STATIONS_WIP.md section 54" : dear ? "brain/SUB_STATIONS_WIP.md section 52" : round === 18 ? "brain/SUB_STATIONS_WIP.md section 35" : priced ? "brain/SUB_STATIONS_WIP.md section 31" : "brain/SUB_STATIONS_WIP.md section 27", features: L.FEATURES, ...(stop ? { units: ["SURFACE", "DROP", "BLOW"], blowFeatures: L.BLOW_STOP_FEATURES } : blow ? { units: ["SURFACE", "DROP", "BLOW"] } : {}), es: ES, ...(dear ? { price: L.DEAR_PRICE, verdictPrice: L.PRICE } : priced ? { price: L.PRICE } : {}), train: TRAIN.length, selection: SELECTION.length, theta: chosen.theta, trainFit: chosen.trainFit, selFit: chosen.selFit, history }, null, 1) + "\n");
        console.log(`[trainLearnedCourier] wrote brain/${file}`);
    }
    for (const w of pool) await w.terminate();
}
