#!/usr/bin/env node
// WebGLEngine/tools/ship/spriteStackTRun-selfcheck.mjs -- Round T, the drawing half: where the flicker floor comes from, and whether a tie-break removes it
//
// REGISTERED in docs/sprite-stacking.md section 21 (a839e8093, and the addendum 21.7). The pure half is tools/ship/spriteStackT-selfcheck.mjs. Two launches, as Round P's: SwiftShader always (TA1 to TB3, 24 frames), then the
// box's own GPU on win32 or with SWEK_STACK_HW=1 (TC1 to TC4, all 120 frames and the clock at 30,000 stacks). The registered rows print HELD or MISSED against bounds that are not moved; the checks that fail this gate are the
// mechanics: what the shader was given, a frame drawn twice, the picture the fix gives against the CPU's winner, and the page Keith answers on.
//
// SABOTAGES: see the end of this header (logged after they were run).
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

/** In the page: every reading of one launch. job: { full, spread, pictures, cost }. */
async function pageScript(job) {
    const T = await import("/vendor/three/three.module.js"), { voxelizeObject } = await import("/ui/assetVoxelizer.js"), LAB = await import("/render/spriteStackLab.mjs"), TT = await import("/render/spriteStackTieThree.js"), TP = await import("/render/spriteStackTie.mjs");
    const ctx = LAB.glContext(T, document.createElement("canvas")), stack = LAB.demoStack(T, voxelizeObject), plan = TT.tiePlan(stack), finder = TT.planFinder(stack, plan);
    const start = job.full ? 0 : Math.max(0, plan.firstSwitch - 4), count = job.full ? plan.frames : 24, out = { renderer: ctx.name, depthBits: ctx.gl.getParameter(ctx.gl.DEPTH_BITS), start, count, off: {}, on: {} };
    const hash = async (fr) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", fr.data))].join();
    for (const on of [false, true]) for (const policy of TP.POLICY_IDS) out[on ? "on" : "off"][policy] = await TT.tieWalk(T, ctx, stack, plan, { policy, on, start, count, finder });
    const twice = []; for (let k = 0; k < 2; k++) { const hs = []; await TT.tieWalk(T, ctx, stack, plan, { policy: "Q", on: true, start, count: 8, onFrame: (f, fr) => hs.push(hash(fr)) }); twice.push(await Promise.all(hs)); }
    out.identical = twice[0].filter((h, i) => h === twice[1][i]).length; out.distinct = new Set(twice[0]).size;
    if (job.spread) { const p2 = TT.tiePlan(stack, 2); out.spread = await TT.tieWalk(T, ctx, stack, p2, { policy: "wide", on: false, start, count, finder: TT.planFinder(stack, p2) }); }
    if (job.pictures) out.pictures = [start, start + count - 1].map((f) => TT.tiePicture(T, ctx, stack, plan, "wide", f, finder));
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

const mechanics = (r, tag, frames) => {
    ok(`${tag}: no page error, and the shader was given the walk's origin and the policy's range at every frame of all eight walks`, r.pageErrors.length === 0 && [r.off, r.on].every((s) => POLICY_IDS.every((p) => s[p].usedBad === 0 && s[p].drawn === frames && s[p].covered > 100000)), r.pageErrors[0]);
    ok(`${tag}: with the fix, eight frames drawn twice are the same bytes, and the eight differ from one another`, r.identical === 8 && r.distinct === 8, `${r.identical} identical, ${r.distinct} distinct`);
    for (const p of POLICY_IDS) say(`${p.padEnd(5)} without: ${r.off[p].unexplained} unexplained (${r.off[p].ties} ties, ${r.off[p].swaps} swaps, ${r.off[p].blinks} blinks, worst pair ${r.off[p].maxPair}); with: ${r.on[p].unexplained} (${r.on[p].ties} ties, worst pair ${r.on[p].maxPair})`);
    for (const [k, s] of [["without", r.off.wide], ["with", r.on.wide], ["30 apart", r.spread]]) if (s && s.first) say(`first unexplained pixel that is not a tie, ${k}: ${JSON.stringify(s.first)}`);
};
const rows = (read, ids) => { for (const r of tieRows(read)) if (ids.test(r.id)) say(`${r.held === null ? "NOT READ" : r.held ? "HELD" : "MISSED"}  ${r.id}: ${r.text} -- ${r.detail}`); };

const { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) say("no browser on this box, so nothing is drawn: " + skip);
else {
    sec("1. SWIFTSHADER, 24 frames");
    try {
        const r = await run(chromium, [...webglLaunchArgs().args, ...WEBGL_FLAGS], { spread: true, pictures: true, cost: 0 });
        say(`${r.renderer}; depth bits ${r.depthBits}; frames ${r.start} to ${r.start + r.count - 1}; ${r.secs.toFixed(1)} s`);
        mechanics(r, "SwiftShader", 24);
        const pic = r.pictures.reduce((s, p) => ({ differ: s.differ + p.differ, ties: s.ties + p.ties, won: s.won + p.won }), { differ: 0, ties: 0, won: 0 });
        ok("SwiftShader: where the fix changes a picture, it shows the stack with the largest constant, as the CPU says (all but one in a thousand: a mechanics bound, not a registered row)", pic.differ > 1000 && pic.won >= 0.999 * pic.differ, `${pic.won} of ${pic.differ}`);
        for (const p of r.pictures) if (p.first) say(`frame ${p.f}: a changed pixel that is not a tie: ${JSON.stringify(p.first)}`);
        rows({ sw: { off: r.off, on: r.on, spread: r.spread, picture: pic } }, /^T[AB]/);
        say("WORDS: " + tieWords(r, "SWIFTSHADER"));
    } catch (e) { ok("the software launch ran to its end", false, String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ")); }

    sec("2. THE PAGE (sprite-stack-ties.html) on SwiftShader");
    try {
        const d = await door(chromium, [...webglLaunchArgs().args, ...WEBGL_FLAGS]);
        ok("the page is ready with no error", !d.error && d.pageErrors.length === 0, d.error || d.pageErrors[0]);
        ok("A and B draw the same frame, one with the fix and one without, as the page's own draw says; the same one twice gives the same picture", d.a.on !== d.b.on && d.a.on === (d.a.fixed === "a") && d.a.h !== d.b.h && d.a.h === d.a2.h && d.a.seen > 100000, JSON.stringify([d.a, d.b]));
        ok("it says nothing of which is which before the answers", !/fixed|right=|SWEK/.test(d.before));
        ok("the walk plays by itself", d.moved);
        ok("six answers (one `cannot tell`, one wrong, four right) print a block that says 4 of 6, the picks and the key, and end the questions", d.end.block === `SWEK-TIES v1 right=4/${LOOKS} picks=${d.picks.join(",")} fixed=${d.fixed.join(",")} speed=15` && d.end.stat.includes(d.end.block) && d.end.off, d.end.block);
        ok("no horizontal scroll at 1300 px", d.end.width <= 1300);
    } catch (e) { ok("the page's launch ran to its end", false, String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ")); }

    if (process.platform === "win32" || process.env.SWEK_STACK_HW === "1") {
        sec("3. THE BOX'S OWN GPU, 120 frames, and the clock at 30,000 stacks");
        try {
            const { won, rung } = await climb(hardwareLadder(process.platform), (args) => probeRenderer(chromium, args));
            const r = await run(chromium, rung.args, { full: true, spread: true, pictures: true, cost: 30000 }), hard = won && !SOFT.test(r.renderer);
            say(`rung "${rung.name}"; ${r.renderer}; depth bits ${r.depthBits}; ${r.secs.toFixed(1)} s`);
            mechanics(r, "hardware", 120);
            say(`stacks 30 texels apart, no fix (described): ${r.spread.unexplained}; changed pictures (described): ${r.pictures.map((p) => `frame ${p.f}: ${p.differ} differ, ${p.ties} ties, ${p.won} the CPU's winner`).join("; ")}`);
            say(`30,000 stacks, ms a frame: without ${r.cost.off.map((v) => v.toFixed(2)).join(" ")}; with ${r.cost.on.map((v) => v.toFixed(2)).join(" ")}`);
            if (hard) { rows({ rig: { off: r.off, on: r.on, cost: r.cost.cost } }, /^TC/); say("WORDS: " + tieWords(r, "THE GRAPHICS CARD")); } else say("this launch landed on a software renderer: TC1 to TC4 NOT READ");
        } catch (e) { ok("the hardware launch ran to its end", false, String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ")); }
    } else say("TC1 to TC4 NOT READ here: not the rig, and SWEK_STACK_HW is not 1");
}
finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
