// WebGLEngine/tools/ship/headToHead167-selfcheck.mjs -- the gate for Round H167 (H149, H150, H152, H158-H162 re-graded on Brian2's rule).
// It holds the round: the recorded verdicts compared against, the step every part runs on, which records each part's references come from,
// the grading through each round's own checks and verdictOf (proved by re-grading every ORIGINAL port-rule record through H167's code with
// the original references: each original verdict must come back exactly), and the round's three checks.
// Sabotages (2026-12-18, scratch worktree, one at a time; all red by name):
//   S1 the step on the port's rule -> 2.  S2 H150 not handed the step -> 2b.  S3 H161's C from the port-rule record -> 2b.
//   S4 H152 graded against the port-rule H150 -> 3b.  S5 H162's veto from the port-rule H159 -> 3b.  S6 no row dropped -> 3c.
//   S7 a second row dropped -> 3c.  S8 H149 left out of the base rows -> 4.  S9 a recorded verdict altered -> 1, 3, 5.
//   S10 SAME by first clause only -> 5.  S11 failed checks still weighed -> 5.  S12 the base reference is H142's -> 6.
//   S13 the command skips its dependency check -> 7.  S14 H161's verdict without its reference -> GREEN at first (the default is the
//   original records, which row 3 hands it anyway); row 3d (an altered H160 record) added -> 3d.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead167.mjs";
import * as L from "../../brain/lifShiuPort.mjs";
import { RIG_H142 } from "./headToHead144.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), RES = path.join(ENG, "brain/rig-results");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const orig = (k) => path.join(RES, `head-to-head${k}.json`), load = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const vOf = (r) => (typeof r.verdict === "object" ? r.verdict.verdict : r.verdict);

ok("1 the verdicts compared against are the eight rounds' recorded verdicts, exactly", H.PARTS.every((k) => vOf(load(orig(k))) === H.ORIGINAL[k]),
   H.PARTS.filter((k) => vOf(load(orig(k))) !== H.ORIGINAL[k]).join(","));
const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H167, REGISTERED"));
ok("1b the registration names the eight rounds, the dependency sources, H166's base arm, the dropped row and V1-V3",
   ["H149", "H150", "H152", "H158", "H159", "H160", "H161", "H162"].every((x) => sec.includes(x)) && /H152 from H167's H150/.test(sec) && /H161 from H167's H159 and H160/.test(sec)
   && /H166-163 `base.trials`/.test(sec) && /H150's row 3/.test(sec) && /V1 /.test(sec) && /V2 /.test(sec) && /V3 /.test(sec));

const n = 300, net = L.randomNet(n, 7000, { seed: 4, maxCount: 60, inhibitory: 0.2 }), inp = L.inputsOf(n, { rate: Array.from({ length: n }, (_, i) => (i < 15 ? 150 : 0)) });
const go = (fn, o = {}) => { const st = L.makeState(n, 36); fn(net, inp, st, 1500, { seed: 2, ...o }); return st.spikes; };
const eq = (a, b) => a.length === b.length && a.every((q, j) => q[0] === b[j][0] && q[1] === b[j][1]);
ok("2 every part steps on the active-set step under Brian2's rule: equal to stepCpu under it, unequal to the port's rule",
   eq(go(H.step), go(L.stepCpu, { rules: "brian2" })) && !eq(go(H.step), go(L.stepCpuActive)));
const src = H.read.toString();
ok("2b read() hands every round the H167 step: each case passes o (which carries step), or p made from o, and 161 gets C from this round's 159 and 160",
   /const o = \{ step,/.test(src) && (src.match(/readOn\(graph(, ann)?, (o|p|\{ \.\.\.o)/g) || []).length === 8 && /references\(file\("159"\), file\("160"\)\)\.C/.test(src));

// 3: re-grade every ORIGINAL record through H167's grading with the ORIGINAL references (H142's trials, the port-rule records). Each
// original verdict must come back exactly, and each part must ask for exactly the records DEPENDS names.
const asked = {}, regraded = {};
for (const k of H.PARTS) {
    asked[k] = new Set();
    regraded[k] = H.gradePart(k, load(orig(k)), { base: RIG_H142, file: (d) => { asked[k].add(d); return orig(d); } });
}
const bad = H.PARTS.filter((k) => regraded[k].verdict !== H.ORIGINAL[k] || regraded[k].checks.some((c) => !c.ok && !c.dropped));
ok("3 H167's grading, given the original records and references, gives back every original verdict exactly with every kept check passing",
   bad.length === 0, bad.map((k) => `H${k}: ${regraded[k].verdict} / ${regraded[k].checks.filter((c) => !c.ok).map((c) => c.name.slice(0, 30))}`).join(" | "));
const depOk = H.PARTS.every((k) => [...asked[k]].sort().join() === (H.DEPENDS[k] || []).slice().sort().join());
ok("3b each part reads exactly the records DEPENDS names (152: 150; 160: 159; 161: 159, 160; 162: 159; the rest none)", depOk,
   H.PARTS.map((k) => `${k}:${[...asked[k]].join("+") || "-"}`).join(" "));
ok("3c only H150's row 3 is dropped, and it is the water-only row", H.PARTS.every((k) => regraded[k].checks.filter((c) => c.dropped).length === (k === "150" ? 1 : 0))
   && /water/i.test(regraded["150"].checks.find((c) => c.dropped).name));

{   // 3d: H161's verdict takes its veto rates from the H160 record it is handed: a copy whose C-silenced rate is far above the veto
    // shrinks both restorations to nothing, so the brakes must vanish.
    const tmp = path.join(fs.mkdtempSync(path.join(fs.realpathSync(path.dirname(fileURLToPath(import.meta.url))), ".h167-")), "160.json"), r160 = load(orig("160"));
    r160.vetoC = { ...r160.vetoC, shiu: r160.veto.shiu + 1e6 }; fs.writeFileSync(tmp, JSON.stringify(r160));
    let g; try { g = H.gradePart("161", load(orig("161")), { base: RIG_H142, file: (d) => (d === "160" ? tmp : orig(d)) }); } finally { fs.rmSync(path.dirname(tmp), { recursive: true, force: true }); }
    ok("3d H161's verdict reads the veto rates from the H160 record H167 hands it (a copy with C's rate raised gives SHARED, not the brakes)", g.verdict === "FIXED SIDE; SHARED", g.verdict);
}

// 4: the round's checks on synthetic grades.
const G = () => Object.fromEntries(H.PARTS.map((k) => [k, { verdict: H.ORIGINAL[k], checks: [
    { name: "1 files", ok: true, dropped: false }, { name: "2 base equals", ok: true, dropped: false },
    { name: "3 sets", ok: true, dropped: false }, { name: "4 every voltage finite", ok: true, dropped: false }] }]));
const okAll = (g) => H.checks(g).map((c) => c.ok).join();
const flip = (k, i, extra = {}) => { const g = G(); Object.assign(g[k].checks[i], { ok: false, ...extra }); return g; };
const noPart = () => { const g = G(); delete g["158"]; return g; };
ok("4 the checks: all pass on clean grades; a failing base row in a BASE_ROWS round fails V2 only; in H152 (whose row 2 is its H150 reference) V1 only;" +
   " a failing finiteness row V3 only; a failing dropped row nothing; a missing part all three",
   okAll(G()) === "true,true,true" && okAll(flip("149", 1)) === "true,false,true" && okAll(flip("152", 1)) === "false,true,true" && okAll(flip("161", 1)) === "false,true,true"
   && okAll(flip("160", 3)) === "true,true,false" && okAll(flip("158", 2)) === "false,true,true" && okAll(flip("150", 2, { dropped: true })) === "true,true,true"
   && okAll(noPart()) === "false,false,false",
   [okAll(G()), okAll(flip("149", 1)), okAll(flip("152", 1)), okAll(flip("160", 3)), okAll(noPart())].join(" | "));

// 5: verdicts.
{   const g = G(); g["162"].verdict = "SPREAD; NO K RUNAWAY"; g["149"].verdict = "SPARSE";
    const v = H.verdictOf(g, H.checks(g)), w = H.verdictOf(flip("149", 1), H.checks(flip("149", 1)));
    ok("5 SAME needs the exact string; CHANGED names only the clauses that moved; any failed check is NOT WEIGHED",
       v.weighed && v.rounds["149"].same && !v.rounds["162"].same && JSON.stringify(v.rounds["162"].moved) === '["NO K RUNAWAY"]' && /H162 CHANGED/.test(v.verdict)
       && v.verdict.split("; ").length === 8 && !w.weighed && w.verdict === "NOT WEIGHED", v.verdict);
}
{   const b = H.h166Base(), mean = b.reduce((s, t) => s + t[1], 0) / b.length;
    ok("6 the base reference is H166's Brian2-rule base arm: 10 trials, Shiu's MN9 77.2 Hz, not H142's", b.length === 10 && Math.abs(mean - 77.2) < 1e-9 && JSON.stringify(b) !== JSON.stringify(RIG_H142), mean.toFixed(2));
}
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead167Cmd.mjs"), "utf8");
ok("7 the command has no exports, refuses a part whose references are not yet written, and grades with its own part files",
   !/^export /m.test(cmd) && /needs part \$\{d\} first/.test(cmd) && /H\.DEPENDS\[part\]/.test(cmd) && /gradePart\(k, JSON\.parse\(fs\.readFileSync\(file\(k\)/.test(cmd));

const resF = path.join(RES, "head-to-head167.json");
if (!fs.existsSync(resF)) console.log("  ----  8 not run: no result yet");
else {
    const r = load(resF), file = (k) => path.join(RES, `head-to-head167-${k}.json`), graded = {};
    for (const k of H.PARTS) graded[k] = H.gradePart(k, load(file(k)), { file });
    const cks = H.checks(graded), v = H.verdictOf(graded, cks);
    ok("8 the recorded result is what grading its part files gives now", JSON.stringify(v) === JSON.stringify(r.verdict) && JSON.stringify(cks) === JSON.stringify(r.checks), v.verdict);
}
console.log(fails ? `[h167] ${fails} FAILED` : "[h167] all checks pass");
process.exit(fails ? 1 : 0);
