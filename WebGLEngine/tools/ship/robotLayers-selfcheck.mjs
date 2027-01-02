#!/usr/bin/env node
// WebGLEngine/tools/ship/robotLayers-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time): the little robot looks and moves as it did, and the browser does not draw it anew in every frame
//
// REGISTERED in docs/stray-slow-frames.md sections 20 and 21, rows RL1, RL2 and RL6; RL3 to RL5 need the card and are in tools/ship/strayFramesRun-selfcheck.mjs.
//
// The robot as it was comes from git. Both stand on one page, their movements are stopped and set to the same moment, and the two pictures are compared point by point.
//
// FAULTS PLANTED ON 2026-12-31, one at a time (reds). In the robot's boxes, 1 each: the lamps lie over the whole robot; the head's box does not nod, does not spin, turns about its middle; the box does not dance, does not
// shake in alarm; the bob goes on in the dance; no red glow in alarm; the box is as large as the page gives; the bob is not measured to the drawing; a pom-pom stays in front; the swirl turns about the wrong point; it never
// blinks (the gate stops there and says so); the bob is inside the drawing again 2; the eyes move all the time 4. The lamps' colour cannot change, and the blink is not taken off: 0 AND 0 AT FIRST, the
// rows on both were added or mended, now 1 and 3. In its clock, 1 each: it is not turned; the movements run between the turns; it turns in every frame; the lamps are forgotten.
//
//   node tools/ship/robotLayers-selfcheck.mjs
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, browserSkipReason, HEADLESS_SHELL } from "./playwrightResolve.mjs";
import { codeBefore } from "./hitchPage.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), OLD = "f15631913279338f64b6a417f1e7308bffac5121";
let fails = 0, passes = 0;
const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); };
const end = () => { console.log(`\n${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed)`); process.exit(fails ? 1 : 0); };
process.on("uncaughtException", (e) => { ok(`the gate threw before its summary line: ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 300)}`, false); end(); });

const { chromium, from } = resolvePlaywright(createRequire(import.meta.url)), skip = browserSkipReason(chromium, from, HEADLESS_SHELL);
if (skip) { console.log("  ----  NOT RUN: " + skip); end(); }
const was = codeBefore(ENG, OLD, "ui/swekRobot.js");
const b = await chromium.launch({ executablePath: HEADLESS_SHELL }), page = await b.newPage({ viewport: { width: 640, height: 320 } }), errors = []; page.on("pageerror", (e) => errors.push(e.message));
await page.route("http://page.test/**", (r) => { const p = new URL(r.request().url()).pathname, f = path.join(ENG, p); return p === "/" ? r.fulfill({ contentType: "text/html", body: "<!doctype html><body style='margin:0;background:#0b1820'></body>" }) : p === "/ui/robotWas.js" ? r.fulfill({ contentType: "text/javascript", body: was.text }) : fs.existsSync(f) ? r.fulfill({ contentType: "text/javascript", body: fs.readFileSync(f, "utf8") }) : r.fulfill({ status: 404, body: "" }); });
await page.goto("http://page.test/");

console.log("\n1. AT REST IT IS NOT DRAWN ANEW");
await page.evaluate(async () => { const real = window.setInterval; window.every = []; window.setInterval = (f, ms, ...a) => { window.every.push({ f, ms }); return window.go && ms < 5000 ? real(f, ms, ...a) : real(() => {}, 1e9); }; window.go = true; const later = window.setTimeout; window.setTimeout = (f, ms, ...a) => later(f, ms >= 6000 ? 1e9 : ms, ...a); /* its chance expressions come 6 to 15 s after it is made, and a busy computer is still counting then */ const { createSwekRobot } = await import("/ui/swekRobot.js"), h = document.createElement("div"); h.style.cssText = "position:absolute;left:40px;top:60px"; document.body.append(h); window.bot = createSwekRobot({ pollBrain: false }); h.append(bot.el); });
/** In how many of 100 frames, on a page that asks for every frame as the engine does, the browser draws anything anew. */
const paints = async () => { await page.waitForTimeout(700); await b.startTracing(page, { categories: ["devtools.timeline"] }); await page.evaluate(() => new Promise((done) => { let n = 0; const f = () => (++n > 100 ? done() : requestAnimationFrame(f)); requestAnimationFrame(f); })); return new Set(JSON.parse(await b.stopTracing()).traceEvents.filter((e) => e.name === "Paint" && (e.ph === "X" || e.ph === "I")).map((e) => e.ts)).size; };
const moving = () => page.evaluate(() => bot.el.getAnimations({ subtree: true }).map((a) => { const t = a.effect.target, k = [...new Set(a.effect.getKeyframes().flatMap((f) => Object.keys(f)))].filter((x) => !/offset|easing|composite/i.test(x)).join("+"); return { what: `${a.animationName || "transition"} of ${t.getAttribute("class")}`, whole: !t.ownerSVGElement && /^(transform|opacity)$/.test(k) }; }));
/** On a page that asks for every frame: how many different places each moving thing takes in a second, by its keyframes' own clock and by what is seen. */
const places = () => page.evaluate(() => new Promise((done) => { const seen = new Map(), run = new Set(), t0 = performance.now(); let n = 0; const f = () => { n++; for (const e of bot.el.querySelectorAll(".botStage, .botLay")) { const a = e.getAnimations()[0]; if (!a) continue; if (a.playState === "running") run.add(e.getAttribute("class")); const c = getComputedStyle(e), k = e.getAttribute("class"); if (!seen.has(k)) seen.set(k, new Set()); seen.get(k).add(a.currentTime + " " + c.opacity + " " + c.transform); } if (performance.now() - t0 < 1000) requestAnimationFrame(f); else done({ frames: n, running: [...run], places: [...seen.values()].map((x) => x.size) }); }; requestAnimationFrame(f); }));
await page.waitForTimeout(200); const s0 = await places(); await page.evaluate(() => bot.setBrainActive(true)); await page.waitForTimeout(700); const s1 = await places(); await page.evaluate(() => bot.setBrainActive(false)); await page.waitForTimeout(600);
ok("!! RL6: what always moves takes 10 to 20 new places a second and stands still in between", [[s0, 7], [s1, 9]].every(([s, k]) => s.frames > 40 && !s.running.length && s.places.length === k && s.places.every((x) => x >= 10 && x <= 20)), `${s0.places.join(" ")} and ${s1.places.join(" ")} in ${s0.frames} and ${s1.frames} frames; running: ${[...s0.running, ...s1.running].join(", ") || "none"}`);
const rest = await moving(), p0 = await paints(); await page.evaluate(() => bot.setBrainActive(true)); const p1 = await paints(), on = await moving(); await page.evaluate(() => bot.setBrainActive(false));
ok("!! RL2: at rest and with the brain on, everything that moves on it is a whole box whose place or opacity alone changes", rest.length === 7 && on.length === 9 && [...rest, ...on].every((x) => x.whole), [...rest, ...on].filter((x) => !x.whole).map((x) => x.what).join(", ") || `${rest.length} and ${on.length} movements`);
ok("!! RL2: and the browser draws nothing anew for it", p0 <= 2 && p1 <= 2, `${p0} and ${p1} drawings in 100 frames`);
const wink = await page.evaluate(async () => { const e = window.every.filter((x) => x.ms === 5500), n = () => bot.el.querySelector(".botEyes").getAnimations().length, out = { timers: e.length, before: n() }; e[0].f(); out.during = n(); const a = bot.el.querySelector(".botEyes").getAnimations()[0]; a.pause(); a.currentTime = 165; out.shut = new DOMMatrix(getComputedStyle(bot.el.querySelector(".botEyes")).transform).d; a.play(); await new Promise((r) => setTimeout(r, 550)); out.after = n(); e[0].f(); out.next = n(); await new Promise((r) => setTimeout(r, 550)); return out; });
ok("!! RL2: every 5.5 s its eyes shut and open again, and between blinks they have no movement", wink.timers === 1 && wink.before === 0 && wink.during === 1 && wink.shut < 0.13 && wink.after === 0 && wink.next === 1, JSON.stringify(wink));
await page.evaluate(() => { bot.el.remove(); window.go = false; });

const dye = await page.evaluate(() => { window.go = false; document.body.append(bot.el); const of = (c) => { for (const x of ["brainWorse", "brainStuck", "brainUnknown"]) bot.el.classList.toggle(x, x === c); for (const a of bot.el.getAnimations({ subtree: true })) if (a instanceof CSSTransition) a.finish(); return [...bot.el.querySelectorAll(".botDomeLight circle")].map((e) => getComputedStyle(e).fill).join("|"); }, out = ["", "brainWorse", "brainStuck", "brainUnknown"].map(of); bot.el.remove(); return out; });
const three = (c) => [c, c, c].join("|"); ok("the lamps have the colours of the roundhouse's states: their own, warm when it gets worse, amber when it is stuck, grey when nothing is known", dye.join(" ; ") === ["rgb(255, 240, 192)|rgb(216, 255, 246)|rgb(255, 212, 236)", three("rgb(255, 180, 106)"), three("rgb(230, 200, 119)"), three("rgb(127, 143, 136)")].join(" ; "), dye.slice(1).map((x) => x.split("|")[0]).join(", "));

console.log("\n2. NEXT TO THE ROBOT AS IT WAS");
if (!was.text) { console.log("  ----  NOT RUN: " + was.why); ok("no error on the page", !errors.length, errors[0]); await b.close(); end(); }
await page.evaluate(async () => {
    /* Both bring their own style; each is read with its own name, so that neither robot is dressed by the other's. */
    const make = async (url, name) => { const n = document.head.children.length, { createSwekRobot } = await import(url); return (o, left) => { const r = createSwekRobot({ ...o, pollBrain: false }); for (const s of [...document.head.children].slice(n)) if (!s.own) { s.own = name; s.textContent = s.textContent.replaceAll(".swekRobot", "." + name).replace(/swek(Bob|Blink|Alarm|Sway|Nod|Spin|WaveR|SwingL|SwingR|CheerL|CheerR|Pom|Talk|AntPing|AntTip|BrainAmbient|BrainRun|DomeHalo|DomeCore|Whirl|Spark)\b/g, "$&" + name); } r.el.classList.replace("swekRobot", name); const h = document.createElement("div"); h.style.cssText = `position:absolute;left:${left}px;top:50px`; h.append(r.el); document.body.append(h); return r; }; };
    document.head.replaceChildren(); window.makeOld = await make("/ui/robotWas.js", "robotWas"); window.old1 = makeOld({}, 40); window.oldBig = makeOld({ width: 163, height: 210 }, 40); oldBig.el.parentNode.style.display = "none";
});
// The new module put its style on the page in part 1 and will not do so again: it is asked for under another address.
await page.route("http://page.test/ui/robotNow.js", (r) => r.fulfill({ contentType: "text/javascript", body: fs.readFileSync(path.join(ENG, "ui/swekRobot.js"), "utf8") }));
await page.evaluate(async () => {
    const n = document.head.children.length, { createSwekRobot } = await import("/ui/robotNow.js"), put = (o) => { const r = createSwekRobot({ ...o, pollBrain: false }), h = document.createElement("div"); h.style.cssText = "position:absolute;left:340px;top:50px"; h.append(r.el); document.body.append(h); return r; };
    window.new1 = put({}); window.newBig = put({ width: 163, height: 210 }); newBig.el.parentNode.style.display = "none"; window.styles = document.head.children.length - n;
    window.stand = (big, state, t) => {
        for (const [r, on] of [[old1, !big], [new1, !big], [oldBig, big], [newBig, big]]) r.el.parentNode.style.display = on ? "" : "none";
        const wide = [];
        for (const r of big ? [oldBig, newBig] : [old1, new1]) {
            const isNew = r === new1 || r === newBig; for (const c of [...r.el.classList]) if (c !== "robotWas" && c !== "swekRobot") r.el.classList.remove(c); for (const c of state) if (c) r.el.classList.add(c);
            const blink = isNew && t >= 5115 && t <= 5500; if (blink) r.el.classList.add("blink"); void r.el.offsetWidth;
            for (const a of r.el.getAnimations({ subtree: true })) { if (a instanceof CSSTransition) { a.finish(); continue; } a.pause(); a.currentTime = blink && /Blink/.test(a.animationName) ? t - 5115 : t; }
            wide.push(r.el.getBoundingClientRect().width);
        } return wide;
    };
    window.differ = async (pngs) => { const px = []; for (const s of pngs) { const c = new OffscreenCanvas(260, 300), x = c.getContext("2d"); x.drawImage(await createImageBitmap(new Blob([Uint8Array.from(atob(s), (c) => c.charCodeAt(0))], { type: "image/png" })), 0, 0); px.push(x.getImageData(0, 0, 260, 300).data); } let off = 0, lit = 0, most = 0; for (let i = 0; i < px[0].length; i += 4) { const d = Math.max(...[0, 1, 2].map((k) => Math.abs(px[0][i + k] - px[1][i + k]))); if (d > 40) off++; if (d > most) most = d; if (Math.abs(px[0][i] - 11) + Math.abs(px[0][i + 1] - 24) + Math.abs(px[0][i + 2] - 32) > 30) lit++; } return { off, lit, most }; };
});
const STATES = [[[""], [0, 430, 800, 1630, 2900, 5170, 5280, 5400]], [["fx-nod"], [220, 660, 900]], [["fx-spin"], [175, 350, 500]], [["fx-dance"], [262, 790, 1000]], [["fx-wave"], [290, 970]], [["fx-cheer"], [120, 250]], [["botErr"], [112, 337]], [["brainOn"], [500, 1050, 1700]], [["brainIdle"], [1700]], [["brainRunning"], [550]], [["brainWorse"], [550]], [["brainStuck"], [550]], [["brainUnknown"], [550]], [["faceUnknown"], [430]], [["botOffline"], [430]], [["antScan"], [250]], [["talking"], [80]]], worst = [];
for (const big of [false, true]) for (const [state, times] of STATES) for (const t of times) {
    const wide = await page.evaluate(([a, s, x]) => window.stand(a, s, x), [big, state, t]), pics = []; for (const x of [0, 300]) pics.push((await page.screenshot({ clip: { x, y: 0, width: 260, height: 300 } })).toString("base64"));
    const d = await page.evaluate((p) => window.differ(p), pics); worst.push({ what: `${state[0] || "rest"} ${t} ms${big ? ", large" : ""}`, ...d, share: d.off / Math.max(1, d.lit), same: wide[0] === wide[1] });
    if (process.env.ROBOT_PICS) pics.forEach((p, i) => fs.writeFileSync(path.join(process.env.ROBOT_PICS, `${state[0] || "rest"}-${t}-${big ? "big" : "small"}-${i ? "new" : "old"}.png`), Buffer.from(p, "base64")));
}
worst.sort((a, b) => b.share - a.share);
ok("!! RL1: at the same moments of the same movements it looks as it did: at most 1 in 100 of the robot's points off by more than 40 of 255", worst.length === 2 * STATES.reduce((q, x) => q + x[1].length, 0) && worst.every((x) => x.lit > 1500 && x.share <= 0.01), `${worst.length} pictures; the furthest: ` + worst.slice(0, 4).map((x) => `${x.what} ${(x.share * 100).toFixed(2)} in 100, ${x.off} points`).join("; "));
ok("and it takes the same room on the page", worst.every((x) => x.same));
const no = await page.evaluate(() => { window.stand(false, [""], 800); new1.el.querySelector(".botOver").style.visibility = "hidden"; }), bare = []; for (const x of [0, 300]) bare.push((await page.screenshot({ clip: { x, y: 0, width: 260, height: 300 } })).toString("base64")); const n = await page.evaluate((p) => window.differ(p), bare);
await page.evaluate(() => { for (const r of [old1, new1, oldBig, newBig]) { r.el.className = r.el.className.split(" ")[0]; r.el.parentNode.style.display = r === old1 ? "" : "none"; } for (const a of old1.el.getAnimations({ subtree: true })) { a.currentTime = 100; a.play(); } }); const pw = await paints();
ok("the robot as it was is drawn anew all the time, by the same count", pw > 80, `${pw} drawings in 100 frames`);
ok("the comparison sees it when the lamps are gone", n.off / n.lit > 0.01, `${(n.off / n.lit * 100).toFixed(2)} in 100`);
ok("no error on the page", !errors.length, errors[0]);
await b.close(); end();
