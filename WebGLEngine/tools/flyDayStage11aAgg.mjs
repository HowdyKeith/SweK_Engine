#!/usr/bin/env node
// WebGLEngine/tools/flyDayStage11aAgg.mjs -- stage 11a's reader (brain/FLY_DAY_DEMO_WIP.md 19.3), committed before the registered run.
//   node tools/flyDayStage11aAgg.mjs brain/flyDay-stage11a.node.json
// Checks the run file's shape, then prints the plume's statistics, each condition's successes and classes, FULL's success by every 10 s and its ON and OFF by distance from the midline, the six
// rows and the verdict, and the forecasts' Brier score. A try-out file is read the same way and labelled as one.
"use strict";
import { readFileSync } from "node:fs";
import * as P from "../brain/flyPlume.mjs";

const file = process.argv[2];
if (!file) { console.error("usage: node tools/flyDayStage11aAgg.mjs <run file>"); process.exit(2); }
const run = JSON.parse(readFileSync(file, "utf8")), registered = run.kind === "registered";
const bad = P.runShapeOk(run, registered || !run.seeds ? {} : { trials: run.seeds.trials, seed0: run.seeds.seed0, samples: run.samples });
if (bad.length) { console.log(`SHAPE: the run file is not whole (${bad.length} faults): ${bad.slice(0, 8).join("; ")}`); process.exit(1); }
const N = run.seeds.trials, pct = (n, d = N) => `${(100 * n / d).toFixed(1)}%`, f4 = (v) => (v === null ? "-" : v.toFixed(4)), L = P.PLUME.labels;
const median = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

console.log(`STAGE 11a ${registered ? "REGISTERED RUN" : "TRY-OUT (not the registered run)"}: ${file}`);
console.log(`  commit ${run.commit ? run.commit.slice(0, 9) : "?"}${run.dirty ? " (tree not clean)" : ""}, node ${run.node}, ${N} trials a condition from seed ${run.seeds.seed0}, ${run.samples} samples; run ${(run.runMs / 1000).toFixed(1)} s (load ${(run.loadMs / 1000).toFixed(1)} s)`);

// the plume
const st = run.plume.stats, h = run.plume.header;
console.log(`PLUME (${run.plume.kind})${h ? `: ${h.source}, ${h.sourceBytes} bytes, sha256 ${h.sourceSha256}; ${h.dataset} stored ${h.storedShape.join(" x ")} ${h.storedDtype}${h.swapped ? `, each frame's rows and columns swapped to the code's ${h.shape.join(" x ")}` : ""}; raw sha256 ${h.rawSha256}` : ""}`);
if (st.values !== null) console.log(`  values ${st.values}: below 0 ${st.negative} (${pct(st.negative, st.values)}), NaN ${st.nan}, infinite ${st.infinite}`);
console.log(`  AXES boxes (time-mean as sampled, columns ${P.PLUME.axes.cols.join("-")}): source (rows ${P.PLUME.axes.source.join("-")}) ${f4(st.axes.source)}; 10 cm (rows ${P.PLUME.axes.cm10.join("-")}) ${f4(st.axes.cm10)}; 25 cm (rows ${P.PLUME.axes.cm25.join("-")}) ${f4(st.axes.cm25)}`);

// each condition
console.log("CONDITIONS (success by sample 2700 and by 3600; classes at 2700; median latency of the successes by 2700)");
for (const k of P.PLUME.conditions) {
    const t = run.conditions[k].trials, c27 = P.countBy(t, P.PLUME.scoreAt), c36 = P.countBy(t, run.samples), cls = { SUCCESS: 0, FAILED: 0, MISSED: 0 };
    for (const x of t) cls[x.cls]++;
    const lat = median(t.filter((x) => P.successBy(x)).map((x) => x.found / P.PLUME.hz));
    console.log(`  ${L[k].padEnd(9)} ${String(c27).padStart(4)} of ${N} (${pct(c27)}) by 2700; ${String(c36).padStart(4)} (${pct(c36)}) by ${run.samples}; SUCCESS ${pct(cls.SUCCESS)}, FAILED ${pct(cls.FAILED)}, MISSED ${pct(cls.MISSED)}; latency ${lat === null ? "-" : lat.toFixed(1) + " s"}`);
}
console.log(`  (the paper's model: 66% within 2 cm, 17% "searched but failed", 17% "missed", n = 500; its classes are not defined, and mine are 19.2's)`);

// FULL's curve and bins
const full = run.conditions.FULL.trials, curve = [];
for (let s = P.PLUME.curveEvery; s <= run.samples; s += P.PLUME.curveEvery) curve.push(`${s / P.PLUME.hz}s ${pct(P.countBy(full, s))}`);
console.log(`FULL's success by time: ${curve.join(", ")}`);
const b = run.bins;
console.log(`FULL's mean ON and OFF by |x| (1-cm bins from the midline, samples 1-2700 inside the frame): ${b.on.map((v, i) => `${i}-${i + 1} cm: ON ${f4(v)} OFF ${f4(b.off[i])} (n ${b.count[i]})`).join("; ")}`);
console.log(`FULL's whole trials: ${run.whole.map((w, i) => `${w.seed} ${full[i].cls}${full[i].found ? ` at ${full[i].found}` : ""}`).join(", ")}`);

// the rows
const { counts: c, bounds: B, rows } = P.rowsOf(run), c36full = P.countBy(full, run.samples);
const say = (ok) => (ok ? "HOLDS" : "MISSES");
console.log("ROWS (19.3)");
console.log(`  AXES (integrity)  source ${f4(st.axes.source)} > 10 cm ${f4(st.axes.cm10)} > 25 cm ${f4(st.axes.cm25)}: ${say(rows.AXES)}`);
console.log(`  PORT              FULL ${c.FULL} of ${N} by 2700, in ${B.port[0]}..${B.port[1]}: ${say(rows.PORT)}  (by ${run.samples}: ${c36full}, ${c36full >= B.port[0] && c36full <= B.port[1] ? "inside" : "outside"} the band)`);
console.log(`  NO-ODOUR          ${c["NO-ODOUR"]} <= ${B.noOdour}: ${say(rows["NO-ODOUR"])}`);
console.log(`  WIND-OFF          ${c["WIND-OFF"]} <= ${B.windOff}: ${say(rows["WIND-OFF"])}`);
console.log(`  ON×0              ${c.ONx0} <= ${B.onX0}: ${say(rows["ON×0"])}`);
console.log(`  OFF×0             FULL ${c.FULL} - OFF×0 ${c.OFFx0} = ${c.FULL - c.OFFx0} >= ${B.offX0}: ${say(rows["OFF×0"])}`);
const verdict = P.verdictOf(rows);
console.log(`VERDICT: ${verdict}${registered ? "" : " (a try-out: not the registered verdict)"}`);

// the forecasts
const fc = P.PLUME.forecasts, out = { ...rows, SUPPORTED: verdict === "SUPPORTED" }, keys = rows.AXES ? [...P.PLUME.rows, "SUPPORTED"] : ["AXES"];
const terms = keys.map((k) => [k, (fc[k] - (out[k] ? 1 : 0)) ** 2]), sum = terms.reduce((s, [, v]) => s + v, 0);
console.log(`BRIER over ${keys.length}${rows.AXES ? "" : " (AXES missed: nothing else is weighed)"}: ${(sum / keys.length).toFixed(4)} (sum ${sum.toFixed(4)}; ${terms.map(([k, v]) => `${k} ${v.toFixed(4)}`).join(", ")})`);
