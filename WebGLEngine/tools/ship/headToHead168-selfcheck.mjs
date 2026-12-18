// WebGLEngine/tools/ship/headToHead168-selfcheck.mjs -- the gate for Round H168 (Brian2's rule as the Shiu port's default; flysim's kept
// in brain/lifShiuPort.mjs for every round recorded before). It checks both defaults live, scans the tree's imports, holds the check logic
// on synthetic records, and re-reads the recorded result (where every fly gate was run alone).
// Sabotages: logged below after they are run.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead168.mjs";
import * as B from "../../brain/lifShiuWgsl.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H168, REGISTERED"));
ok("1 the registration names the new default, lifShiuPort.mjs, the three files that keep the main library, H145/H148's ?rule=port and C1-C4",
   /defaults to "brian2"/.test(sec) && /lifShiuPort\.mjs \(new\)/.test(sec) && /fly-brain\.html, flyBrainPage-selfcheck\.mjs and brain\/flywireData\.mjs/.test(sec)
   && /fly-brain\.html\?rule=port/.test(sec) && ["C1 ", "C2 ", "C3 ", "C4 "].every((x) => sec.includes(x)));
ok("1b BEFORE is the 51 code files that named lifShiuWgsl.mjs at the registration commit, all distinct, the page and both page drivers' gates among them",
   H.BEFORE.length === 51 && new Set(H.BEFORE).size === 51 && ["fly-brain.html", "tools/ship/headToHead145-selfcheck.mjs", "tools/ship/headToHead148-selfcheck.mjs", "tools/ship/takeLifScale.mjs"].every((f) => H.BEFORE.includes(f)));

const d = await H.defaults();
ok("2 C1 live: the main library's four entry points default to Brian2's rule", d.main.stepCpu && d.main.stepCpuActive && d.main.makeLifCpu && d.main.lifWgsl, JSON.stringify(d.main.spikes));
ok("2b C2 live: lifShiuPort.mjs defaults to the port's rule at each, and an explicit 'brian2' gives the main library's spikes", d.port.stepCpu && d.port.stepCpuActive && d.port.makeLifCpu && d.port.lifWgsl && d.port.explicitB2, JSON.stringify(d.port.spikes));
ok("2c the kernel constant is the Brian2 text and the GPU builder's default branch uses it", B.LIF_WGSL === B.lifWgsl({ rules: "brian2" }) && /rules !== "brian2" \? lifWgsl\(\{ skipLoad, eps, rules \}\) : LIF_WGSL/.test(fs.readFileSync(path.join(ENG, "brain/lifShiuWgsl.mjs"), "utf8")));
const im = H.scanImports(ENG), live = H.checks({ defaults: d, imports: im, gates: [] })[2];
ok("3 C3 live: only the kept files import lifShiuWgsl.mjs, and every file that did before imports lifShiuPort.mjs", live.ok, live.detail);
ok("3b the scan sees both import forms (static and import()) and both libraries", Object.keys(im).length >= 50 && Object.values(im).some((v) => v.includes("Port")) && im["fly-brain.html"] && im["fly-brain.html"].includes("Wgsl") && (im["brain/flyBrainPage-selfcheck.mjs"] || []).includes("Wgsl"));   // the page gate reaches it only by import()
const drv = ["145", "148"].map((n) => fs.readFileSync(path.join(ENG, `tools/ship/headToHead${n}.mjs`), "utf8"));
ok("3c H145's and H148's page drivers load fly-brain.html?rule=port", drv.every((t) => /\/fly-brain\.html\?rule=port`/.test(t)));

// 4: the check logic on synthetic records.
const good = { defaults: d, imports: { ...im }, gates: H.flyGates(ENG).map((g) => ({ gate: g, exit: 0, seconds: 1 })) };
const C = (r) => H.checks(r).map((c) => c.ok).join();
const stray = { ...good, imports: { ...im, "tools/ship/headToHead999.mjs": ["Wgsl"] } };
const unmoved = { ...good, imports: { ...im, "tools/ship/headToHead151.mjs": ["Wgsl"] } };
const red = { ...good, gates: good.gates.map((g, i) => (i === 3 ? { ...g, exit: 1 } : g)) }, few = { ...good, gates: good.gates.slice(0, 5) };
const badDef = { ...good, defaults: { ...d, main: { ...d.main, stepCpuActive: false } } };
ok("4 the checks: all pass on a clean record; a stray import or an unmoved file fails C3; a red gate or too few gates fail C4; a wrong default fails C1; the verdict names them",
   C(good) === "true,true,true,true" && C(stray) === "true,true,false,true" && C(unmoved) === "true,true,false,true" && C(red) === "true,true,true,false" && C(few) === "true,true,true,false"
   && C(badDef) === "false,true,true,true" && H.verdictOf(H.checks(good)).verdict === "DEFAULT SWITCHED" && H.verdictOf(H.checks(red)).verdict === "NOT SWITCHED (C4)",
   [C(good), C(stray), C(red), C(badDef)].join(" | "));
const fg = H.flyGates(ENG);
ok("5 C4 runs the port's gate, the page's gate and every existing headToHead141-167 gate, not this one", fg[0] === "brain/lifShiuWgsl-selfcheck.mjs" && fg[1] === "brain/flyBrainPage-selfcheck.mjs"
   && fg.length >= 25 && fg.includes("tools/ship/headToHead145-selfcheck.mjs") && fg.includes("tools/ship/headToHead167-selfcheck.mjs") && !fg.some((g) => /168/.test(g)), `${fg.length} gates`);
const cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead168Cmd.mjs"), "utf8");
ok("5b the command has no exports and runs each fly gate alone (spawnSync, one after another)", !/^export /m.test(cmd) && /for \(const g of H\.flyGates\(ENG\)\)/.test(cmd) && /spawnSync\(process\.execPath, \[g\]/.test(cmd));

const resF = path.join(ENG, "brain/rig-results/head-to-head168.json");
if (!fs.existsSync(resF)) console.log("  ----  6 not run: no result yet");
else {
    const r = JSON.parse(fs.readFileSync(resF, "utf8")), cks = H.checks(r);
    ok("6 the recorded result: every fly gate green, and its checks and verdict are what the record gives now", JSON.stringify(cks) === JSON.stringify(r.checks) && H.verdictOf(cks).verdict === r.verdict.verdict
       && r.gates.every((g) => g.exit === 0), `${r.verdict.verdict}; ${r.gates.length} gates`);
}
console.log(fails ? `[h168] ${fails} FAILED` : "[h168] all checks pass");
process.exit(fails ? 1 : 0);
