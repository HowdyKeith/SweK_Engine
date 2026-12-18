// WebGLEngine/tools/ship/headToHead132-selfcheck.mjs -- gate for Round H132 (H131's checks on real hardware):
// tools/ship/headToHead132.mjs and its command. No device: the reading's arithmetic is H131's (its own gate drives it on
// SwiftShader); this gate holds check 5, the report, the command's phase and the rig job.
// SABOTAGE LOG (2026-12-16, scratch worktree, each restored after):
//   Q1 check 5 always true                      -> row 2 red
//   Q2 the verdict ignores H131's four checks   -> row 3 red
//   Q3 the command measures on a software adapter -> row 7 red
//   Q4 the smoke's label dropped                -> row 5 red
import fs from "node:fs";
import * as H from "./headToHead132.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
const g = (rel, contacts, exactIsNedo, exactVsNedo) => ({ case: "x", rel, contacts, exactIsNedo, exactVsNedo, offIsPlain: true });
const good = { grad: [g(2e-6, 17, false, 0.12), g(2e-7, 0, true, 0), g(2e-7, 0, true, 0)], steps: { iterations: 20, maxDiff: [1e-9, 2e-9, 3e-9], finite: true, pins: true } };
const GTX = "nvidia / pascal / D3D12 driver version 32.0.15.8180", SW = "google / swiftshader / SwiftShader driver 5.0.0";
ok("1 a clean reading on a hardware adapter is weighed", H.checks(good, GTX).weighed && H.checks(good, GTX).c5);
ok("2 check 5: the same reading on SwiftShader, llvmpipe, Microsoft Basic Render or an empty name is not",
   [SW, "mesa / llvmpipe", "Microsoft Basic Render Driver", ""].every((n) => !H.checks(good, n).c5 && !H.checks(good, n).weighed));
ok("3 H131's checks still decide on hardware: a step past 1e-6 m is not weighed", !H.checks({ ...good, steps: { ...good.steps, maxDiff: [1e-9, 1.2e-6] } }, GTX).weighed);
{ const r = { adapter: GTX, smoke: false, ...good, checks: H.checks(good, GTX) }, lines = H.report(r);
  ok("4 the report names the adapter, every check and the verdict", lines[0] === "ADAPTER " + GTX && /CHECKS 1 true 2 true 3 true 4 true 5 true/.test(lines.join("\n")) && /VERDICT WEIGHED/.test(lines.at(-1)));
  ok("5 a smoke says it is not the round", /SMOKE ON A SOFTWARE ADAPTER: NOT THE ROUND/.test(H.report({ ...r, adapter: SW, smoke: true, checks: H.checks(good, SW) }).at(-1)));
  ok("6 a software adapter without --allow-software reports NOT RUN and nothing measured", /NOT RUN: not a hardware adapter/.test(H.report({ round: "H132", adapter: SW }).join("\n"))); }
const cmd = fs.readFileSync(new URL("./headToHead132Cmd.mjs", import.meta.url), "utf8");
ok("7 the command offers the rig runner's read phase and refuses a software adapter unless asked", /args\[0\] === "read"/.test(cmd) && /if \(!H\.adapterIsHardware\(name\) && !SMOKE\)/.test(cmd));
const job = JSON.parse(fs.readFileSync(new URL("./rigOrder.json", import.meta.url), "utf8")).jobs.find((j) => j.round === "132");
ok("8 rig-h132 is in the rig order and needs a GPU", job && job.target && job.target.gpu === "required");
console.log("headToHead132-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
process.exitCode = fails ? 1 : 0;
