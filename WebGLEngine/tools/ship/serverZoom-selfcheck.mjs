// WebGLEngine/tools/ship/serverZoom-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/serverZoom-selfcheck.mjs      (a few seconds: server.html in headless Chromium)
//
// THE SERVER CONSOLE'S AUTOMATIC TEXT SCALE FOLLOWS THE WINDOW (nextRounds server-zoom-on-resize, 2026-12-09).
// server.html scales its whole body with CSS zoom: 100% on a big screen, 90% at 1440 px or 900 px high and below,
// 80% at 1280 px or 720 px high and below, unless somebody picked a scale with A- / A+ (saved per device). The
// automatic scale was read ONCE at load. MEASURED before the fix: a 1900 px load resized to 1400 kept 100% where a
// fresh 1400 load reads 90%, and resized to 1100x700 it still read 100% where a fresh load reads 80%.
//
//   1. a resize gives the scale a fresh load at that size gives (1900 -> 1400 -> 1100x700: 100, 90, 80);
//   2. a scale somebody PICKED is not overridden by a resize;
//   3. resetting (clicking the % readout) hands the scale back to the window.
//
// SABOTAGED when written (restored after): the resize listener removed -> rows 1, 2 and 3 red by name (row 2 because
// the 1100 px resize never took the scale to 80%, so A+ picked 110% from a stale 100%; row 3 because the reset hands
// the scale back once and nothing re-reads it); the `saved===null` test removed so a resize always re-applies -> row 2
// red by name.
"use strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { resolvePlaywright, HEADLESS_SHELL } from "./playwrightResolve.mjs";
import { until } from "./askPage.mjs";

const require = createRequire(import.meta.url), ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

console.log("serverZoom-selfcheck -- the server console's automatic text scale follows the window\n");
// server.html's fetches have no engine behind them here; every unknown path answers an empty JSON object.
const srv = http.createServer((q, r) => {
    const f = path.join(ENG, decodeURIComponent(q.url.split("?")[0]));
    if (f.startsWith(ENG) && fs.existsSync(f) && fs.statSync(f).isFile()) { r.writeHead(200, { "Content-Type": f.endsWith(".html") ? "text/html" : "text/javascript" }); r.end(fs.readFileSync(f)); }
    else { r.writeHead(404, { "Content-Type": "application/json" }); r.end("{}"); }
});
await new Promise((res) => srv.listen(0, "127.0.0.1", res));
const url = `http://127.0.0.1:${srv.address().port}/server.html`;
const { chromium } = resolvePlaywright(require);
const browser = await chromium.launch({ ...(HEADLESS_SHELL ? { executablePath: HEADLESS_SHELL } : {}) });
const read = (p) => p.evaluate(() => document.getElementById("fsScaleVal").textContent);
const settle = 450;   // the resize handler waits 150 ms before re-reading
try {
    const fresh = {};
    for (const [w, h] of [[1900, 1000], [1400, 1000], [1100, 700]]) {
        const p = await browser.newPage({ viewport: { width: w, height: h } });
        await p.goto(url); fresh[w] = await until(() => read(p), (v) => v === { 1900: "100%", 1400: "90%", 1100: "80%" }[w], 600); if (w === 1900) { await wait(600); fresh[w] = await read(p); } await p.close();   // the page's own HTML says 100%, so that one is given its time
    }
    ok("the fresh loads are the three automatic scales (the yardstick the resize rows are read against)",
       fresh[1900] === "100%" && fresh[1400] === "90%" && fresh[1100] === "80%", JSON.stringify(fresh));

    const p = await browser.newPage({ viewport: { width: 1900, height: 1000 } });
    await p.goto(url); await wait(600);   // the same: 100% says nothing about whether the page is listening yet
    const seen = [await read(p)];
    await p.setViewportSize({ width: 1400, height: 1000 }); seen.push(await until(() => read(p), (v) => v === fresh[1400], settle));
    await p.setViewportSize({ width: 1100, height: 700 }); seen.push(await until(() => read(p), (v) => v === fresh[1100], settle));
    ok("!! 1. a resize gives the scale a fresh load at that size gives: 1900 -> 1400 -> 1100x700",
       seen.join(",") === [fresh[1900], fresh[1400], fresh[1100]].join(","), seen.join(" -> ") + " (fresh: " + [fresh[1900], fresh[1400], fresh[1100]].join(", ") + ")");

    await p.click("#fsScaleUp"); const picked = await read(p);
    await p.setViewportSize({ width: 1900, height: 1000 }); await wait(settle);
    ok("!! 2. a scale somebody PICKED is not overridden by a resize", picked === "90%" && await read(p) === picked, `picked ${picked}, after resizing to 1900: ${await read(p)}`);

    await p.click("#fsScaleVal"); const reset = await read(p);
    await p.setViewportSize({ width: 1400, height: 1000 }); await wait(settle);
    ok("!! 3. resetting hands the scale back to the window", reset === "100%" && await read(p) === "90%", `reset at 1900: ${reset}, then resized to 1400: ${await read(p)}`);
    await p.close();
} catch (e) { ok("!! the check THREW instead of answering: " + e.message, false); }
await browser.close(); srv.close();
console.log(fails ? `\nserverZoom-selfcheck: ${fails} FAILED` : "\nserverZoom-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
