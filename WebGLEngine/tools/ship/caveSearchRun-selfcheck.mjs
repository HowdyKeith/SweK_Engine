#!/usr/bin/env node
// WebGLEngine/tools/ship/caveSearchRun-selfcheck.mjs -- the frames of the engine page while it looks for caves, with the search all at once and with the search spread out
//
// REGISTERED in docs/cave-search-hitch.md; the row names are that document's. Keith, 2026-12-27: "Fix the cave search".
//
// The page stands still on a hill (tools/ship/hitchPage.mjs) and is opened four times: old, new, new, old, where "old" is the same page handed world/caveDwellerSpawns.js as it was before this round. Each time five
// searches, 4 s apart. Then the new page is opened once more and traced for 26 s from its start, the 18 s as they are: that also shows the first time dwellers are ever drawn.
//
// IT STAYS OUT OF AN ORDINARY SWEEP, as tools/ship/frameHitchRun-selfcheck.mjs does: it opens the page in a peer job that asks for it by name, or with SWEK_HITCH_RUN=1. SWEK_HITCH_SOFT=1 rehearses it on a
// software renderer, where the readings mean nothing.
//
// FAULTS PLANTED IN THE READER BY HAND ON 2026-12-27 (reds, all in section 2): frames outside a search count 1; the median is not taken off 1; the time after a search is not looked at 1.
//
//   node tools/ship/peerJobsCmd.mjs request --gate tools/ship/caveSearchRun-selfcheck.mjs --platform win32 --peers greener --timeout-s 1200
"use strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { hardwareLadder, climb, probeRenderer, SOFT } from "./hardwareLadder.mjs";
import { startBridge } from "./pageOpen.mjs";
import { openLand, clock, TRACE } from "./hitchPage.mjs";
import { slowOf, wavesOf, causesOf, MARK } from "./frameHitch.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), t0 = Date.now(), OLD = "54af4f5c8865ea8ecf17ea44d9a5e97ed3b86b12", OLD_FILE = "world/caveDwellerSpawns.js";
let fails = 0, passes = 0;
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const say = (m) => console.log("  ----  " + m), head = (m) => console.log(`\n${m}   [${((Date.now() - t0) / 1000).toFixed(0)} s]`), end = () => { console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed)`); process.exit(fails ? 1 : 0); };
process.on("uncaughtException", (e) => { ok(`the gate threw before its summary line: ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`, false); end(); });
const f1 = (x) => x.toFixed(1), mid = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];

head("1. THE REGISTER AND THE RULE FOR RUNNING");
const doc = fs.readFileSync(path.join(ENG, "docs/cave-search-hitch.md"), "utf8"), cut = doc.indexOf("\n## 6.");
ok("the register (everything before its score) is as it was committed", crypto.createHash("sha256").update(cut < 0 ? doc : doc.slice(0, cut)).digest("hex") === "a273227694d93b42ce2294e4be1eeb5532de88725109d8e8af825a01ae752f67");
const asked = (dir, env) => env.SWEK_HITCH_RUN === "1" || /(^|[\\/])swek-peerjob-gate-cavesearchrun-/i.test(dir);
ok("it opens the page in a job that asks for it by name and nowhere else", asked("C:\\T\\swek-peerjob-gate-cavesearchrun-0c998467-x\\WebGLEngine", {}) && !asked("C:\\T\\swek-peerjob-verify-0c998467-x\\WebGLEngine", {}) && !asked("/home/u/SweK_Engine/WebGLEngine", {}) && asked("/x", { SWEK_HITCH_RUN: "1" }));

head("2. THE READER, ON FRAMES MADE BY HAND");
{
    const fr = Array.from({ length: 100 }, (_, i) => ({ at: i * 10, ms: 10 })); fr[20].ms = 60; fr[50].ms = 25; fr[70].ms = 90; fr[99].ms = 40;   // a search in frame 20; one from 45 to 52; frame 70 is nobody's
    const r = wavesOf(fr, [{ from: 205, to: 208 }, { from: 455, to: 525 }], 100);
    ok("!! over the usual: the slowest frame of each search less the median, a slow frame outside them left out", r.half === 10 && String(r.over) === "50,15" && String(r.took) === "3,70", `${r.over} | ${r.took}`);
}
if (!asked(ENG, process.env)) { say("THE PAGE IS NOT OPENED: this is not a job that asks for it (SWEK_HITCH_RUN=1 runs it here, about 4 minutes)"); end(); }

const soft = process.env.SWEK_HITCH_SOFT === "1", { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) { ok("there is a browser to draw with", false, skip); end(); }
head("3. THE CARD");
let args = webglLaunchArgs().args, name = "";
if (soft) name = await probeRenderer(chromium, args); else { const c = await climb(hardwareLadder(process.platform), (a) => probeRenderer(chromium, a)); args = c.rung.args; name = c.won ? c.won.renderer : ""; }
ok("!! a real card draws, not the processor", !!name && (soft || !SOFT.test(name)), name + (soft ? " -- a rehearsal" : "")); if (!name) end();
const show = spawnSync("git", ["show", `${OLD}:WebGLEngine/${OLD_FILE}`], { cwd: ENG, encoding: "utf8", maxBuffer: 1e8 }), before = show.stdout || "";
ok("the search as it was before this round is at hand", /class CaveDwellerSpawner/.test(before) && !/columnsPerTick/.test(before), show.status === 0 ? "" : String(show.stderr).slice(0, 160)); if (!before) end();

const bridge = await startBridge(ENG), WAVES = soft ? 2 : 5, EVERY = soft ? 6000 : 4000, runs = [];
/** The search on the page is told to begin in 1 s and every EVERY ms after; each is written down: from its first tick to its last, and how long the dwellers took to put in. */
const arm = (every, first, step) => { const sp = window.caveDwellerSpawner; if (step) sp.columnsPerTick = step; const P = Object.getPrototypeOf(sp), t0 = performance.now(), log = window.__waves = []; if (first) { sp.intervalMs = every; sp._last = t0 - every + first; sp._search = null; } sp.__put ??= sp.spawnFn; let put = 0; sp.spawnFn = (...p) => { const a = performance.now(), r = sp.__put(...p); put += performance.now() - a; return r; };
    sp.tick = (now) => { const n = sp.waves, a = performance.now(), r = P.tick.call(sp, now), b = performance.now(); if (sp.waves > n) { log.push({ from: a - t0, to: NaN, put: 0, found: 0 }); } if (r && log.length) Object.assign(log[log.length - 1], { to: b - t0, put, found: r.found, spawned: r.spawned }); if (r) put = 0; return r; }; };
async function run(which, trace) {
    const b = await chromium.launch({ executablePath: HEADLESS_SHELL, args: [...args, "--disable-frame-rate-limit", "--disable-gpu-vsync"] });
    try {
        const at = which === "old" ? "/" + OLD_FILE : "/world/caveDwellerSpawns.before.js", { page, errors, served } = await openLand(b, bridge.base, { width: soft ? 320 : 1920, height: soft ? 180 : 1080, routes: { [at]: before } });
        if (trace) {
            await page.evaluate(`(${arm})(0, 0, ${soft ? 640 : 0})`); await b.startTracing(page, { categories: [...TRACE] }); await clock(page, soft ? 15000 : 26000, MARK);
            return { why: causesOf(JSON.parse(await b.stopTracing()).traceEvents), natural: await page.evaluate(() => window.__waves) };
        }
        await page.evaluate(`(${arm})(${EVERY}, 1000, ${soft ? 640 : 0})`); const frames = await clock(page, WAVES * EVERY + 500), waves = (await page.evaluate(() => window.__waves)).filter((w) => w.to === w.to).slice(0, WAVES);
        let same = null;
        if (which === "new") same = await page.evaluate(async () => {   // the same land and centre, the old code against the spread search
            const o = await import("/world/caveDwellerSpawns.before.js"), n = await import("/world/caveDwellerSpawns.js"), O = { radius: 40, budget: 2, intervalMs: 1, minDepth: 3 }, out = { centres: 0, differ: 0, places: 0 };
            for (const [cx, cz] of [[0, 40], [0, 0], [60, 60], [-60, 30], [80, -80], [-90, -70]]) { const a = o.spawnCaveDwellers(window.world, () => false, { ...O, cx, cz }), sp = new n.CaveDwellerSpawner(window.world, () => false, O); sp.setCenter(cx, cz); sp.tick(1); let r = null; for (let i = 0; i < 500 && !r; i++) r = sp.tick(10 + i); out.centres++; out.places += a.points.length; if (JSON.stringify(a.points) !== JSON.stringify(r?.points)) out.differ++; }
            return out;
        });
        return { which, errors, served: served["/" + OLD_FILE] || 0, frames, waves, same };
    } finally { await Promise.race([b.close(), new Promise((r) => setTimeout(r, 5000))]); }
}
head("4. FIVE SEARCHES IN EACH");
const plan = soft ? ["old", "new"] : ["old", "new", "new", "old"];
for (const which of plan) {
    const r = await run(which, false), w = r.w = wavesOf(r.frames, r.waves, 500); runs.push(r);
    say(`${which}: ${r.frames.length} frames, half within ${f1(w.half)} ms; searches ${r.waves.length}, over the usual ${w.over.map(f1).join(", ")} ms; from start to finish ${w.took.map((x) => Math.round(x)).join(", ")} ms; putting them in ${r.waves.map((x) => f1(x.put)).join(", ")} ms; ${r.waves.map((x) => `${x.spawned} of ${x.found}`).join(", ")}`);
    const s = slowOf(r.frames); say(`   slow frames, second:ms  ${s.slow.slice(0, 40).map((k) => `${(r.frames[k].at / 1000).toFixed(2)}:${r.frames[k].ms.toFixed(0)}`).join(" ") || "none"}   searches began at ${r.waves.map((x) => (x.from / 1000).toFixed(2)).join(" ")}`);
}
const old = runs.filter((r) => r.which === "old"), now = runs.filter((r) => r.which === "new"), oOver = old.flatMap((r) => r.w.over), nOver = now.flatMap((r) => r.w.over), hOld = Math.min(...old.map((r) => r.w.half)), hNow = Math.min(...now.map((r) => r.w.half)), held = soft ? " (a rehearsal: not held)" : "";
head("5. THE ROWS");
ok("the old page got the old search, the new page did not, neither raised an error, and every search was finished", old.every((r) => r.served > 0) && now.every((r) => r.served === 0) && runs.every((r) => !r.errors.length && r.waves.length === WAVES), runs.flatMap((r) => r.errors).slice(0, 2).join(" | "));
ok("!! CA1: the spread search finds the old code's places on the page's own land", now.every((r) => r.same.differ === 0 && r.same.places > 0), now.map((r) => `${r.same.centres} centres, ${r.same.places} places, ${r.same.differ} differ`).join("; "));
ok(`!! CA2: over the usual, the middle of the new searches is a quarter or less of the old ones'${held}`, soft || mid(nOver) <= mid(oOver) / 4, `${f1(mid(oOver))} then ${f1(mid(nOver))} ms`);
ok(`!! CA3: at most one new search in ten has a frame 30 ms or more over the usual${held}`, soft || nOver.filter((x) => x >= 30).length <= 1, `${nOver.filter((x) => x >= 30).length} of ${nOver.length}; of the old ${oOver.filter((x) => x >= 30).length} of ${oOver.length}`);
ok(`!! CA4: the usual frame is not slower by more than 5 percent${held}`, soft || hNow <= hOld * 1.05, `${f1(hOld)} then ${f1(hNow)} ms`);
const L = await run("new", true); say(`CA5 READING: ${L.why.frames} traced frames, half within ${f1(L.why.half)} ms; a search from ${L.natural.map((x) => `${(x.from / 1000).toFixed(2)} to ${(x.to / 1000).toFixed(2)} s`).join(", ") || "none"}; slow: ${L.why.slow.map((x) => `${(x.at / 1000).toFixed(2)} s, ${f1(x.ms)} ms, ${x.name ? [x.name, ...x.via].join(" < ") : "(no one function)"}`).join("; ") || "none"}`);
say(`G2 under 3 s from start to finish: longest ${Math.round(Math.max(...now.flatMap((r) => r.w.took)))} ms   G3 putting them in under 10 ms: most ${f1(Math.max(...runs.flatMap((r) => r.waves.map((x) => x.put))))} ms`);
try { await bridge.stop(); } catch { /* it is going */ }
end();
