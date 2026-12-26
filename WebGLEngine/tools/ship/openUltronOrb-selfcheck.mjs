// WebGLEngine/tools/ship/openUltronOrb-selfcheck.mjs -- 2026-12-21
//
// The gate for the OpenUltron avatar choice: vendor/openultron (codewithnitish01/openultron's neural orb, Apache-2.0,
// types erased), ui/openUltronDrive.mjs (what moves it), /openultron-orb.html (the page) and the "ultron" mode in
// ui/avatarSwitch.js. Run: node tools/ship/openUltronOrb-selfcheck.mjs (a few seconds; one headless page).
// SABOTAGED 2026-12-21, each restored after:
//   U1 the drive gives no success beat when talking stops        -> 1 red (the relay)
//   U2 the drive ignores swek:move "error"                      -> 1 red (the relay)
//   U3 NeuralOrb.create always refuses                          -> 2 red (the orb draws, the page runs)
//   U4 PROVENANCE names another commit                           -> 1 red (PROVENANCE)
//   U5 the "ultron" mode moved after the talking head            -> 0 red at first: the plant added a field and moved nothing; re-planted as a real move after thead, 1 red (the choice)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as OS from "../../vendor/openultron/orbStates.mjs";
import * as NO from "../../vendor/openultron/neuralOrb.mjs";
import * as DR from "../../ui/openUltronDrive.mjs";
import { MODES } from "../../ui/avatarSwitch.js";
import { runInEngineOrigin } from "./webgpuHarness.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), V = path.join(ENG, "vendor", "openultron"), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const read = (f) => fs.readFileSync(path.join(V, f), "utf8");

// 1. the vendored body carries its licence, its notice and what was changed
const lic = read("LICENSE"), notice = read("NOTICE"), prov = read("PROVENANCE.txt"), orbSrc = read("neuralOrb.mjs"), stSrc = read("orbStates.mjs");
ok("!! vendor/openultron carries the Apache License 2.0 and the upstream NOTICE, unmodified in substance", /Apache License\s+Version 2\.0, January 2004/.test(lic) && /TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION/.test(lic) &&
    /^Ultron \(Open Ultron\)\nCopyright 2026 Nitish/.test(notice) && /derivative work based on OpenJarvis/.test(notice) && /WeSpeaker/.test(notice));
ok("!! PROVENANCE names the upstream, the commit, what was taken and what was not", /github\.com\/codewithnitish01\/openultron/.test(prov) && /commit 86bf7b6/.test(prov) &&
    /TAKEN: frontend\/src\/lib\/neuralOrb\.ts and frontend\/src\/lib\/orbStates\.ts/.test(prov) && /NOT TAKEN:[\s\S]*sentinel/.test(prov));
ok("each vendored file says it was modified, how, and that nothing else changed (Apache-2.0 4(b)); the import names the .mjs beside it",
    [orbSrc, stSrc].every((s) => /MODIFIED FROM THE ORIGINAL \(Apache-2\.0 section 4\(b\)\)/.test(s) && /stripTypeScriptTypes in "strip" mode/.test(s) && /No other change\./.test(s)) &&
    /from '\.\/orbStates\.mjs';/.test(orbSrc) && /constructor\(tau = 0\.32\) \{ this\.tau = tau; \}/.test(stSrc));

// 2. the orb's state table and rules, as upstream wrote them
ok("!! sixteen parameters; ten states; the idle, hard and error rows as upstream's table", OS.PARAM_NAMES.length === 16 && Object.keys(OS.ORB_PARAMS).length === 10 &&
    J(OS.ORB_PARAMS.idle) === J([0, 0, 0.35, 0.1, 0.1, 0.5, 0, 0, 0, 0, 0.85, 0.15, 0, 0.05, 0, 0]) && J(OS.ORB_PARAMS.hard) === J([1, 0, 2, 1.1, 0.97, 2.8, 0.95, 1, 0, 0, 1.3, 1, 3, 0.8, 0, 0]) &&
    J(OS.ORB_PARAMS.error) === J([0.2, 0, 0.2, 0.1, 0.05, 0.3, 0, 0, 0, 1, 0.7, 0.1, 0, 0, 0, 1]));
const I = (o) => ({ phase: "idle", effort: "normal", tools: 0, wakeAt: -Infinity, doneAt: -Infinity, errorAt: -Infinity, now: 10000, ...o });
ok("resolveOrbState: a failure wins, then the wake beat, then the work (tools, else the effort), speaking, the success beat, listening, idle",
    OS.resolveOrbState(I({ errorAt: 9000, wakeAt: 9900, phase: "speaking" })) === "error" && OS.resolveOrbState(I({ errorAt: 7000, wakeAt: 9500, phase: "thinking" })) === "wake" &&
    OS.resolveOrbState(I({ phase: "thinking", tools: 1 })) === "tool" && OS.resolveOrbState(I({ phase: "thinking", effort: "hard" })) === "hard" && OS.resolveOrbState(I({ phase: "speaking", doneAt: 9000 })) === "speak" &&
    OS.resolveOrbState(I({ doneAt: 9000 })) === "success" && OS.resolveOrbState(I({ doneAt: 8000, phase: "listening" })) === "listen" && OS.resolveOrbState(I()) === "idle");
const op = new OS.OrbParams(), v = op.step("hard", 0.25)[0], k = 1 - Math.exp(-0.25 / 0.32);
ok("OrbParams eases with tau 0.32 s and caps dt at 0.25 s; the preview tour is the reference loop's 24.2 s", Math.abs(v - k) < 1e-6 && Math.abs(new OS.OrbParams().step("hard", 5)[0] - k) < 1e-6 &&
    Math.abs(OS.DEMO_TOUR.reduce((a, [, d]) => a + d, 0) - 24.2) < 1e-9 && OS.demoFrame(0).state === "idle" && OS.demoFrame(24.1).state === "error");
ok("the hue turn: Ultron red is the reference; hueAngle is YIQ's", Math.abs(NO.hueAngle("#ff2a1f") - 0.308) < 1e-3 && typeof NO.NeuralOrb.create === "function");

// 3. what moves it in SweK
const d = DR.createUltronDrive(), st = (t) => OS.resolveOrbState(d.inputs(t).orb);
const seq = [st(0)];
d.wakeState("capturing", 1000); seq.push(st(1100), st(2000));
d.wakeState("busy", 2100); seq.push(st(2200));
d.reply(3000); seq.push(st(3100), st(3000 + DR.REPLY_MS - 1), st(3000 + DR.REPLY_MS + 100), st(3000 + DR.REPLY_MS + DR.REPLY_MS));
ok("!! the voice layer's events: idle; capturing -> the wake beat then listen; busy -> normal effort (no tools); a reply speaks for REPLY_MS then the success beat, then idle",
    J(seq) === J(["idle", "wake", "listen", "normal", "speak", "speak", "success", "idle"]) && DR.REPLY_MS === 3000, J(seq));
const e = DR.createUltronDrive(), s2 = (t) => OS.resolveOrbState(e.inputs(t).orb), seq2 = [];
e.talking(true, 1000); seq2.push(s2(1100));
e.talking(false, 2000); seq2.push(s2(2100), s2(5000));
e.move("error", 6000); seq2.push(s2(6100));
e.move("cheer", 9000); seq2.push(s2(9100));
e.move("wave", 12000); seq2.push(s2(12100));
e.move("dance", 15000); e.move("__proto__", 15000); seq2.push(s2(15100));
e.talking(false, 16000); seq2.push(s2(16100));
ok("!! the switch's relay: talking -> speak, and its end the success beat; error -> error; cheer -> success; wave -> wake; dance and an unknown name change nothing; talking off when not talking changes nothing",
    J(seq2) === J(["speak", "success", "idle", "error", "success", "wake", "idle", "idle"]), J(seq2));
ok("the synthetic voice level is upstream's, only while speaking", e.inputs(20000).amp === 0 && (() => { const f = DR.createUltronDrive(); f.talking(true, 0); const a = f.inputs(1234).amp; return Math.abs(a - (0.35 + 0.25 * Math.sin(1234 / 90) * Math.sin(1234 / 233))) < 1e-12; })());

// 4. the choice in the avatar switch, and the page
const ids = MODES.map((m) => m.id), u = MODES.find((m) => m.id === "ultron"), page = fs.readFileSync(path.join(ENG, "openultron-orb.html"), "utf8"), server = fs.readFileSync(path.join(ENG, "server.html"), "utf8");
ok("!! \"ultron\" is a choice in ui/avatarSwitch.js, right after the other orb, framing /openultron-orb.html?embed=1", u && u.kind === "frame" && u.src === "/openultron-orb.html?embed=1" && ids.indexOf("ultron") === ids.indexOf("orb") + 1, ids.join(","));
ok("the page imports the vendored orb and the drive, takes the relay from its own origin only, and has a door on server.html", /from "\/vendor\/openultron\/neuralOrb\.mjs"/.test(page) && /from "\/ui\/openUltronDrive\.mjs"/.test(page) &&
    /e\.origin !== location\.origin/.test(page) && /href="\/openultron-orb\.html"/.test(server));

// 5. it draws: the orb itself, and the page as the switch frames it
const SCRIPT = `async () => {
    const { NeuralOrb } = await import("/vendor/openultron/neuralOrb.mjs");
    const { OrbParams } = await import("/vendor/openultron/orbStates.mjs");
    const c = document.createElement("canvas"); c.width = c.height = 256; document.body.appendChild(c);
    const orb = NeuralOrb.create(c, 24000);
    if (!orb) return { created: false };
    const op = new OrbParams(), mean = () => { const gl = orb.gl, px = new Uint8Array(64 * 64 * 4); gl.readPixels(96, 96, 64, 64, gl.RGBA, gl.UNSIGNED_BYTE, px);
        const m = [0, 0, 0]; for (let i = 0; i < px.length; i += 4) { m[0] += px[i]; m[1] += px[i + 1]; m[2] += px[i + 2]; } return m.map((x) => Math.round(x / (64 * 64))); };
    const run = (state, n) => { for (let i = 0; i < n; i++) orb.render({ t: i / 30, dt: 1 / 30, params: op.step(state, 1 / 30), stateAge: i / 30, amp: 0, listen: 0, sinceWake: Infinity, sinceDone: Infinity, accent: "#ff2a1f" }); return mean(); };
    const idle = run("idle", 20), hard = run("hard", 40);
    const f = document.createElement("iframe"); f.src = "/openultron-orb.html?embed=1"; f.style.cssText = "width:200px;height:200px"; document.body.appendChild(f);
    await new Promise((r) => f.onload = r); await new Promise((r) => setTimeout(r, 1500));
    return { created: true, idle, hard, page: f.contentDocument.body.dataset.orb || null };
}`;
const r = await runInEngineOrigin({ engineRoot: ENG, script: SCRIPT, timeoutMs: 90000 });
if (r.skipped) console.log(`  ----  the render rows were not run: ${r.reason}`);
else {
    const x = r.result || {};
    ok("!! in a real browser the orb is created and draws red: the centre is lit, red over green and blue, idle and hard", r.ok && x.created && x.idle[0] > 20 && x.idle[0] > 2 * x.idle[1] && x.idle[0] > 2 * x.idle[2] && x.hard[0] > 20,
        J({ ok: r.ok, reason: r.reason, created: x.created, idle: x.idle, hard: x.hard, errors: r.pageErrors }));
    ok("!! and the page, framed as the switch frames it, runs (data-orb=\"running\", set only once the orb is made), and the host page logs no error", x.page === "running" && (r.pageErrors || []).length === 0, J({ page: x.page, errors: r.pageErrors }));
}
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
