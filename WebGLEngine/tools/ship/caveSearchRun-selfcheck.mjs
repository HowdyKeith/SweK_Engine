#!/usr/bin/env node
// WebGLEngine/tools/ship/caveSearchRun-selfcheck.mjs -- the frames of the engine page while it looks for caves, with the search all at once and with the search spread out
//
// REGISTERED in docs/cave-search-hitch.md; the row names are that document's. Keith, 2026-12-27: "Fix the cave search".
//
// The page stands still on a hill (tools/ship/hitchPage.mjs) and is opened four times: old, new, new, old, where "old" is the same page handed world/caveDwellerSpawns.js as it was before this round. Each time five
// searches, 4 s apart. Then the new page is opened once more and traced for 26 s from its start, the 18 s as they are: that also shows the first time dwellers are ever drawn.
//
// THAT READING WAS TAKEN ONCE, ON 2026-12-27, AND TWO OF ITS ROWS MISSED (section 6): CA3, CA4. What the page is opened for now is the second reading (section 7): the old search and the new one take turns on
// one page, 24 searches 2.5 s apart, on two pages. The first reading's own steps are in git at 46b97fb92.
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
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { hardwareLadder, climb, probeRenderer, SOFT } from "./hardwareLadder.mjs";
import { startBridge } from "./pageOpen.mjs";
import { openLand, clock, codeBefore, TRACE } from "./hitchPage.mjs";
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
const seven = doc.slice(doc.indexOf("\n## 7.")), cut8 = seven.indexOf("\n## 8.");
ok("and so is the register of the second reading", crypto.createHash("sha256").update(cut8 < 0 ? seven : seven.slice(0, cut8)).digest("hex") === "e7490f747a70c8ae32bc85cc78a519b9f0d5227c27a9ab1fb2096f32a04c8864");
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
const { text: before, why: missing } = codeBefore(ENG, OLD, OLD_FILE);
ok("the search as it was before this round is at hand", /class CaveDwellerSpawner/.test(before) && !/columnsPerTick/.test(before), missing); if (!before) end();

const bridge = await startBridge(ENG), MANY = soft ? 6 : 24, EVERY = 2500, runs = [];
/** Both searches on one page, in turns: whichever is due is ticked where the page ticks its own, and puts real dwellers in. Written down: which it was, its first tick and its last. */
const turns = async ({ first, many, every, step }) => {
    const o = await import("/world/caveDwellerSpawns.before.js"), n = await import("/world/caveDwellerSpawns.js"), sp = window.caveDwellerSpawner, O = { radius: 40, budget: 2, intervalMs: 1, minDepth: 3 }, t0 = performance.now(), log = window.__waves = [];
    const two = { old: new o.CaveDwellerSpawner(window.world, sp.spawnFn, O), new: new n.CaveDwellerSpawner(window.world, sp.spawnFn, { ...O, ...(step ? { columnsPerTick: step } : {}) }) }; let k = 0, on = null;
    sp.tick = (now) => {
        if (!on) { if (k >= many || performance.now() - t0 < 1000 + k * every) return null; const kind = (k % 2 === 0) === (first === "old") ? "old" : "new"; on = two[kind]; on.setCenter(sp._cx, sp._cz); on._last = now - 10; log.push({ kind, from: performance.now() - t0, to: NaN, places: "" }); k++; }
        const r = on.tick(now); if (r) { Object.assign(log[log.length - 1], { to: performance.now() - t0, places: JSON.stringify(r.points) }); on = null; } return r;
    };
};
async function run(first, trace) {
    const b = await chromium.launch({ executablePath: HEADLESS_SHELL, args: [...args, "--disable-frame-rate-limit", "--disable-gpu-vsync"] });
    try {
        const { page, errors } = await openLand(b, bridge.base, { width: soft ? 320 : 1920, height: soft ? 180 : 1080, routes: { "/world/caveDwellerSpawns.before.js": before } });
        if (trace) await b.startTracing(page, { categories: [...TRACE] });
        await page.evaluate(turns, { first, many: MANY, every: EVERY, step: soft ? 640 : 0 }); const frames = await clock(page, 1000 + MANY * EVERY + 300, trace ? MARK : ""), why = trace ? causesOf(JSON.parse(await b.stopTracing()).traceEvents) : null;
        return { first, errors, frames, why, waves: (await page.evaluate(() => window.__waves)).filter((w) => w.to === w.to) };
    } finally { await Promise.race([b.close(), new Promise((r) => setTimeout(r, 5000))]); }
}
const near = (w, at) => { const x = w.find((v) => at >= v.from - 100 && at < v.from + 2400); return x ? `${x.kind} +${((at - x.from) / 1000).toFixed(2)}${at < x.to ? " searching" : ""}` : "none"; };
head("4. THE TWO IN TURNS");
for (const [first, trace] of [["old", false], ["new", true]]) {
    const r = await run(first, trace), s = slowOf(r.frames); runs.push(r); r.half = s.half; r.by = {};
    for (const kind of ["old", "new"]) { const w = r.waves.filter((x) => x.kind === kind); r.by[kind] = { n: w.length, over: wavesOf(r.frames, w, 500).over, half: mid(r.frames.filter((f) => w.some((x) => f.at >= x.from && f.at < x.from + 2400)).map((f) => f.ms)), late: s.slow.filter((i) => w.some((x) => r.frames[i].at >= x.to && r.frames[i].at < x.from + 2400)).length }; }
    say(`beginning with ${first}${trace ? ", traced" : ""}: ${r.frames.length} frames, half within ${f1(s.half)} ms`);
    for (const kind of ["old", "new"]) { const k = r.by[kind]; say(`   ${kind}: ${k.n} searches, over the usual ${k.over.map(f1).join(", ")} ms; half of the frames around them within ${k.half.toFixed(2)} ms; slow frames after a search was over: ${k.late}`); }
    say(`   slow frames, second:ms (which search it follows, by how much)  ${s.slow.slice(0, 40).map((i) => `${(r.frames[i].at / 1000).toFixed(2)}:${r.frames[i].ms.toFixed(0)} (${near(r.waves, r.frames[i].at)})`).join(", ") || "none"}`);
}
head("5. THE ROWS OF THE SECOND READING");
const all = (kind) => runs.flatMap((r) => r.by[kind].over), N = all("new"), O = all("old"), big = (a) => a.filter((x) => x >= 30).length, held = soft ? " (a rehearsal: not held)" : "";
ok("neither page raised an error, every search was finished, and old and new found places", runs.every((r) => !r.errors.length && r.waves.length === MANY && r.waves.every((w) => w.places.length > 2)), runs.flatMap((r) => r.errors).slice(0, 2).join(" | ") + runs.map((r) => r.waves.length).join(", "));
ok(`!! CB1: at most one in ten of the new searches has a frame 30 ms or more over the usual${held}`, soft || (N.length === 24 && big(N) <= 2), `${big(N)} of ${N.length}; of the old ${big(O)} of ${O.length}; the middle ${f1(mid(O))} ms then ${f1(mid(N))}`);
ok(`!! CB2: the usual frame around a new search is not slower by more than 5 percent than around an old one, on each page${held}`, soft || runs.every((r) => r.by.new.half <= r.by.old.half * 1.05), runs.map((r) => `${r.by.old.half.toFixed(2)} then ${r.by.new.half.toFixed(2)} ms`).join("; "));
say(`CB3 READING, the traced page: ${runs[1].why.slow.map((x) => `${(x.at / 1000).toFixed(2)} s, ${f1(x.ms)} ms (${near(runs[1].waves, x.at)}): ${x.name ? [x.name, ...x.via].join(" < ") : "(no one function)"}`).join("; ") || "nothing slow"}`);
say(`G5 slow frames after a search was over: old ${runs.reduce((n, r) => n + r.by.old.late, 0)}, new ${runs.reduce((n, r) => n + r.by.new.late, 0)}`);
try { await bridge.stop(); } catch { /* it is going */ }
end();
