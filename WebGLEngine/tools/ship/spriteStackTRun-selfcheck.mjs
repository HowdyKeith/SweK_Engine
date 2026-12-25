#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStackTRun-selfcheck.mjs -- Round T, the drawing half: where the flicker floor comes from, and whether a tie-break removes it
//
// REGISTERED in docs/sprite-stacking.md section 21 (a839e8093, the addendum 21.7, and the second arm 21.9 written after the first read 21.8). The pure half is tools/ship/spriteStackT-selfcheck.mjs. Two launches, as Round P's: SwiftShader always (TA1 to TB3 and TU1 to TV3, 24 frames), then the
// box's own GPU on win32 or with SWEK_STACK_HW=1 (TC1 to TC4, TU2, TV4 and TV5, all 120 frames and the clock at 30,000 stacks). The registered rows print HELD or MISSED against bounds that are not moved; the checks that fail this gate are the
// mechanics: what the shader was given, a frame drawn twice, the picture the fix gives against the CPU's winner, and the page Keith answers on.
//
// SABOTAGES (2026-12-23, 14, the same way; all red):
//   R1 the constant multiplied by 0 in the shader: the steady-winner row, and the guard of 21.10      R2 the fragment's row half a pixel off: the guard      R3 the quad not made larger: the guard      R4 a sign of the turn: the guard
//   R5 the stack's numbers interpolated: 4 rows (the shader does not compile)      R6 another depth range: the first row      R7 the winner never counted: the steady-winner row      R8 no pixel texel: the guard
//   R9 no nudging: the steady-winner row and the edge-pixel guard      R10 the page's fixed walk without fixes, R11 its A and B exchanged: the A and B row      R12 the wrong answers counted: the six answers' row      R13 the page's
//   loop not started: the plays-by-itself row      R14 the key shown in the first line: the gives-nothing-away row
//
// Run: node tools/ship/spriteStackTRun-selfcheck.mjs
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL, webglLaunchArgs } from "./playwrightResolve.mjs";
import { SECURE_HOST } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";
import { WEBGL_FLAGS, SOFT, hardwareLadder, climb, probeRenderer } from "./hardwareLadder.mjs";
import { tieRows, tieWords, POLICY_IDS, LOOKS } from "../../render/spriteStackTie.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let n = 0, fails = 0, finished = false;
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const T0 = performance.now(), sec = (s) => console.log(`\n${s}   (${((performance.now() - T0) / 1000).toFixed(1)} s so far)`), say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const TYPES = { ".mjs": "text/javascript", ".js": "text/javascript", ".html": "text/html", ".json": "application/json" };

function serve() {
    const srv = http.createServer((q, s) => {
        const u = decodeURIComponent(String(q.url).split("?")[0]);
        if (u === "/") { s.writeHead(200, { "Content-Type": "text/html" }); return s.end("<!doctype html><title>t</title><body></body>"); }
        const f = path.join(ENG, u);
        if (!f.startsWith(ENG) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end("no"); }
        s.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); s.end(fs.readFileSync(f));
    });
    return new Promise((r) => srv.listen(0, SECURE_HOST, () => r(srv)));
}
/** A page on the engine's files: fn(page, base) with the page errors collected. */
async function withPage(chromium, args, fn) {
    const srv = await serve(), b = await chromium.launch({ executablePath: HEADLESS_SHELL, args }), errors = [];
    try {
        const page = await (await b.newContext({ viewport: { width: 1300, height: 900 } })).newPage();
        page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 300)));
        page.on("console", (m) => { if (m.type() === "error" && !/status of 404/.test(m.text())) errors.push(m.text().slice(0, 300)); });
        return { ...(await fn(page, `http://${SECURE_HOST}:${srv.address().port}`)), pageErrors: errors };
    } finally { await b.close(); srv.close(); }
}

/** In the page: the readings of one launch. job: { full, policies, fixes, reach, twice, spread, pictures, cost }; SwiftShader's are split over pages that run side by side. */
async function pageScript(job) {
    const T = await import("/vendor/three/three.module.js"), { voxelizeObject } = await import("/ui/assetVoxelizer.js"), LAB = await import("/render/spriteStackLab.mjs"), TT = await import("/render/spriteStackTieThree.js"), TP = await import("/render/spriteStackTie.mjs");
    const ctx = LAB.glContext(T, document.createElement("canvas")), stack = LAB.demoStack(T, voxelizeObject), plan = TT.tiePlan(stack), finder = TT.planFinder(stack, plan);
    const start = job.full ? 0 : Math.max(0, plan.firstSwitch - 4), count = job.full ? plan.frames : 24, out = { renderer: ctx.name, depthBits: ctx.gl.getParameter(ctx.gl.DEPTH_BITS), start, count };
    const hash = async (fr) => [...new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256", fr.data))].join();
    for (const fix of job.fixes || []) { out[fix] = {}; for (const policy of TP.POLICY_IDS) out[fix][policy] = await TT.tieWalk(T, ctx, stack, plan, { policy, fix, start, count, finder, reach: job.reach, probe: fix === "both" ? 5 : 0 }); }
    if (job.again) out.again = TT.sameAgain(T, ctx, stack, plan, { policy: "Q", start, count, rounds: job.again });
    if (job.twice) { const twice = []; for (let k = 0; k < 2; k++) { const hs = []; await TT.tieWalk(T, ctx, stack, plan, { policy: "Q", fix: "both", start, count: 8, onFrame: (f, fr) => hs.push(hash(fr)) }); twice.push(await Promise.all(hs)); }
    out.identical = twice[0].filter((h, i) => h === twice[1][i]).length; out.distinct = new Set(twice[0]).size; }
    if (job.spread) { const p2 = TT.tiePlan(stack, 2); const f2 = TT.planFinder(stack, p2); for (const [k, fix] of [["spread", "off"], ["spreadPixel", "pixel"]]) out[k] = await TT.tieWalk(T, ctx, stack, p2, { policy: "wide", fix, start, count, finder: f2, reach: job.reach }); }
    if (job.pictures) { const ends = [start, start + count - 1]; out.pictures = ends.map((f) => TT.tiePicture(T, ctx, stack, plan, "wide", f, finder)); out.whole = ends.map((f) => TT.wholePicture(T, ctx, stack, plan, "wide", f, finder)); }
    if (job.cost) out.cost = TT.tieCost(T, ctx, stack, job.cost);
    return out;
}
const run = (chromium, args, job) => withPage(chromium, args, async (page, base) => { await page.goto(base + "/"); const t = performance.now(); return { ...(await page.evaluate(pageScript, job)), secs: (performance.now() - t) / 1000 }; });

/** The page Keith answers on: what it draws for A and B, that they differ, that it gives nothing away, and what six answers print. */
const door = (chromium, args) => withPage(chromium, args, async (page, base) => {
    await page.goto(base + "/sprite-stack-ties.html");
    await page.waitForFunction(() => window.__tiesReady === true || !!window.__tiesError, null, { timeout: 60000 });
    const error = await page.evaluate(() => window.__tiesError || null);
    if (error) return { error };
    const shot = (w) => page.evaluate((which) => {   // the frame 40 of A or B, drawn and read in one go so the page's own loop cannot move it on
        document.getElementById(which).click(); const s = window.__ties.state; s.f = 40; const on = window.__ties.step(), c = document.getElementById("view"), o = new OffscreenCanvas(c.width, c.height), g = o.getContext("2d");
        g.drawImage(c, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let h = 2166136261, seen = 0; for (let i = 0; i < d.length; i++) { h = Math.imul(h ^ d[i], 16777619) >>> 0; if (i % 4 === 3 && d[i]) seen++; }
        return { on, h, seen, fixed: s.fixed[s.picks.length] };
    }, w);
    const a = await shot("a"), b = await shot("b"), a2 = await shot("a"), before = await page.evaluate(() => document.body.innerText), fixed = await page.evaluate(() => window.__ties.state.fixed.slice());
    const moved = await page.evaluate(() => new Promise((r) => { const f0 = window.__ties.state.f; setTimeout(() => r(window.__ties.state.f !== f0), 1500); }));
    const picks = fixed.map((f, i) => (i === 0 ? "none" : i === 1 ? f : f === "a" ? "b" : "a"));   // one "cannot tell", one wrong, four right
    for (const p of picks) await page.click(`.ans[data-pick="${p}"]`);
    const end = await page.evaluate(() => ({ block: window.__ties.state.block, stat: document.getElementById("stat").textContent, off: [...document.querySelectorAll(".ans")].every((e) => e.disabled), width: document.documentElement.scrollWidth }));
    return { error, a, b, a2, before, fixed, moved, picks, end };
});

const REPORT = gateReport("tools/ship/spriteStackTRun-selfcheck.mjs");
const FIX3 = ["off", "tie", "both"], sum = (list, k) => list.reduce((t, p) => t + p[k], 0);
const mechanics = (r, tag, frames) => {
    ok(`${tag}: no page error, and the shader was given the walk's origin and the policy's range at every frame of all twelve walks`, r.pageErrors.length === 0 && FIX3.every((x) => POLICY_IDS.every((p) => r[x][p].usedBad === 0 && r[x][p].drawn === frames && r[x][p].covered > 100000)), r.pageErrors[0]);
    ok(`${tag}: with both fixes, eight frames drawn twice are the same bytes, and the eight differ from one another`, r.identical === 8 && r.distinct === 8, `${r.identical} identical, ${r.distinct} distinct`);
    ok(`${tag}: where the tie-break changes a picture and the CPU's answer is steady within 1/16 of a pixel, the picture shows the CPU's winner, every time`, sum(r.pictures, "steady") > 1000 && sum(r.pictures, "won") === sum(r.pictures, "steady"), `${sum(r.pictures, "won")} of ${sum(r.pictures, "steady")} steady, of ${sum(r.pictures, "differ")} changed`);
    for (const p of POLICY_IDS) say(`${p.padEnd(5)} ` + FIX3.map((x) => { const v = r[x][p]; return `${x}: ${v.unexplained} (${v.ties} ties, ${v.edges} edges, ${v.blinks} blinks, worst pair ${v.maxPair})`; }).join("; "));
    REPORT.table(`${tag}, ${frames} frames: pixels whose colour changed between two frames, by what explains the change`, ["walk", "fix", "unexplained", "ties", "edges", "blinks", "worst pair"], POLICY_IDS.flatMap((p) => FIX3.map((x) => { const v = r[x][p]; return [p, x, v.unexplained, v.ties, v.edges, v.blinks, v.maxPair]; })), "taken on the box the report was written on");
    for (const p of POLICY_IDS) for (const o of r.both[p].odd) say(`!! both fixes, ${p}, an unexplained pixel (again = of 5 more drawings, how many showed the same colour before and after): ${JSON.stringify(o)}`);
    say(`stacks 30 texels apart: ${r.spread.unexplained} without a fix (${r.spread.edges} edges), ${r.spreadPixel.unexplained} with the pixel texel`);
    say(`both fixes against the CPU: ${r.whole.map((p) => `frame ${p.f}: ${p.wrong} wrong of ${p.pixels}${p.first ? " " + JSON.stringify(p.first) : ""}`).join("; ")}`);
    for (const [k, v] of [["no fix", r.off.wide], ["tie-break", r.tie.wide], ["both", r.both.wide], ["30 apart, no fix", r.spread], ["30 apart, pixel texel", r.spreadPixel]]) if (v.first) say(`first unexplained pixel that is not an edge pixel, ${k}: ${JSON.stringify(v.first)}`);
};
const rows = (read, ids) => { for (const r of tieRows(read)) if (ids.test(r.id)) say(`${r.held === null ? "NOT READ" : r.held ? "HELD" : "MISSED"}  ${r.id}: ${r.text} -- ${r.detail}`); };

const { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) say("no browser on this box, so nothing is drawn: " + skip);
else {
    sec("1. SWIFTSHADER, 24 frames");
    try {
        const args = [...webglLaunchArgs().args, ...WEBGL_FLAGS], reach = 1 / 16, parts = await Promise.all([{ fixes: ["off", "tie"], reach }, { fixes: ["both"], reach, twice: true }, { spread: true, pictures: true, reach, again: process.platform === "win32" ? 6 : 2 }].map((job) => run(chromium, args, job)));
        const r = Object.assign({}, ...parts, { pageErrors: parts.flatMap((p) => p.pageErrors) });
        say(`${r.renderer}; depth bits ${r.depthBits}; frames ${r.start} to ${r.start + r.count - 1}; three pages side by side, ${parts.map((p) => p.secs.toFixed(1)).join(", ")} s`);
        mechanics(r, "SwiftShader", 24);
        say(`the Q walk with both fixes drawn again: ${r.again.drawn} frames, ${r.again.changed.length} differ from their own first drawing${r.again.changed.length ? " " + JSON.stringify(r.again.changed.slice(0, 6)) : ""}`);
        const pair = (l, ...ks) => Object.fromEntries(ks.map((k) => [k, sum(l, k)]));
        rows({ sw: { ...r, picture: pair(r.pictures, "differ", "ties"), whole: pair(r.whole, "pixels", "wrong") } }, /^T([AB]|U1|V[123])/);
        ok("SwiftShader, held since the read of 21.10: with both fixes no policy has an unexplained pixel, the pixel texel alone leaves none in the wide world, no pixel of two frames differs from the CPU's, and without a fix there is something to remove", POLICY_IDS.every((p) => r.both[p].unexplained === 0 && r.off[p].unexplained > 0) && r.spreadPixel.unexplained === 0 && r.spread.unexplained > 0 && sum(r.whole, "wrong") === 0);
        ok("SwiftShader, held since 21.10: every unexplained pixel without a fix is an edge pixel, and some are ties and some are not", POLICY_IDS.every((p) => r.off[p].edges === r.off[p].unexplained && r.off[p].ties > 0 && r.off[p].ties < r.off[p].unexplained));
        say("WORDS: " + tieWords(r, "SWIFTSHADER"));
    } catch (e) { ok("the software launch ran to its end", false, String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ")); }

    sec("2. THE PAGE (sprite-stack-ties.html) on SwiftShader");
    try {
        const d = await door(chromium, [...webglLaunchArgs().args, ...WEBGL_FLAGS]);
        ok("the page is ready with no error", !d.error && d.pageErrors.length === 0, d.error || d.pageErrors[0]);
        ok("A and B draw the same frame, one with both fixes and one with neither, as the page's own draw says; the same one twice gives the same picture", d.a.on !== d.b.on && d.a.on === (d.a.fixed === "a") && d.a.h !== d.b.h && d.a.h === d.a2.h && d.a.seen > 100000, JSON.stringify([d.a, d.b]));
        ok("it says nothing of which is which before the answers", !/fixed|right=|SWEK/.test(d.before));
        ok("the walk plays by itself", d.moved);
        ok("six answers (one `cannot tell`, one wrong, four right) print a block that says 4 of 6, the picks and the key, and end the questions", d.end.block === `SWEK-TIES v1 right=4/${LOOKS} picks=${d.picks.join(",")} fixed=${d.fixed.join(",")} speed=15` && d.end.stat.includes(d.end.block) && d.end.off, d.end.block);
        ok("no horizontal scroll at 1300 px", d.end.width <= 1300);
    } catch (e) { ok("the page's launch ran to its end", false, String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ")); }

    if (process.platform === "win32" || process.env.SWEK_STACK_HW === "1") {
        sec("3. THE BOX'S OWN GPU, 120 frames, and the clock at 30,000 stacks");
        try {
            const { won, rung } = await climb(hardwareLadder(process.platform), (args) => probeRenderer(chromium, args));
            const r = await run(chromium, rung.args, { full: true, fixes: FIX3, reach: 1 / 64, twice: true, spread: true, pictures: true, cost: 30000 }), hard = won && !SOFT.test(r.renderer);
            say(`rung "${rung.name}"; ${r.renderer}; depth bits ${r.depthBits}; ${r.secs.toFixed(1)} s`);
            mechanics(r, "hardware", 120);
            say(`30,000 stacks, ms a frame: ` + FIX3.map((x) => `${x} ${r.cost[x].map((v) => v.toFixed(2)).join(" ")}`).join("; "));
            if (hard) { rows({ rig: { ...r, cost: r.cost.cost, costBoth: r.cost.costBoth } }, /^T(C|U2|V[45])/); say("WORDS: " + tieWords(r, "THE GRAPHICS CARD")); } else say("this launch landed on a software renderer: TC1 to TC4, TU2, TV4 and TV5 NOT READ");
        } catch (e) { ok("the hardware launch ran to its end", false, String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ")); }
    } else say("TC1 to TC4, TU2, TV4 and TV5 NOT READ here: not the rig, and SWEK_STACK_HW is not 1");
}
finished = true; REPORT.write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
