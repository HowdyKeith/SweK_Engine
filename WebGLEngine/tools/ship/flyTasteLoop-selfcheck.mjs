// WebGLEngine/tools/ship/flyTasteLoop-selfcheck.mjs -- 2026-12-29 -- STAGE 19c (brain/FLY_DAY_DEMO_WIP.md section 41): holds tools/flyTasteLoop.mjs. The cut touches one loop and nothing else, a trial that passes the bar is stopped and says so, the rows are the registered ones and each can miss, and what is recorded reads as the note says.
// NOT MEASURED here: the run itself (it needs his 165,000-cell graph, which is not in the tree).
"use strict";
import fs from "node:fs";
import * as R from "../flyTasteLoop.mjs";
import * as T from "../../brain/flyTaste.mjs";
let fails = 0; const ok = (n, c, d = "") => { console.log(`${c ? "  PASS  " : "  FAIL  "}${n}${d ? "  -- " + d : ""}`); if (!c) fails++; }, ENG = new URL("../../", import.meta.url), note = fs.readFileSync(new URL("brain/FLY_DAY_DEMO_WIP.md", ENG), "utf8"), sec = note.slice(note.indexOf("## 41. "));
// a made-up brain: 0 is driven, 1 and 2 excite each other, 3 is downstream (its MN9)
const net = { n: 4, rowPtr: Uint32Array.from([0, 1, 3, 4, 4]), col: Uint32Array.from([1, 2, 3, 1]), cnt: Float32Array.from([400, 900, 300, 900]) }, types = ["a", "loop", "loop", "z"], half = R.cutLoop(net, types, "loop", 0.5);
ok("the cut takes the two synapse counts inside the loop and no other", half.synapses === 1800 && [...half.cnt].join() === "400,450,300,450" && [...net.cnt].join() === "400,900,300,900" && [...R.cutLoop(net, types, null, 0.5).cnt].join() === "400,900,300,900", [...half.cnt].join(" "));
const p = T.paramsOf(T.weightOf(T.ARMS[0], 1)), go = (cnt, bar) => R.trial({ ...net, E: 4, cnt }, { drive: [0], silence: [], mn9: [3, 2] }, { arm: 0, seed: 1, hz: 150, p, bar, steps: 5000 }), on = go(net.cnt, 1e9), off = go(R.cutLoop(net, types, "loop", 0).cnt, 1e9), cut = go(net.cnt, 20);
ok("a loop that holds itself up fires more than one that is cut", on.spikes > 1.5 * off.spikes && off.spikes > 0, `${on.spikes} and ${off.spikes} spikes`); ok("MN9's two cells are counted each by itself", on.mn9[0] > 0 && on.mn9[1] > off.mn9[1] && off.mn9[1] === 0, on.mn9.join(" and "));
ok("a trial that passes the bar is stopped there and says that it ran away", cut.ran && cut.steps < 5000 && !on.ran && on.steps === 5000, `after ${cut.steps / 10} ms`);
const k = JSON.parse(fs.readFileSync(new URL(R.LOOP.circuit, ENG))).scale.k, f = R.factorOf(k); ok("the factor is the registered one", Math.abs(f - 0.8151) < 5e-5 && sec.includes("0.8151"), f.toFixed(4));
for (const [id, q] of Object.entries(R.LOOP.forecast)) ok(`${id}'s forecast is the note's`, new RegExp(`\\*\\*${id}\\*\\*.*\\| ${q.toFixed(2)} \\|`).test(sec), q.toFixed(2));
// made-up runs: ran away in so many trials of each arm, and MN9's spikes
const made = (ran, hz) => R.ARMS.flatMap((_, arm) => R.LOOP.seeds.map((seed, i) => ({ arm, seed, spikes: 1, steps: 1, ran: i < ran[arm], mn9: [2 * hz[arm], 0] }))), H = [0, 0, 0, 30, 30, 5], s = (r, h = H) => R.score(made(r, h));
ok("a run that shows it is SUPPORTED, with every row", s([8, 0, 7, 0, 0, 0]).claim === "SUPPORTED" && Object.values(s([8, 0, 7, 0, 0, 0]).rows).every((x) => x.held));
ok("...one where the loop changes nothing is REFUTED", s([8, 6, 7, 0, 0, 0]).claim === "REFUTED"); ok("...and one where any cut would do, or bitter does no harm, is UNDECIDED", s([8, 0, 2, 0, 0, 0]).claim === "UNDECIDED" && s([3, 0, 7, 0, 0, 0]).claim === "UNDECIDED");
ok("HOLDS is not weighed when sugar does not work or both run away", s([8, 0, 7, 0, 0, 0], [0, 0, 0, 30, 10, 5]).rows.HOLDS.held === null && s([8, 0, 7, 0, 0, 2]).rows.HOLDS.held === null && s([8, 0, 7, 0, 0, 0], [0, 0, 0, 30, 30, 25]).rows.HOLDS.held === false); ok("a run with a trial missing is not read", R.score(made([8, 0, 7, 0, 0, 0], H).slice(1)).claim === "NOT READ");
const at = new URL(R.LOOP.file, ENG); if (fs.existsSync(at)) {
    const j = JSON.parse(fs.readFileSync(at)), r = R.score(j.trials); ok("the recorded run is the registered one", j.section === 41 && j.graph.startsWith(R.LOOP.graph) && j.factor === f && r.whole && j.trials.length === 60);
    ok("...and reads as the note says", !sec.includes("### 41.4") || (sec.includes(`**${r.claim}**`) && Object.entries(r.rows).every(([id, x]) => new RegExp(`\\| ${id} \\| \\*\\*${x.held === null ? "NOT WEIGHED" : x.held ? "CAME" : "MISSED"}\\*\\*`).test(sec))), r.claim);
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass"); process.exit(fails ? 1 : 0);
